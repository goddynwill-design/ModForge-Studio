@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Install Node.js LTS first. & pause & exit /b 1)
if not exist node_modules call npm install
call npm start
