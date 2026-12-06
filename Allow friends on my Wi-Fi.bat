@echo off
rem Run once. Lets other computers on your home network reach Arcane Table on port 8787.
rem Windows will ask for administrator permission.
net session >nul 2>&1
if %errorlevel% neq 0 (
  powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0'"
  exit /b
)
netsh http add urlacl url=http://+:8787/ user=Everyone
netsh advfirewall firewall delete rule name="Arcane Table" >nul 2>&1
netsh advfirewall firewall add rule name="Arcane Table" dir=in action=allow protocol=TCP localport=8787 profile=private
echo.
echo Done. Restart "Start Arcane Table.bat" and the window will show a "Same Wi-Fi" link.
echo (Your Wi-Fi must be set to a Private network in Windows settings.)
pause
