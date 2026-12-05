@echo off
setlocal
cd /d "%~dp0"

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
)

echo Starting Browser Mockup Studio...
start "" http://localhost:3000
call npm run dev
