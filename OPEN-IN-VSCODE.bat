@echo off
cd /d "%~dp0"
where code >nul 2>nul
if errorlevel 1 (
  echo VS Code command-line launcher "code" was not found in PATH.
  echo Open Visual Studio Code, then choose File ^> Open Workspace from File...
  echo Select: %~dp0AM-ArtAcademia.code-workspace
  pause
  exit /b 1
)
code "%~dp0AM-ArtAcademia.code-workspace"
