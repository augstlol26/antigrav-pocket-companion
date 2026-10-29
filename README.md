# 🐻 Antigrav Pocket Companion (Android)

A companion application for Android smartphones that pairs with your desktop Antigravity AI pair programming session.

## Quick Start: Connect From Your Phone

1. Ensure your Android phone is connected to the same local Wi-Fi network as this PC.
2. In your phone browser (Chrome), open:
   ```
   http://192.168.100.12:4040
   ```
   *(Or scan the QR code printed in the desktop terminal)*
3. **Download Native Android APK**:
   - Tap **Settings** in the bottom navigation and tap **Download APK**, or directly download:
     `http://192.168.100.12:4040/download/antigrav-companion.apk`
   - Open the downloaded `.apk` on your phone and tap **Install**!
4. **Or Install as PWA**:
   - In Chrome on Android, tap the three dots menu `⋮` and select **"Add to Home screen"** or **"Install App"**.

---

## Key Features

- **Cute Animated Mascot (Barnaby Bear)**:
  - 💻 **Working**: Frantically typing on a glowing mini laptop with code sparks.
  - ❓ **Decision Needed**: Waving an amber decision signboard with harmonic sound chime + vibration.
  - 💤 **Idle / Sleeping**: Curled up on a plush pillow with floating `Zzz` bubbles.
  - 🎉 **Completed**: Jumping for joy and waving a coffee mug with confetti!
- **Custom Animation Loader**:
  - Found a cute bear/plushy animation online? Go to **Settings**, paste any Lottie JSON URL from [LottieFiles.com](https://lottiefiles.com), and tap **Apply**!
- **Decision Center**:
  - Whenever Antigravity asks a question or gets blocked, tactile 48dp decision cards appear with one-tap answers and instant haptic feedback.
- **"Computer Required" (PC-Only Checklist)**:
  - Clearly tracks tasks that genuinely require you to be at your physical computer.
  - Shows `ALL CLEAR ☕` when you can relax on the couch, and `DESK NEEDED` when your physical presence is required.
- **Emergency Kill-Switch**:
  - Hold the emergency pause button for 1.1s from your phone to immediately halt runaway agent loops or tool calls without running to your desk.
- **Live Terminal & Quick Replies**:
  - Read thoughts and tool executions in real-time, or tap one-touch quick response chips (`"Looks good, continue"`, `"Explain this"`, `"Hold on"`).

---

## Build Scripts

- Start Bridge Server: `npm start`
- Rebuild Frontend Bundle: `npm run build`
- Recompile & Sign Native Android APK: `npm run build:apk`

