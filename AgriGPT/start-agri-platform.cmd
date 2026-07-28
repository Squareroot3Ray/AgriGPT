@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Qitian Agri Platform - Local Server

echo.
echo ===============================================
echo   Qitian Agri Platform is starting...
echo ===============================================
echo.
echo URL:
echo   http://127.0.0.1:4173/
echo.
echo Keep this window open while using the platform.
echo If the browser opens too early, wait 2 seconds and refresh.
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Please install Node.js or make sure node is available in PATH.
  echo.
  pause
  exit /b 1
)

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://127.0.0.1:4173/'"

node server.mjs

echo.
echo The local server stopped. If this was unexpected, send me the error text above.
pause
