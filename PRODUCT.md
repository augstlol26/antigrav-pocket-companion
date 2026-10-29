# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Stack

Node.js (companion daemon & real-time bridge) + Modern Vanilla Mobile Web/PWA (Vite, zero bloat, high responsiveness) packaged via Capacitor/Android APK pipeline, featuring WebSockets for instant bidirectional sync, HTML5 Web Audio API, Vibration API, and Lottie-web player.

## Users

Developers and builders working with the Antigravity AI pair programmer on their PC who want the freedom to step away from their desk, relax on the couch, or move around the house while retaining total control, situational awareness, and decision-making authority over the agent's work.

## Product Purpose

"Antigrav Pocket Companion" (or Antigravity Mobile Controller): A companion application for Android smartphones that pairs over local WiFi/tunnel with the desktop Antigravity session. It frees the user from staring at the PC monitor by streaming agent status, displaying an expressive animated mascot (bear/plushy with states for coding, waiting, sleeping, celebrating), surfacing actionable decision prompts with one-tap answers, maintaining a clear "Desktop Required" checklist, and providing an emergency kill-switch and quick-replies.

## Positioning

Unlike generic remote desktop apps (VNC/TeamViewer) which cram an entire desktop UI onto a phone screen, this companion is purpose-built for AI-agent supervision. It distills complex agent telemetry into lightweight, tactile mobile cards: instant decision approvals, mascot status signals, emergency pause, and actionable reminders of what truly needs physical presence at the desktop.

## Operating Context

- Handheld Android phone usage in casual, home, or office settings away from the desk.
- Fast glanceability: user checks the mascot and notification chimes from across the room or on their coffee table.
- High-friction actions are eliminated: one-tap decisions rather than typing terminal commands.
- Local network pairing with zero-config QR code scanning and direct `.apk` sideloading.

## Capabilities and Constraints

- **Live Status & Multi-State Mascot**: Cute plushy/bear mascot with 4 distinct states (Working/Coding, Waiting for Decision, Idle/Sleeping, Completed/Celebrating), plus an online Lottie animation URL loader and asset switcher.
- **Decision Center**: Intercepts active prompts, questions, and approval requests with tactile response buttons that immediately pipe the user's choice back to the agent session.
- **"PC-Only / Computer Required" Checklist**: Dynamic list of tasks that strictly require being physically present at the desk (e.g., local hardware checks, GPU/BIOS settings, downloading/sideloading APK, sensitive desktop logins), with status checkmarks and desktop alerts.
- **Emergency Pause / Kill-Switch**: One-tap halt button to safely pause or stop current task execution from the phone.
- **Audio Chimes & Haptic Alerts**: Distinct pleasant sound effects and vibration pulses when agent finishes a step or awaits a decision.
- **Live Terminal & Diff Inspector**: Collapsible live transcript feed, code diffs, and screenshot gallery with mobile pinch-zoom.
- **Quick-Reply Chips**: Pre-baked responses ("Looks good, continue", "Explain this first", "Hold on", "Skip") plus custom text input.
- **Dual Delivery**: Instant QR-code local web app for zero-wait immediate testing on Android Chrome, plus build pipeline for standalone `.apk` download.

## Brand Commitments

- Aesthetic: Impeccable craftsmanship, warm yet high-tech aesthetic, tactile haptic feedback, fluid 60fps mascot animations, cozy plushy accents, zero clutter.
- Responsive Android ergonomics: Large touch targets (minimum 48dp), thumbs-friendly bottom navigation and floating quick-actions, dark mode optimized for OLED screens.

## Evidence on Hand

- Antigravity agent CLI (`agy.exe`) and agent API (`agentapi.bat`) installed on desktop host.
- Conversation logs and transcripts at `~/.gemini/antigravity/brain/<id>/...`.
- Local Node.js v24 and npm on host PC.

## Product Principles

1. **Freedom from Desk**: Give the user 100% confidence to walk away from their PC without worrying about stalled agents or runaway tasks.
2. **Glanceable Mascot Truth**: The mascot must immediately communicate the exact state of the agent from 5 feet away.
3. **Decisions in One Tap**: Never require typing when a single thumb press will do.
4. **Resilient Local Sync**: Automatic reconnection, zero cloud dependency required, instant local LAN sync.

## Accessibility & Inclusion

- High contrast text against surface backgrounds (WCAG AAA for text).
- Full touch target compliance (>= 48x48 px).
- Dual sensory cues: visual animation state + audio chime + haptic vibration for every key status change.

