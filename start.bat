@echo off
setlocal
cd /d "%~dp0"
title Luoyang Heritage Website - Local Server

set "SERVER=LuoyangServer.exe"
if /I "%PROCESSOR_ARCHITECTURE%"=="ARM64" set "SERVER=LuoyangServer-arm64.exe"

if not exist "%SERVER%" (
  echo.
  echo ERROR: %SERVER% is missing.
  echo Please fully extract the ZIP before running start.bat.
  echo.
  pause
  exit /b 1
)

"%SERVER%"

echo.
echo The local server has stopped.
pause
