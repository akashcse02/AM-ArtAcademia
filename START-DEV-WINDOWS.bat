@echo off
cd /d "%~dp0"
if not exist .env (
  echo Missing .env. Run SETUP-WINDOWS.bat first.
  pause
  exit /b 1
)
call npm run dev
