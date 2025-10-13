@echo off
echo ========================================
echo    PrepMate - Starting Application
echo ========================================
echo.

REM Check if .env exists in server directory
if not exist "server\.env" (
    echo [ERROR] .env file not found in server directory!
    echo.
    echo Please create a .env file in the server directory.
    echo You can copy .env.example and fill in your values:
    echo.
    echo   cd server
    echo   copy .env.example .env
    echo.
    pause
    exit /b 1
)

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js is installed
echo.

echo [2/4] Starting Backend Server...
start "PrepMate Backend" cmd /k "cd server && npm run dev"
timeout /t 3 >nul
echo [OK] Backend server starting on http://localhost:5000
echo.

echo [3/4] Starting Frontend...
start "PrepMate Frontend" cmd /k "cd client && npm run dev"
timeout /t 3 >nul
echo [OK] Frontend starting on http://localhost:5173
echo.

echo [4/4] Opening browser...
timeout /t 5 >nul
start http://localhost:5173
echo.

echo ========================================
echo    PrepMate is now running!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press any key to stop all servers...
pause >nul

echo.
echo Stopping servers...
taskkill /FI "WindowTitle eq PrepMate Backend*" /T /F >nul 2>&1
taskkill /FI "WindowTitle eq PrepMate Frontend*" /T /F >nul 2>&1
echo Servers stopped.
