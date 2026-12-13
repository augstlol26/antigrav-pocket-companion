import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import os from 'os';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn, exec } from 'child_process';
import qrcodeTerminal from 'qrcode-terminal';

process.on('uncaughtException', (err) => {
  console.error('Unhandled Exception caught in bridge:', err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const app = express();
app.use(express.json());

// Protect server from bad JSON payloads
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
  next(err);
});

// Serve dist in production, with fallback to public/src
const distPath = path.join(rootDir, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
} else {
  app.use(express.static(path.join(rootDir, 'public')));
  app.use('/src', express.static(path.join(rootDir, 'src')));
}

// Direct Download Routes for APKs & HabitOps Web App
const HABITOPS_DIR = 'C:\\Users\\AUGUSTINE\\Documents\\Antigrav\\proj8-habittracker';
app.use('/habitops', express.static(HABITOPS_DIR));
app.get('/site', (req, res) => res.redirect('/habitops/landing.html'));

app.get('/download/habitops.apk', (req, res) => {
  const apkPath = path.join(HABITOPS_DIR, 'habitops.apk');
  if (fs.existsSync(apkPath)) {
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="habitops.apk"');
    return res.sendFile(apkPath);
  }
  return res.status(404).send('habitops.apk not found');
});

app.get('/download/companion.apk', (req, res) => {
  const apkPath = path.join(rootDir, 'android-build', 'companion.apk');
  if (fs.existsSync(apkPath)) {
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="companion.apk"');
    return res.sendFile(apkPath);
  }
  return res.status(404).send('companion.apk not found');
});

const server = createServer(app);
const wss = new WebSocketServer({ server });

const APPDATA_DIR = 'C:\\Users\\AUGUSTINE\\.gemini\\antigravity';
const BRAIN_DIR = path.join(APPDATA_DIR, 'brain');
const TASKS_FILE = path.join(rootDir, 'companion-tasks.json');

// Load persisted tasks if present
function loadPersistedTasks() {
  try {
    if (fs.existsSync(TASKS_FILE)) {
      return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf-8'));
    }
  } catch (e) {
    // ignore
  }
  return [
    {
      id: 'task-init-1',
      prompt: 'Monitor workspace build and notify phone on pending decisions',
      priority: 'normal',
      status: 'active',
      createdAt: new Date().toLocaleTimeString()
    }
  ];
}

function savePersistedTasks(tasks) {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to persist tasks:', e.message);
  }
}

// Active running process tracking
let currentRunningProcess = null; // { taskId, child, pid, title, startTime }

function getSystemMetrics() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  return {
    platform: os.platform(),
    hostname: os.hostname(),
    cpuCount: os.cpus().length,
    cpuModel: os.cpus()[0]?.model || 'Multi-Core Processor',
    totalMemGb: (totalMem / (1024 ** 3)).toFixed(1),
    freeMemGb: (freeMem / (1024 ** 3)).toFixed(1),
    usedMemGb: (usedMem / (1024 ** 3)).toFixed(1),
    memPercentUsed: Math.round((usedMem / totalMem) * 100),
    uptimeHours: (os.uptime() / 3600).toFixed(1)
  };
}

function getActiveDevProcesses() {
  return new Promise((resolve) => {
    exec('tasklist /FO CSV /NH', { maxBuffer: 1024 * 1024 }, (err, stdout) => {
      if (err || !stdout) return resolve([]);
      const devNames = ['node.exe', 'git.exe', 'powershell.exe', 'pwsh.exe', 'cmd.exe', 'code.exe', 'java.exe'];
      const lines = stdout.split('\r\n');
      const results = [];
      for (const line of lines) {
        if (!line.trim()) continue;
        const parts = line.split('","').map(s => s.replace(/"/g, ''));
        if (parts.length >= 5) {
          const name = parts[0];
          const pid = parts[1];
          const mem = parts[4];
          if (devNames.some(d => name.toLowerCase() === d.toLowerCase())) {
            results.push({ name, pid, mem });
          }
        }
      }
      resolve(results.slice(0, 12));
    });
  });
}

function mapPromptToCommand(prompt) {
  if (!prompt) return 'dir';
  const p = prompt.toLowerCase().trim();
  if (p.includes('build') || p.includes('compile')) return 'npm run build';
  if (p.includes('git status') || p === 'status') return 'git status -s';
  if (p.includes('git diff') || p.includes('diff')) return 'git diff --stat';
  if (p.includes('git log')) return 'git log -n 5 --oneline';
  if (p.includes('health') || p.includes('diagnostics') || p.includes('spec')) {
    return 'Get-ComputerInfo -Property WindowsProductName, CsProcessors, OsTotalVisibleMemorySize, OsFreePhysicalMemory | Out-String';
  }
  if (p.includes('list files') || p.includes('dir') || p.includes('ls')) {
    return 'Get-ChildItem -Path . | Select-Object Name, LastWriteTime, Length | Out-String';
  }
  if (p.includes('clean') || p.includes('cache')) {
    return 'Remove-Item -Recurse -Force .temp, dist\\*.temp -ErrorAction SilentlyContinue; Write-Output "Cleaned temp build caches."';
  }
  return prompt;
}

function executePcCommand(command, taskTitle, taskId = null) {
  return new Promise((resolve) => {
    if (!command || !command.trim()) {
      return resolve({ success: false, error: 'Command is empty' });
    }

    const cleanCommand = command.trim();
    const cleanTitle = taskTitle || cleanCommand;
    const finalTaskId = taskId || 'task-' + Date.now();

    let task = appState.issuedTasks.find(t => t.id === finalTaskId);
    if (!task) {
      task = {
        id: finalTaskId,
        prompt: cleanTitle,
        command: cleanCommand,
        priority: 'normal',
        status: 'running',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        output: '',
        startTime: Date.now()
      };
      appState.issuedTasks.unshift(task);
    } else {
      task.status = 'running';
      task.output = '';
      task.startTime = Date.now();
      if (!task.command) task.command = cleanCommand;
    }
    savePersistedTasks(appState.issuedTasks);

    appState.agentStatus = 'working';
    appState.statusMessage = `Executing on PC: "${cleanTitle.slice(0, 40)}"`;
    appState.currentRunningTask = { id: finalTaskId, title: cleanTitle, command: cleanCommand };
    appState.recentEvents.unshift({
      type: 'tool',
      text: `▶️ Running on PC: ${cleanTitle}`,
      time: new Date().toLocaleTimeString()
    });
    broadcastState();

    const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', cleanCommand], {
      cwd: rootDir,
      windowsHide: true
    });

    currentRunningProcess = {
      taskId: finalTaskId,
      child,
      pid: child.pid,
      title: cleanTitle,
      startTime: Date.now()
    };

    let accumulatedOutput = '';

    const streamChunk = (chunk, isError = false) => {
      const text = chunk.toString();
      accumulatedOutput += text;
      task.output = (task.output || '') + text;
      const payload = JSON.stringify({
        type: 'TERMINAL_STREAM',
        data: { text, isError, taskId: finalTaskId }
      });
      for (const client of wss.clients) {
        if (client.readyState === WebSocket.OPEN) {
          client.send(payload);
        }
      }
    };

    child.stdout.on('data', (d) => streamChunk(d, false));
    child.stderr.on('data', (d) => streamChunk(d, true));

    child.on('close', (code) => {
      currentRunningProcess = null;
      appState.currentRunningTask = null;
      const durationMs = Date.now() - (task.startTime || Date.now());
      task.status = code === 0 ? 'completed' : 'failed';
      task.exitCode = code;
      task.durationMs = durationMs;
      savePersistedTasks(appState.issuedTasks);

      if (code === 0) {
        appState.agentStatus = 'completed';
        appState.statusMessage = `PC task succeeded: "${cleanTitle.slice(0, 36)}"`;
        appState.recentEvents.unshift({
          type: 'reply',
          text: `✅ PC Task Completed: ${cleanTitle}`,
          time: new Date().toLocaleTimeString()
        });
      } else {
        appState.agentStatus = 'idle';
        appState.statusMessage = `PC task finished with exit code ${code}`;
        appState.recentEvents.unshift({
          type: 'alert',
          text: `❌ PC Task Failed (exit ${code}): ${cleanTitle}`,
          time: new Date().toLocaleTimeString()
        });
      }

      broadcastState();
      resolve({ success: code === 0, exitCode: code, output: accumulatedOutput });
    });

    child.on('error', (err) => {
      currentRunningProcess = null;
      appState.currentRunningTask = null;
      task.status = 'failed';
      task.error = err.message;
      savePersistedTasks(appState.issuedTasks);

      appState.agentStatus = 'idle';
      appState.statusMessage = `PC task error: ${err.message}`;
      appState.recentEvents.unshift({
        type: 'alert',
        text: `Error spawning PC task: ${err.message}`,
        time: new Date().toLocaleTimeString()
      });
      broadcastState();
      resolve({ success: false, error: err.message });
    });
  });
}

// Application State
let appState = {
  agentStatus: 'working', // 'working' | 'waiting_decision' | 'idle' | 'completed' | 'paused'
  statusMessage: 'Watching active Antigravity session...',
  currentTool: 'session_watch',
  currentThought: 'Connected to desktop transcript stream. Ready for mobile task dispatch.',
  mascotMode: 'bear',
  customLottieUrl: '',
  emergencyHalted: false,
  pcSystemMetrics: getSystemMetrics(),
  activeDevProcesses: [],
  currentRunningTask: null,
  watchedSessionId: 'c300ae39-fe1e-40af-bae7-74c379b88bcb',
  autoFollowLatest: true,
  watchedSessionMeta: {
    id: 'c300ae39-fe1e-40af-bae7-74c379b88bcb',
    shortId: 'c300ae39',
    title: 'Active Antigravity Session',
    stepCount: 0,
    lastActive: 'Just now'
  },
  availableSessions: [],
  issuedTasks: loadPersistedTasks(),
  pendingDecision: {
    id: 'dec-1',
    question: 'How should Antigravity notify you when a critical build step finishes?',
    isMultiSelect: false,
    options: [
      { id: 'opt-1', label: 'Harmonic Chime + Long Haptic Buzz', recommended: true },
      { id: 'opt-2', label: 'Gentle Ripple Pulse (Silent)', recommended: false },
      { id: 'opt-3', label: 'Mascot Celebration Animation Only', recommended: false }
    ],
    answered: false,
    selectedOption: null
  },
  recentDecisions: [],
  pcChecklist: [
    { id: 'pc-1', title: 'Download & sideload Android APK to phone', done: false, category: 'App Deployment' },
    { id: 'pc-2', title: 'Verify local WiFi LAN firewall permissions', done: true, category: 'Network' },
    { id: 'pc-3', title: 'Review multi-monitor desktop workspace view', done: false, category: 'Workspace' },
    { id: 'pc-4', title: 'Desktop UAC / Administrator prompt elevation', done: false, category: 'Security' }
  ],
  recentEvents: [
    { type: 'tool', text: 'Auto-watcher initialized on desktop brain directory', time: new Date().toLocaleTimeString() }
  ],
  connectedClients: 0
};

// Broadcast state to all connected mobile clients
function broadcastState() {
  try {
    const payload = JSON.stringify({ type: 'STATE_UPDATE', data: appState });
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(payload);
        } catch (err) {
          // ignore client socket send errors
        }
      }
    }
  } catch (e) {
    console.error('Failed to broadcast state:', e.message);
  }
}

// Discover sessions in C:\Users\AUGUSTINE\.gemini\antigravity\brain
function scanSessions() {
  if (!fs.existsSync(BRAIN_DIR)) return [];
  try {
    const entries = fs.readdirSync(BRAIN_DIR, { withFileTypes: true });
    const sessions = [];

    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name === 'tempmediaStorage') continue;
      const transcriptPath = path.join(BRAIN_DIR, entry.name, '.system_generated', 'logs', 'transcript.jsonl');
      if (!fs.existsSync(transcriptPath)) continue;

      const stat = fs.statSync(transcriptPath);
      let title = `Session ${entry.name.slice(0, 8)}`;
      let stepCount = 0;
      let lastThought = '';
      let lastTool = '';

      try {
        const content = fs.readFileSync(transcriptPath, 'utf-8');
        const lines = content.trim().split('\n').filter(Boolean);
        stepCount = lines.length;

        // Read backwards to find latest user prompt and latest planner response
        for (let i = lines.length - 1; i >= Math.max(0, lines.length - 40); i--) {
          try {
            const step = JSON.parse(lines[i]);
            if (!lastThought && step.thinking) {
              lastThought = step.thinking.slice(0, 160) + (step.thinking.length > 160 ? '...' : '');
            }
            if (!lastTool && step.tool_calls && step.tool_calls.length > 0) {
              lastTool = step.tool_calls[0].name || 'tool_call';
            }
            if (step.type === 'USER_INPUT' && step.content) {
              const match = step.content.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i);
              const rawText = match ? match[1].trim() : step.content.trim();
              if (rawText && !rawText.startsWith('The following is a')) {
                title = rawText.slice(0, 65) + (rawText.length > 65 ? '...' : '');
                break;
              }
            }
          } catch (e) {
            // skip malformed line
          }
        }
      } catch (e) {
        // ignore read error
      }

      sessions.push({
        id: entry.name,
        shortId: entry.name.slice(0, 8),
        title,
        stepCount,
        lastThought,
        lastTool,
        mtimeMs: stat.mtimeMs,
        lastActive: new Date(stat.mtimeMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      });
    }

    sessions.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return sessions.slice(0, 8);
  } catch (e) {
    return [];
  }
}

let lastStepCountBySession = {};

function syncWatchedTranscript() {
  const sessions = scanSessions();
  appState.availableSessions = sessions;

  if (sessions.length === 0) return;

  // If autoFollowLatest is enabled, pick the newest session
  if (appState.autoFollowLatest) {
    appState.watchedSessionId = sessions[0].id;
  }

  const activeSession = sessions.find(s => s.id === appState.watchedSessionId) || sessions[0];
  appState.watchedSessionId = activeSession.id;
  appState.watchedSessionMeta = {
    id: activeSession.id,
    shortId: activeSession.shortId,
    title: activeSession.title,
    stepCount: activeSession.stepCount,
    lastActive: activeSession.lastActive
  };

  const prevCount = lastStepCountBySession[activeSession.id] || 0;
  const hasNewSteps = activeSession.stepCount !== prevCount;
  lastStepCountBySession[activeSession.id] = activeSession.stepCount;

  if (activeSession.lastThought) {
    appState.currentThought = activeSession.lastThought;
  }
  if (activeSession.lastTool) {
    appState.currentTool = activeSession.lastTool;
  }

  if (hasNewSteps && prevCount > 0 && !appState.emergencyHalted) {
    appState.agentStatus = 'working';
    appState.statusMessage = `Step #${activeSession.stepCount} · Running ${activeSession.lastTool || 'agent'}...`;
    appState.recentEvents.unshift({
      type: 'tool',
      text: `[${activeSession.shortId}] Step #${activeSession.stepCount}: ${activeSession.lastTool || 'Updated'}`,
      time: new Date().toLocaleTimeString()
    });
    appState.recentEvents = appState.recentEvents.slice(0, 25);
  }

  broadcastState();
}

// Initial scan + periodic 2.5s watcher
syncWatchedTranscript();
setInterval(syncWatchedTranscript, 2500);

// REST Endpoints
app.get('/api/state', (req, res) => {
  res.json(appState);
});

app.get('/api/sessions', (req, res) => {
  const sessions = scanSessions();
  appState.availableSessions = sessions;
  res.json({
    watchedSessionId: appState.watchedSessionId,
    autoFollowLatest: appState.autoFollowLatest,
    sessions
  });
});

// Initialize or switch which session is watched from the phone
app.post('/api/sessions/watch', (req, res) => {
  const { sessionId, autoFollowLatest } = req.body;
  if (typeof autoFollowLatest === 'boolean') {
    appState.autoFollowLatest = autoFollowLatest;
  }
  if (sessionId) {
    appState.watchedSessionId = sessionId;
    appState.autoFollowLatest = false;
  }
  syncWatchedTranscript();
  appState.recentEvents.unshift({
    type: 'agent',
    text: appState.autoFollowLatest
      ? `Watcher set to Auto-Follow Latest Session (${appState.watchedSessionMeta.shortId})`
      : `Locked watcher onto session ${appState.watchedSessionMeta.shortId}`,
    time: new Date().toLocaleTimeString()
  });
  broadcastState();
  res.json({ success: true, watchedSessionMeta: appState.watchedSessionMeta, autoFollowLatest: appState.autoFollowLatest });
});

// Issue a new task from the phone app
app.post('/api/tasks/issue', (req, res) => {
  const { prompt, priority } = req.body;
  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: 'Task prompt is required' });
  }

  const cleanPrompt = prompt.trim();
  const newTask = {
    id: 'task-' + Date.now(),
    prompt: cleanPrompt,
    priority: priority === 'high' ? 'high' : 'normal',
    status: 'queued',
    sessionId: appState.watchedSessionId,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  appState.issuedTasks.unshift(newTask);
  savePersistedTasks(appState.issuedTasks);

  appState.agentStatus = 'working';
  appState.statusMessage = `Task dispatched: "${cleanPrompt.slice(0, 42)}${cleanPrompt.length > 42 ? '...' : ''}"`;
  appState.recentEvents.unshift({
    type: 'reply',
    text: `Dispatched [${newTask.priority.toUpperCase()}]: "${cleanPrompt}"`,
    time: new Date().toLocaleTimeString()
  });

  broadcastState();
  res.json({ success: true, task: newTask, tasks: appState.issuedTasks });
});

// Update or remove an issued task
app.post('/api/tasks/update', (req, res) => {
  const { id, status, remove } = req.body;
  if (remove) {
    appState.issuedTasks = appState.issuedTasks.filter(t => t.id !== id);
  } else {
    const task = appState.issuedTasks.find(t => t.id === id);
    if (task && status) {
      task.status = status;
    }
  }
  savePersistedTasks(appState.issuedTasks);
  broadcastState();
  res.json({ success: true, tasks: appState.issuedTasks });
});

// Submit decision from phone
app.post('/api/decisions/respond', (req, res) => {
  const { decisionId, optionId, optionLabel, customText } = req.body;
  if (appState.pendingDecision && appState.pendingDecision.id === decisionId) {
    const chosen = optionLabel || customText || optionId;
    appState.pendingDecision.answered = true;
    appState.pendingDecision.selectedOption = chosen;
    appState.recentDecisions.unshift({
      id: decisionId,
      question: appState.pendingDecision.question,
      selectedOption: chosen,
      timestamp: new Date().toLocaleTimeString()
    });
    appState.agentStatus = 'working';
    appState.statusMessage = `Decision received: "${chosen}". Proceeding...`;
    appState.recentEvents.unshift({
      type: 'decision',
      text: `Decision made from phone: ${chosen}`,
      time: new Date().toLocaleTimeString()
    });
    setTimeout(() => {
      appState.pendingDecision = null;
      broadcastState();
    }, 2000);
    broadcastState();
  }
  res.json({ success: true, state: appState });
});

// Toggle / Add PC Checklist items
app.post('/api/pc-checklist/toggle', (req, res) => {
  const { id } = req.body;
  const item = appState.pcChecklist.find(i => i.id === id);
  if (item) {
    item.done = !item.done;
    broadcastState();
  }
  res.json({ success: true, list: appState.pcChecklist });
});

app.post('/api/pc-checklist/add', (req, res) => {
  const { title, category } = req.body;
  if (title) {
    appState.pcChecklist.push({
      id: 'pc-' + Date.now(),
      title,
      category: category || 'Desk Task',
      done: false
    });
    broadcastState();
  }
  res.json({ success: true, list: appState.pcChecklist });
});

// Emergency Pause / Kill-Switch from phone
app.post('/api/emergency-halt', (req, res) => {
  appState.emergencyHalted = true;
  appState.agentStatus = 'paused';
  appState.statusMessage = 'EMERGENCY HALT TRIGGERED FROM PHONE';
  appState.recentEvents.unshift({
    type: 'alert',
    text: 'User triggered Emergency Kill-Switch from Android companion.',
    time: new Date().toLocaleTimeString()
  });
  broadcastState();
  res.json({ success: true, halted: true });
});

// Resume agent
app.post('/api/resume', (req, res) => {
  appState.emergencyHalted = false;
  appState.agentStatus = 'working';
  appState.statusMessage = 'Resumed from phone.';
  broadcastState();
  res.json({ success: true, resumed: true });
});

// Quick-Replies from phone (also logs into task queue for visibility)
app.post('/api/quick-reply', (req, res) => {
  const { text } = req.body;
  if (text) {
    appState.recentEvents.unshift({
      type: 'reply',
      text: `Phone instruction: "${text}"`,
      time: new Date().toLocaleTimeString()
    });
    appState.statusMessage = `Instruction received: "${text}"`;
    broadcastState();
  }
  res.json({ success: true });
});

// Mascot settings (custom Lottie URL / mascot toggle)
app.post('/api/mascot/settings', (req, res) => {
  const { mascotMode, customLottieUrl } = req.body;
  if (mascotMode) appState.mascotMode = mascotMode;
  if (customLottieUrl !== undefined) appState.customLottieUrl = customLottieUrl;
  broadcastState();
  res.json({ success: true, mascotMode: appState.mascotMode, customLottieUrl: appState.customLottieUrl });
});

// Simulated Status trigger for phone testing
app.post('/api/sim-status', (req, res) => {
  const { status } = req.body;
  if (['working', 'waiting_decision', 'idle', 'completed', 'paused'].includes(status)) {
    appState.agentStatus = status;
    if (status === 'waiting_decision' && !appState.pendingDecision) {
      appState.pendingDecision = {
        id: 'dec-' + Date.now(),
        question: 'Should we optimize for maximum battery efficiency or real-time 60fps mascot fidelity?',
        isMultiSelect: false,
        options: [
          { id: 'opt-a', label: 'Smooth 60fps Mascot Animations (Recommended)', recommended: true },
          { id: 'opt-b', label: 'Battery Saver Ambient Mode', recommended: false }
        ],
        answered: false,
        selectedOption: null
      };
    }
    broadcastState();
  }
  res.json({ success: true, status: appState.agentStatus });
});

// ==========================================
// PC REMOTE CONTROL & TASK ORCHESTRATION API
// ==========================================

// Execute command or task directly on PC
app.post('/api/pc/execute', async (req, res) => {
  const { taskId, command, title } = req.body;
  let targetCmd = command;
  let targetTitle = title;

  if (taskId) {
    const existing = appState.issuedTasks.find(t => t.id === taskId);
    if (existing) {
      targetTitle = existing.prompt || existing.title;
      targetCmd = existing.command || mapPromptToCommand(existing.prompt);
    }
  }

  if (!targetCmd && targetTitle) {
    targetCmd = mapPromptToCommand(targetTitle);
  }

  if (!targetCmd) {
    return res.status(400).json({ error: 'Command or task title is required' });
  }

  // Run asynchronously without blocking HTTP response
  executePcCommand(targetCmd, targetTitle, taskId);
  res.json({ success: true, message: 'PC execution started', currentRunning: appState.currentRunningTask, tasks: appState.issuedTasks });
});

// Add task to PC Queue
app.post('/api/pc/queue/add', (req, res) => {
  const { title, command, priority } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const cleanTitle = title.trim();
  const cleanCmd = (command && command.trim()) ? command.trim() : mapPromptToCommand(cleanTitle);

  const newTask = {
    id: 'task-' + Date.now(),
    prompt: cleanTitle,
    command: cleanCmd,
    priority: priority === 'high' ? 'high' : 'normal',
    status: 'queued',
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    output: ''
  };

  appState.issuedTasks.unshift(newTask);
  savePersistedTasks(appState.issuedTasks);

  appState.recentEvents.unshift({
    type: 'reply',
    text: `📥 Queued for PC: "${cleanTitle}"`,
    time: new Date().toLocaleTimeString()
  });

  broadcastState();
  res.json({ success: true, task: newTask, tasks: appState.issuedTasks });
});

// Run next queued task on PC
app.post('/api/pc/queue/run-next', async (req, res) => {
  const nextTask = appState.issuedTasks.find(t => t.status === 'queued');
  if (!nextTask) {
    return res.json({ success: false, message: 'No queued tasks found' });
  }

  const cmd = nextTask.command || mapPromptToCommand(nextTask.prompt);
  executePcCommand(cmd, nextTask.prompt, nextTask.id);
  res.json({ success: true, executedTaskId: nextTask.id, tasks: appState.issuedTasks });
});

// Delete task from queue
app.post('/api/pc/queue/delete', (req, res) => {
  const { id } = req.body;
  if (id) {
    appState.issuedTasks = appState.issuedTasks.filter(t => t.id !== id);
    savePersistedTasks(appState.issuedTasks);
    broadcastState();
  }
  res.json({ success: true, tasks: appState.issuedTasks });
});

// Kill process or abort currently running task on PC
app.post('/api/pc/kill', (req, res) => {
  const { pid } = req.body;
  if (pid) {
    exec(`taskkill /F /PID ${pid}`, (err) => {
      appState.recentEvents.unshift({
        type: 'alert',
        text: `Terminated process PID ${pid} from phone.`,
        time: new Date().toLocaleTimeString()
      });
      broadcastState();
      res.json({ success: !err, pid });
    });
  } else if (currentRunningProcess && currentRunningProcess.pid) {
    const killedPid = currentRunningProcess.pid;
    exec(`taskkill /F /T /PID ${killedPid}`, (err) => {
      currentRunningProcess = null;
      appState.currentRunningTask = null;
      appState.agentStatus = 'idle';
      appState.statusMessage = 'Active PC task aborted from phone.';
      appState.recentEvents.unshift({
        type: 'alert',
        text: `Halted active PC task (PID ${killedPid}) from phone.`,
        time: new Date().toLocaleTimeString()
      });
      broadcastState();
      res.json({ success: true, killedPid });
    });
  } else {
    res.json({ success: false, message: 'No running task to halt' });
  }
});

// Get live PC system metrics and active dev processes
app.get('/api/pc/system', async (req, res) => {
  const metrics = getSystemMetrics();
  const processes = await getActiveDevProcesses();
  appState.pcSystemMetrics = metrics;
  appState.activeDevProcesses = processes;
  res.json({ 
    success: true, 
    metrics, 
    processes, 
    currentRunning: currentRunningProcess ? { title: currentRunningProcess.title, pid: currentRunningProcess.pid } : null 
  });
});

// Periodically update PC system metrics & processes
setInterval(async () => {
  try {
    appState.pcSystemMetrics = getSystemMetrics();
    appState.activeDevProcesses = await getActiveDevProcesses();
    broadcastState();
  } catch (e) {
    // silent
  }
}, 5000);

// Serve download of APK
app.get('/download/antigrav-companion.apk', (req, res) => {
  const apkPath = path.join(rootDir, 'android-build', 'antigrav-pocket-companion.apk');
  const fallbackApkPath = path.join(rootDir, 'public', 'antigrav-companion.apk');
  const target = fs.existsSync(apkPath) ? apkPath : fallbackApkPath;
  if (fs.existsSync(target)) {
    res.download(target, 'antigrav-pocket-companion.apk');
  } else {
    res.status(404).send('APK build in progress. Please check back in a moment or run npm run build:apk');
  }
});

// Serve download of Habit Tracker (HabitOps / HabitCraft) APK
app.get(['/download/habitops.apk', '/download/habitcraft.apk', '/download/habit-tracker.apk'], (req, res) => {
  const habitApkOps = path.join(rootDir, '..', 'proj8-habittracker', 'habitops.apk');
  const habitApkCraft = path.join(rootDir, '..', 'proj8-habittracker', 'habitcraft.apk');
  const target = fs.existsSync(habitApkOps) ? habitApkOps : (fs.existsSync(habitApkCraft) ? habitApkCraft : null);
  if (target) {
    res.download(target, 'habitops.apk');
  } else {
    res.status(404).send('HabitOps APK not found.');
  }
});

// WebSocket Connection handling
wss.on('connection', (ws) => {
  appState.connectedClients = wss.clients.size;
  ws.send(JSON.stringify({ type: 'INIT', data: appState }));
  broadcastState();

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG' }));
      }
    } catch (e) {
      // ignore
    }
  });

  ws.on('close', () => {
    appState.connectedClients = wss.clients.size;
    broadcastState();
  });
});

// Get primary local LAN IPv4 address
function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const PORT = process.env.PORT || 4040;
server.listen(PORT, '0.0.0.0', () => {
  const localIp = getLocalIp();
  const phoneUrl = `http://${localIp}:${PORT}`;
  console.log('====================================================');
  console.log('🚀 ANTIGRAV POCKET COMPANION HOST BRIDGE RUNNING');
  console.log(`📱 Connect from phone: ${phoneUrl}`);
  console.log(`💻 Local PC view:      http://localhost:${PORT}`);
  console.log('====================================================');
  console.log('Scan this QR code with your Android phone:');
  qrcodeTerminal.generate(phoneUrl, { small: true });
  console.log('====================================================');
});
