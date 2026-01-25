@echo off
echo Starting AI Travel Planner...
echo.

echo Installing frontend dependencies...
call npm install

echo.
echo Installing backend dependencies...
cd backend
call pip install -r requirements.txt

echo.
echo Starting backend server...
start cmd /k "python -m uvicorn main:app --reload --port 8000"

echo.
echo Starting frontend development server...
cd ..
timeout /t 3 /nobreak > nul
start cmd /k "npm run dev"

echo.
echo Both servers are starting...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:8000
echo.
pause