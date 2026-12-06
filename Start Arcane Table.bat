@echo off
rem Starts the game server and opens the game in your browser.
rem Keep this window open while you play; close it to stop.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Open arcane-table.html
pause
