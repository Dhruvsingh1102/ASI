@echo off
title ASI - Autonomous Secure Intelligence (Next.js + TypeScript)
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo Starting ASI (Next.js + TypeScript) at http://127.0.0.1:3000 ...
start "" http://127.0.0.1:3000
npm.cmd run dev
pause
