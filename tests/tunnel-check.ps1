# The internet link: a leftover tunnel program must never make a working new link look dead, and is stopped before a new tunnel starts.
# Reads the two functions out of server.ps1 and runs them against fake state: no tunnel is opened and nothing real is stopped.
#   powershell -NoProfile -File tunnel-check.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$ast = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $root 'server.ps1'), [ref]$null, [ref]$null)
$src = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $true)
foreach ($name in 'Test-TunnelDead', 'Stop-StaleTunnels', 'Start-Tunnel') {
  $f = $src | Where-Object { $_.Name -eq $name } | Select-Object -First 1
  if (-not $f) { Write-Output "FAIL server.ps1 has no function $name"; continue }
  if ($name -ne 'Start-Tunnel') { Invoke-Expression $f.Extent.Text } else { $startText = $f.Extent.Text }
}
$pass = 0; $fail = 0
function Check($name, $cond, $extra = '') { if ($cond) { $script:pass++; Write-Output "PASS $name" } else { $script:fail++; Write-Output "FAIL $name :: $extra" } }

$CacheDir = Join-Path ([IO.Path]::GetTempPath()) ('at-tunnel-check-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $CacheDir | Out-Null
$Port = 8787
$stopped = New-Object System.Collections.ArrayList
function Stop-Process { param([int]$Id, [switch]$Force) [void]$stopped.Add($Id) }      # nothing real is ever stopped here
function Write-Host { param($Object, $ForegroundColor) }
$script:tunnel = [pscustomobject]@{ Id = 4242; HasExited = $false }
$reset = { $script:PublicUrl = 'https://x-y-z.trycloudflare.com'; $script:PublicReady = $true; $script:LinkDied = $false; $script:DeadAt = [DateTime]::MinValue; $stopped.Clear() }

# --- the leftover program from an earlier run writes "Tunnel not found" into the OLD file; the new tunnel has its own file
$old = Join-Path $CacheDir 'tunnel.log'; $own = Join-Path $CacheDir 'tunnel-20261220232000000.log'
Set-Content $old "2026-12-20T23:20:21Z ERR Register tunnel error from server side error=`"Unauthorized: Tunnel not found`" connIndex=0`n2026-12-20T23:20:30Z ERR Register tunnel error from server side error=`"Unauthorized: Tunnel not found`" connIndex=0"
Set-Content $own "2026-12-20T23:20:00Z INF Requesting new quick Tunnel on trycloudflare.com...`n2026-12-20T23:20:06Z INF Registered tunnel connection connIndex=0 protocol=quic"
$script:TunnelLog = $own; & $reset
Test-TunnelDead
Check 'a leftover program writing "Tunnel not found" elsewhere does not kill the working link' (-not $script:LinkDied -and $script:PublicUrl -and $stopped.Count -eq 0) "dead=$($script:LinkDied) stopped=$($stopped -join ',')"

# --- the tunnel's own log really does say the link is gone
Add-Content $own "2026-12-20T23:20:40Z ERR Register tunnel error from server side error=`"Unauthorized: Tunnel not found`" connIndex=0"
& $reset
Test-TunnelDead
Check 'its own log saying "Tunnel not found" after the last registration: the link is dead and the program is stopped' ($script:LinkDied -and -not $script:PublicUrl -and $stopped -contains 4242) "dead=$($script:LinkDied) url=$($script:PublicUrl) stopped=$($stopped -join ',')"

# --- registered again after an error: alive
Add-Content $own "2026-12-20T23:21:00Z INF Registered tunnel connection connIndex=0 protocol=quic"
& $reset
Test-TunnelDead
Check 'a registration after the error means the link is up again' (-not $script:LinkDied -and $script:PublicUrl) "dead=$($script:LinkDied)"

# --- no log known yet: nothing happens (and nothing is read from the old file)
$script:TunnelLog = $null; & $reset
Test-TunnelDead
Check 'with no log of its own yet nothing is decided' (-not $script:LinkDied -and $script:PublicUrl)

# --- leftover tunnel programs: only the ones for this port, never the current one
function Get-CimInstance { param($ClassName, $Filter, $ErrorAction)
  @([pscustomobject]@{ ProcessId = 4242; CommandLine = '"C:\game\cloudflared.exe" tunnel --no-autoupdate --url http://localhost:8787 --http-host-header localhost:8787' },
    [pscustomobject]@{ ProcessId = 28588; CommandLine = '"C:\game\cloudflared.exe" tunnel --no-autoupdate --url http://localhost:8787 --http-host-header localhost:8787' },
    [pscustomobject]@{ ProcessId = 777; CommandLine = '"C:\other\cloudflared.exe" tunnel --url http://localhost:9000 --http-host-header localhost:9000' },
    [pscustomobject]@{ ProcessId = 778; CommandLine = '"C:\other\cloudflared.exe" tunnel --url http://localhost:87870' },
    [pscustomobject]@{ ProcessId = 779; CommandLine = $null }) }
& $reset
Stop-StaleTunnels
Check 'the leftover tunnel program for this port is stopped' ($stopped -contains 28588) ($stopped -join ',')
Check '…the current tunnel is not' (-not ($stopped -contains 4242))
Check '…and a tunnel for another port is left alone (also one whose port only starts the same, and one with no command line)' (-not ($stopped -contains 777) -and -not ($stopped -contains 778) -and -not ($stopped -contains 779) -and $stopped.Count -eq 1) ($stopped -join ',')
$script:tunnel = $null; & $reset
Stop-StaleTunnels
Check 'with no tunnel of its own yet, every leftover one for this port goes' ($stopped -contains 4242 -and $stopped -contains 28588 -and $stopped.Count -eq 2) ($stopped -join ',')

# --- Start-Tunnel uses a log of its own and clears the leftovers first
Check 'Start-Tunnel stops leftover programs before it starts a new one' ($startText -match 'Stop-StaleTunnels')
Check 'Start-Tunnel gives each tunnel a log file of its own' ($startText -match "tunnel-' \+" -and $startText -match '\$script:TunnelLog = \$log' -and $startText -notmatch "'tunnel\.log'")

Remove-Item -Recurse -Force $CacheDir
Write-Output "passed: $pass"
if ($fail) { exit 1 }
