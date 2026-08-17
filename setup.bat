@echo off
echo FITTRACK setup
echo 1. Make sure MongoDB is running.
echo 2. Copy .env.example to .env and edit it if needed.
call npm install
echo.
echo To add sample exercises, run: node backend/seed.js
echo To start the project, run: npm start
pause
