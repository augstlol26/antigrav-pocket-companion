import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import os from 'os';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import qrcodeTerminal from 'qrcode-terminal';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const app = express();
app.use(express.json());

// In production / built state, serve dist. Otherwise serve public and src
const distPath = path.join(rootDir, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
} else {
  app.use(express.static(path.join(rootDir, 'public')));
  app.use('/src', express.static(path.join(rootDir, 'src')));
}

const server = createServer(app);
const wss = new WebSocketServer({ server });

// Current conversation tracking
const CONVERSATION_ID = 'c300ae39-fe1e-40af-bae7-74c379b88bcb';
const APPDATA_DIR = 'C:\\Users\\AUGUSTINE\\.gemini\\antigravity';
const TRANSCRIPT_PATH = path.join(APPDATA_DIR, 'brain', CONVERSATION_ID, '.system_generated', 'logs', 'transcript.jsonl');

// Application State
let appState = {
  agentStatus: 'working', // 'working' | 'waiting_decision' | 'idle' | 'completed' | 'paused'
  statusMessage: 'Building Android companion application...',
  currentTool: 'write_file',
  currentThought: 'Authoring real-time host bridge and mascot animation pipeline.',
  mascotMode: 'bear', // 'bear' | 'custom_lottie'
  customLottieUrl: '',
  emergencyHalted: false,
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
  recentDecisions: [
    {
      id: 'dec-0',
      question: 'Which companion features should be included in your Android app?',
      selectedOption: 'All recommended (Emergency Kill-Switch, Audio/Haptic Alerts, Diff Inspector, Quick-Replies)',
      timestamp: new Date().toLocaleTimeString()
    }
  ],
  pcChecklist: [
    { id: 'pc-1', title: 'Download & sideload Android APK to phone', done: false, category: 'App Deployment' },
    { id: 'pc-2', title: 'Verify local WiFi LAN firewall permissions', done: true, category: 'Network' },
    { id: 'pc-3', title: 'Review multi-monitor desktop workspace view', done: false, category: 'Workspace' },
    { id: 'pc-4', title: 'Desktop UAC / Administrator prompt elevation', done: false, category: 'Security' }
  ],
  recentEvents: [
    { type: 'tool', text: 'Initialized project architecture & dependencies', time: new Date().toLocaleTimeString() },
    { type: 'agent', text: 'Authoring host companion bridge on Node.js', time: new Date().toLocaleTimeString() }
  ],
  connectedClients: 0
};

// Broadcast state to all connected mobile clients
function broadcastState() {
  const payload = JSON.stringify({ type: 'STATE_UPDATE', data: appState });
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

// Watch Antigravity transcripts if available
if (fs.existsSync(TRANSCRIPT_PATH)) {
  fs.watchFile(TRANSCRIPT_PATH, { interval: 1000 }, () => {
    try {
      const content = fs.readFileSync(TRANSCRIPT_PATH, 'utf-8');
      const lines = content.trim().split('\n');
      if (lines.length > 0) {
        const lastLine = JSON.parse(lines[lines.length - 1]);
        if (lastLine.thinking) {
          appState.currentThought = lastLine.thinking.slice(0, 150) + '...';
        }
        if (lastLine.tool_calls && lastLine.tool_calls.length > 0) {
          const tool = lastLine.tool_calls[0];
          appState.currentTool = tool.name;
          appState.agentStatus = 'working';
          appState.statusMessage = `Running ${tool.name}...`;
        }
        broadcastState();
      }
    } catch (e) {
      // ignore transient read lock
    }
  });
}

// REST Endpoints
app.get('/api/state', (req, res) => {
  res.json(appState);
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
    // Reset pending decision after 2 seconds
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

// Quick-Replies from phone
app.post('/api/quick-reply', (req, res) => {
  const { text } = req.body;
  appState.recentEvents.unshift({
    type: 'reply',
    text: `Phone reply: "${text}"`,
    time: new Date().toLocaleTimeString()
  });
  appState.statusMessage = `Instruction received: "${text}"`;
  broadcastState();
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

// Serve download of APK
app.get('/download/antigrav-companion.apk', (req, res) => {
  const apkPath = path.join(rootDir, 'android-build', 'app-release.apk');
  const fallbackApkPath = path.join(rootDir, 'public', 'antigrav-companion.apk');
  const target = fs.existsSync(apkPath) ? apkPath : fallbackApkPath;
  if (fs.existsSync(target)) {
    res.download(target, 'antigrav-pocket-companion.apk');
  } else {
    res.status(404).send('APK build in progress. Please check back in a moment or run npm run build:apk');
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

