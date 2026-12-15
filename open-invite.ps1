# Opens an Arcane Table invite in the game on this computer, so you play with your own profiles and decks.
# server.ps1 sets this up as what arcanetable:// links open. An invite looks like
#   arcanetable://join/?room=ABC123&via=https%3A%2F%2Fsome-words.trycloudflare.com
# (the room code, and the address of the host's game, where the room is).
#  - If the game is running here, the invite opens in it.
#  - If not, the game is started (the usual black window) and opens the invite.
#  - If a copy of the game is still running but has stopped answering, that copy is closed first.
# -DryRun only says what it would do (for the tests).
param([string]$Url = '', [int]$Port = 8787, [switch]$DryRun)
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot

function Show-Message([string]$msg) {
  if ($DryRun) { Write-Output "SAY $msg"; return }
  try { Add-Type -AssemblyName PresentationFramework; [void][Windows.MessageBox]::Show($msg, 'Arcane Table') } catch {}
}

# Only a room code and a plain web address are taken from the link: nothing in it is run or opened as it stands
$m = [regex]::Match($Url, '^arcanetable://join/?\?room=([A-Za-z0-9]{4,8})&via=([A-Za-z0-9%._:-]{1,200})/?$')
if (-not $m.Success) { Show-Message 'That invite link could not be read. Ask for a new one.'; exit 1 }
$room = $m.Groups[1].Value.ToUpper()
$via = [Uri]::UnescapeDataString($m.Groups[2].Value)
if ($via -notmatch '^https?://[A-Za-z0-9.-]{1,120}(:\d{1,5})?$') { Show-Message 'That invite link could not be read. Ask for a new one.'; exit 1 }
$page = "arcane-table.html#room=$room&via=$([Uri]::EscapeDataString($via))"
$game = "http://localhost:$Port/$page"

function Test-Game {
  for ($i = 0; $i -lt 2; $i++) {
    try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 4 "http://localhost:$Port/info"; if ($r.StatusCode -eq 200) { return $true } } catch {}
  }
  $false
}

# Running: open the invite in it
if (Test-Game) {
  if ($DryRun) { Write-Output "OPEN $game" } else { Start-Process $game }
  exit 0
}

# Not answering: close any copy of the game on this port that is stuck, then start it
$stuck = @(Get-CimInstance Win32_Process -Filter "Name='powershell.exe' OR Name='pwsh.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -match 'server\.ps1' -and $_.CommandLine -notmatch 'open-invite' -and (& { if ($_.CommandLine -match '-Port\s+(\d+)') { [int]$Matches[1] } else { 8787 } }) -eq $Port })
foreach ($p in $stuck) {
  if ($DryRun) { Write-Output "CLOSE $($p.ProcessId)" } else { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }
}
$srv = Join-Path $Root 'server.ps1'
if ($DryRun) { Write-Output "START $page"; exit 0 }
if ($stuck.Count) { Start-Sleep -Milliseconds 800 }
$args1 = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$srv`"", '-Open', "`"$page`"")
if ($Port -ne 8787) { $args1 += @('-Port', [string]$Port) }
Start-Process (Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe') -ArgumentList $args1 -WorkingDirectory $Root
