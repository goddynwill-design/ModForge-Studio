@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Install Node.js LTS from https://nodejs.org/ then rerun this file. & pause & exit /b 1)
call npm install || (echo Dependency installation failed. & pause & exit /b 1)
call npm run build:win || (echo Build failed. & pause & exit /b 1)
echo Build completed. See the dist folder.
pause
