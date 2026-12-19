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
echo Orbita - http://127.0.0.1:3000/comments
if exist ".next\BUILD_ID" (
  node node_modules\next\dist\bin\next start -H 127.0.0.1 -p 3000
) else (
  node node_modules\next\dist\bin\next dev --webpack -H 127.0.0.1 -p 3000
)
if errorlevel 1 pause
