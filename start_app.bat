@echo off
echo  ============================================
echo     CareerPredictor AI - Starting Up...
echo  ============================================
echo.

echo [1/2] Starting Backend Server...
start "Backend - CareerPredictor" cmd /k "cd backend && python main.py"

echo Waiting for backend...
timeout /t 5 /nobreak > nul

echo [2/2] Starting Frontend...
start "Frontend - CareerPredictor" cmd /k "cd frontend && npm start"

echo.
echo  ============================================
echo   Both servers are starting!
echo   Backend  >> http://localhost:8000
echo   Frontend >> http://localhost:3000
echo   API Docs >> http://localhost:8000/docs
echo  ============================================
echo.
pause
