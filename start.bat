@echo off
setlocal enabledelayedexpansion

echo.
echo ========================================================================
echo   CONVERSATIONAL CLARITY ENGINE - AUTOMATED STARTUP
echo ========================================================================
echo.
echo   This script will automatically:
echo   [1] Check Python installation
echo   [2] Check Node.js installation
echo   [3] Install all dependencies (Python + npm)
echo   [4] Verify trained models exist
echo   [5] Start Backend Server (Port 8000)
echo   [6] Start Frontend Server (Port 8080/5173)
echo.
echo ========================================================================
echo.

REM ===== STEP 1: Check Python Installation =====
echo [STEP 1/6] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo [ERROR] Python is not installed or not in PATH!
    echo.
    echo ACTION REQUIRED:
    echo   1. Download Python from: https://www.python.org/downloads/
    echo   2. Install Python (Make sure to check "Add Python to PATH")
    echo   3. Restart this script
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
echo [OK] Found: !PYTHON_VERSION!
echo.

REM ===== STEP 2: Check Node.js Installation =====
echo [STEP 2/6] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo [ERROR] Node.js is not installed or not in PATH!
    echo.
    echo ACTION REQUIRED:
    echo   1. Download Node.js from: https://nodejs.org/
    echo   2. Install Node.js LTS version
    echo   3. Restart this script
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo [OK] Found Node.js: !NODE_VERSION!
npm --version >nul 2>&1
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo [OK] Found npm: !NPM_VERSION!
echo.

REM ===== STEP 3: Install Dependencies =====
echo [STEP 3/6] Installing dependencies (this may take 5-10 minutes)...
echo.

REM Create backend virtual environment
if not exist "backend\venv" (
    echo [3.1] Creating Python virtual environment...
    cd backend
    python -m venv venv
    if errorlevel 1 (
        echo [ERROR] Failed to create virtual environment
        cd ..
        pause
        exit /b 1
    )
    echo [OK] Virtual environment created
    cd ..
) else (
    echo [3.1] [OK] Virtual environment already exists
)

REM Install Python packages
echo [3.2] Installing Python packages (PyTorch, FastAPI, etc.)...
echo       This will take a few minutes, please wait...
cd backend
call venv\Scripts\activate.bat
pip install -q --upgrade pip
pip install -q -r requirements.txt
if errorlevel 1 (
    echo.
    echo [ERROR] Failed to install Python packages
    echo.
    echo ACTION REQUIRED:
    echo   Check if requirements.txt exists in backend folder
    echo   Try running manually: pip install -r backend/requirements.txt
    echo.
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Python packages installed successfully
echo.

REM Install npm packages
if not exist "node_modules" (
    echo [3.3] Installing frontend dependencies (React, Vite, etc.)...
    echo       This will take a few minutes, please wait...
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] Failed to install npm packages
        echo.
        echo ACTION REQUIRED:
        echo   Check if package.json exists in root folder
        echo   Try running manually: npm install
        echo.
        pause
        exit /b 1
    )
    echo [OK] Frontend dependencies installed successfully
) else (
    echo [3.3] [OK] Frontend dependencies already installed
)
echo.

REM ===== STEP 4: Verify Models Exist =====
echo [STEP 4/6] Verifying trained models...
if not exist "backend\saved_models\cql_model.pt" (
    echo.
    echo [WARNING] Trained model not found: backend\saved_models\cql_model.pt
    echo.
    echo ACTION REQUIRED:
    echo   Your trained model files are missing. You need to either:
    echo.
    echo   OPTION A - Use Pre-trained Model:
    echo     1. Place cql_model.pt in backend\saved_models\
    echo     2. Run optimzed.ipynb cells 1, 3, and 11 to generate support files
    echo.
    echo   OPTION B - Train From Scratch:
    echo     1. Open optimzed.ipynb in Jupyter/VS Code
    echo     2. Run all cells (Steps 1-8) - takes 30-40 minutes
    echo.
    pause
    exit /b 1
)

if not exist "backend\saved_models\actions.npy" (
    echo.
    echo [WARNING] Support files not found in backend\saved_models\
    echo.
    echo ACTION REQUIRED:
    echo   1. Open optimzed.ipynb
    echo   2. Run cells 1 (Load Data), 3 (Enumerate Actions), and 11 (Export)
    echo   3. This generates: actions.npy, action2id.npy, clarifying_questions.npy, etc.
    echo   4. Takes only 2-3 minutes
    echo.
    pause
    exit /b 1
)

echo [OK] Model file found: cql_model.pt
echo [OK] Support files found: actions.npy, action2id.npy, etc.
echo.

REM ===== STEP 5: Start Backend Server =====
echo [STEP 5/6] Starting Backend Server...
echo.
echo [INFO] Backend server will start on: http://localhost:8000
echo [INFO] API documentation available at: http://localhost:8000/docs
echo.
start "Conversational Clarity - Backend Server" cmd /k "cd backend && call venv\Scripts\activate.bat && echo [BACKEND] Starting server on port 8000... && echo [BACKEND] Press Ctrl+C to stop && echo. && python main.py"

REM Wait for backend to initialize
echo [INFO] Waiting for backend to initialize (5 seconds)...
timeout /t 5 /nobreak >nul

REM ===== STEP 6: Start Frontend Server =====
echo [STEP 6/6] Starting Frontend Server...
echo.
echo [INFO] Frontend will start on: http://localhost:8080 or http://localhost:5173
echo.
start "Conversational Clarity - Frontend Server" cmd /k "echo [FRONTEND] Starting development server... && echo [FRONTEND] Press Ctrl+C to stop && echo. && npm run dev"

REM Wait a moment for frontend to start
timeout /t 3 /nobreak >nul

echo.
echo ========================================================================
echo   STARTUP COMPLETE - ALL SERVICES RUNNING!
echo ========================================================================
echo.
echo   Backend Server:  http://localhost:8000
echo   API Docs:        http://localhost:8000/docs
echo   Frontend:        http://localhost:8080  (or check terminal for actual port)
echo.
echo   Two new terminal windows have opened:
echo     - Backend Server Window  (shows API logs)
echo     - Frontend Server Window (shows React/Vite logs)
echo.
echo   USAGE:
echo     1. Open http://localhost:8080 in your browser
echo     2. Click "Start Using" to test the chatbot
echo     3. To stop: Close both terminal windows or press Ctrl+C in each
echo.
echo   TROUBLESHOOTING:
echo     - Backend errors: Check "Backend Server" terminal window
echo     - Frontend errors: Check "Frontend Server" terminal window
echo     - Port already in use: Close other apps using ports 8000 or 8080
echo.
echo ========================================================================
echo.
echo Press any key to close this window (servers will keep running)...
pause >nul
