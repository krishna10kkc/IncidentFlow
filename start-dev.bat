@echo off
title IncidentFlow - Starting Development Servers
echo ========================================================
echo   Starting IncidentFlow (Backend API + Frontend Client)
echo ========================================================
echo.

set PATH=C:\Program Files\nodejs;C:\Users\LENOVO\AppData\Local\Programs\Git\cmd;%PATH%

echo [1/2] Starting Backend API Server on http://localhost:5000 ...
start "IncidentFlow Backend API" cmd /k "cd /d "%~dp0backend" && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend Vite Server on http://localhost:5173 ...
start "IncidentFlow Frontend Client" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ========================================================
echo   IncidentFlow is running!
echo   Frontend URL: http://localhost:5173
echo   Backend URL:  http://localhost:5000
echo   Health Check: http://localhost:5000/api/health
echo ========================================================
echo.
pause
