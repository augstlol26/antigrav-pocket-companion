@echo off
title Antigrav Pocket Companion - Host Bridge Server
cd /d "%~dp0"
echo ==========================================================
echo   ANTIGRAV POCKET COMPANION - HOST BRIDGE SERVER
echo ==========================================================
echo Starting server on port 4040...
node server/bridge.js
pause

