@echo off
setlocal
cd /d "%~dp0"
set "NEXT_TELEMETRY_DISABLED=1"
where node >nul 2>nul || set "PATH=%PATH%;%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin"
if not exist "node_modules\next\dist\bin\next" (
  echo Run pnpm install first.
  pause
  exit /b 1
)
node launch.mjs
if errorlevel 1 pause
