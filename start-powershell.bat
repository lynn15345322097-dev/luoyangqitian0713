@echo off
setlocal
cd /d "%~dp0"
title Luoyang Heritage Website - PowerShell Fallback
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0local-server-v2.ps1"
echo.
pause
