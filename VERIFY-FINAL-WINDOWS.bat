@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 22 or newer is required.& pause & exit /b 1)
node -e "const v=Number(process.versions.node.split('.')[0]); if(v<22) process.exit(1)" || (echo Please install Node.js 22 LTS or newer.& pause & exit /b 1)
echo Running Phase 1-6 structural regression tests...
call npm run test:all || goto :error
echo Running TypeScript checks...
call npm run typecheck || goto :error
echo Building production app...
call npm run build || goto :error
echo Checking landing page JavaScript budget...
call npm run test:performance || goto :error
echo Running browser E2E and accessibility checks...
call npm run test:e2e || goto :error
echo.
echo Final verification completed. Review the Playwright HTML report and PHASE-6-REPORT.md.
pause
exit /b 0
:error
echo.
echo Final verification stopped. Fix the reported issue before deployment.
pause
exit /b 1
