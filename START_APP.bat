@echo off
setlocal

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js is not installed or is not available on PATH.
  echo.
  echo Install the LTS version from:
  echo https://nodejs.org/
  echo.
  echo After installing Node.js, close this window, reopen VS Code or Command Prompt,
  echo then run START_APP.bat again.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo.
  echo npm is not available on PATH, even though Node.js was found.
  echo Reinstall Node.js LTS and make sure npm is selected during installation.
  echo.
  pause
  exit /b 1
)

if not exist node_modules (
  echo.
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo.
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)

echo.
echo Starting Smart School Management Portal...
echo Open http://localhost:3000 after Vite finishes starting.
echo.
call npm run dev

pause
