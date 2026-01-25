#!/bin/bash

echo "Starting AI Travel Planner..."
echo

echo "Installing frontend dependencies..."
npm install

echo
echo "Installing backend dependencies..."
cd backend
pip install -r requirements.txt

echo
echo "Starting backend server..."
python -m uvicorn main:app --reload --port 8000 &

echo
echo "Starting frontend development server..."
cd ..
sleep 3
npm run dev &

echo
echo "Both servers are starting..."
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:8000"
echo

wait