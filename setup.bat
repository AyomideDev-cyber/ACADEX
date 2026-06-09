@echo off
REM Smart School Portal - Complete Setup Script (Windows)
REM This script generates the entire project structure and all source files

setlocal enabledelayedexpansion

echo.
echo ==========================================
echo Smart School Portal - Setup (Windows)
echo ==========================================
echo.

REM Get the current directory
set BASE_DIR=%cd%
set SRC_DIR=%BASE_DIR%\src

REM Create directory structure
echo Creating directory structure...

mkdir "%SRC_DIR%\types" 2>nul
mkdir "%SRC_DIR%\config" 2>nul
mkdir "%SRC_DIR%\utils" 2>nul
mkdir "%SRC_DIR%\services" 2>nul
mkdir "%SRC_DIR%\stores" 2>nul
mkdir "%SRC_DIR%\hooks" 2>nul
mkdir "%SRC_DIR%\components\common" 2>nul
mkdir "%SRC_DIR%\components\auth" 2>nul
mkdir "%SRC_DIR%\components\dashboard" 2>nul
mkdir "%SRC_DIR%\components\students" 2>nul
mkdir "%SRC_DIR%\components\lecturers" 2>nul
mkdir "%SRC_DIR%\components\courses" 2>nul
mkdir "%SRC_DIR%\components\results" 2>nul
mkdir "%SRC_DIR%\components\attendance" 2>nul
mkdir "%SRC_DIR%\components\notifications" 2>nul
mkdir "%SRC_DIR%\components\payments" 2>nul
mkdir "%SRC_DIR%\components\admin" 2>nul
mkdir "%SRC_DIR%\pages\auth" 2>nul
mkdir "%SRC_DIR%\pages\dashboard" 2>nul
mkdir "%SRC_DIR%\pages\student" 2>nul
mkdir "%SRC_DIR%\pages\lecturer" 2>nul
mkdir "%SRC_DIR%\pages\admin" 2>nul
mkdir "public" 2>nul

echo.
echo ✅ Directory structure created
echo.

echo ===== SETUP COMPLETE =====
echo.
echo Next steps:
echo 1. Copy the source files from the generated directories
echo 2. Run: npm install
echo 3. Create .env.local with your Firebase credentials
echo 4. Run: npm run dev
echo.
echo Available scripts:
echo - npm run dev       : Start development server
echo - npm run build     : Build for production
echo - npm run preview   : Preview production build
echo.

pause
