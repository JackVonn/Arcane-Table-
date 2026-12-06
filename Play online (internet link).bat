@echo off
rem Same as Start Arcane Table, plus a public internet link for friends who aren't on your Wi-Fi.
rem Needs cloudflared.exe in this folder. See README-ONLINE.txt.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Internet -Open arcane-table.html
pause
