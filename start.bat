@echo off
setlocal
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
set "PUPPETEER_SKIP_DOWNLOAD=true"
set "PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true"
cd /d "%~dp0"
if not exist node_modules (
  echo Installing required packages...
  call npm install --omit=dev
)
echo Starting ClassConnect at http://localhost:3000
start "" "http://localhost:3000"
node --no-network-family-autoselection server\index.js
pause
