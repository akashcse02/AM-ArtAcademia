@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 22 LTS or newer is required.& pause & exit /b 1)
node -e "const v=Number(process.versions.node.split('.')[0]); if(v<22) process.exit(1)" || (echo Please install Node.js 22 LTS or newer.& pause & exit /b 1)
call npm run setup
if errorlevel 1 goto :error
echo.
echo Setup complete. Start MongoDB, then run START-DEV-WINDOWS.bat or use the VS Code task.
pause
exit /b 0
:error
echo Setup failed. Read the error above before continuing.
pause
exit /b 1
