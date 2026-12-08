# Arcane Table local server
#  - Serves the game pages (http://localhost:8787)
#  - Relays Scryfall API calls (/api/...) and caches card images on disk (/img?u=...)
#  - Looks up Oracle text and rulings on Gatherer (/gatherer?mvid=...)
#  - Hosts online rooms (/room/...) so friends can join from a link
#  - -Internet: also opens a public link through a Cloudflare quick tunnel (needs cloudflared.exe)
# No install needed: runs on the PowerShell that ships with Windows.
# It also runs on Linux with PowerShell 7 (pwsh), which is how the Docker image for cloud hosting
# starts it (see HOSTING.txt). There the port can be given with the PORT environment variable.

param([int]$Port = 8787, [string]$Open = '', [switch]$Internet)
if ($env:PORT -match '^\d+$' -and -not $PSBoundParameters.ContainsKey('Port')) { $Port = [int]$env:PORT }

$ErrorActionPreference = 'Stop'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
try { Add-Type -AssemblyName System.Net.Http } catch {}

$Root     = $PSScriptRoot
$CacheDir = Join-Path $Root 'cache'
$ImgCache = Join-Path $CacheDir 'img'
$ApiCache = Join-Path $CacheDir 'api'
$RoomDir  = Join-Path $CacheDir 'rooms'
New-Item -ItemType Directory -Force $ImgCache, $ApiCache, $RoomDir | Out-Null

$http = New-Object System.Net.Http.HttpClient
$http.Timeout = [TimeSpan]::FromSeconds(30)
$http.DefaultRequestHeaders.UserAgent.ParseAdd('ArcaneTable/0.3 (personal fan project)')
$http.DefaultRequestHeaders.Accept.ParseAdd('application/json;q=0.9,*/*;q=0.8')

$script:lastCall = [DateTime]::MinValue
function Wait-RateLimit {
  # Scryfall asks for 50-100 ms between requests
  $gap = ([DateTime]::UtcNow - $script:lastCall).TotalMilliseconds
  if ($gap -lt 100) { Start-Sleep -Milliseconds ([int](100 - $gap)) }
  $script:lastCall = [DateTime]::UtcNow
}

function Get-Hash([string]$s) {
  $sha = [Security.Cryptography.SHA1]::Create()
  ($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($s)) | ForEach-Object { $_.ToString('x2') }) -join ''
}

function Send-Bytes($res, [byte[]]$bytes, [string]$type, [int]$status = 200, [string]$cache = 'no-cache') {
  $res.StatusCode = $status
  $res.ContentType = $type
  $res.Headers['Cache-Control'] = $cache
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
}
function Send-Text($res, [string]$text, [string]$type = 'text/plain; charset=utf-8', [int]$status = 200) {
  Send-Bytes $res ([Text.Encoding]::UTF8.GetBytes($text)) $type $status
}
function Read-Body($req) { (New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)).ReadToEnd() }

$Mime = @{ '.html'='text/html; charset=utf-8'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml' }

# ---------------- /api/... -> https://api.scryfall.com/...
function Invoke-Api($req, $res) {
  $path = $req.Url.PathAndQuery.Substring(4)            # strip "/api"
  $url  = 'https://api.scryfall.com' + $path
  $isGet = $req.HttpMethod -eq 'GET'
  $body = $null
  if (-not $isGet) { $body = Read-Body $req }

  # Offline fallback cache for JSON (GET and collection POSTs)
  $key  = Get-Hash ($req.HttpMethod + ' ' + $path + ' ' + $body)
  $file = Join-Path $ApiCache "$key.json"

  try {
    Wait-RateLimit
    $send = {
      if ($isGet) { $http.GetAsync($url).Result }
      else { $http.PostAsync($url, (New-Object System.Net.Http.StringContent($body, [Text.Encoding]::UTF8, 'application/json'))).Result }
    }
    $r = & $send
    if ([int]$r.StatusCode -eq 429) { Start-Sleep -Milliseconds 1000; Wait-RateLimit; $r = & $send }
    $bytes = $r.Content.ReadAsByteArrayAsync().Result
    $type  = if ($r.Content.Headers.ContentType) { $r.Content.Headers.ContentType.ToString() } else { 'application/json' }

    # /cards/named?format=image redirects to an image; send it back as-is
    if ($type -like 'image/*') { Send-Bytes $res $bytes $type 200 'max-age=86400'; return }

    if ($r.IsSuccessStatusCode) { [IO.File]::WriteAllBytes($file, $bytes) }
    Send-Bytes $res $bytes $type ([int]$r.StatusCode)
  } catch {
    if (Test-Path $file) { Send-Bytes $res ([IO.File]::ReadAllBytes($file)) 'application/json' 200; return }
    Send-Text $res ('{"object":"error","status":502,"details":"Local server could not reach Scryfall and has no saved copy."}') 'application/json' 502
  }
}

# ---------------- /img?u=https://cards.scryfall.io/... -> disk cache
function Invoke-Img($req, $res) {
  $u = $req.QueryString['u']
  if (-not $u -or $u -notmatch '^https://(cards|svgs)\.scryfall\.io/') { Send-Text $res 'bad image url' -status 400; return }
  $ext  = if ($u -match '\.png(\?|$)') { '.png' } elseif ($u -match '\.svg(\?|$)') { '.svg' } else { '.jpg' }
  $file = Join-Path $ImgCache ((Get-Hash ($u -replace '\?.*$', '')) + $ext)
  if (-not (Test-Path $file)) {
    try {
      $r = $http.GetAsync($u).Result
      if (-not $r.IsSuccessStatusCode) { Send-Text $res 'image not found' -status ([int]$r.StatusCode); return }
      [IO.File]::WriteAllBytes($file, $r.Content.ReadAsByteArrayAsync().Result)
    } catch { Send-Text $res 'offline and image not cached' -status 504; return }
  }
  Send-Bytes $res ([IO.File]::ReadAllBytes($file)) $Mime[$ext] 200 'max-age=31536000, immutable'
}

# ---------------- /gatherer?mvid=123 -> Oracle text + rulings read from gatherer.wizards.com
# Gatherer has no public API; its card page embeds the card data, which is pulled out here
# and kept on disk so each card is only asked for once.
function Get-GathererValue([string]$t, [string]$key) {
  # Raw JSON of the first "key": value whose value is a string or an array
  $needle = '"' + $key + '":'
  $i = $t.IndexOf($needle)
  while ($i -ge 0) {
    $j = $i + $needle.Length
    if ($j -lt $t.Length) {
      $c = $t[$j]
      if ($c -eq '"') {
        $m = ([regex]'\G"(?:[^"\\]|\\.)*"').Match($t, $j)
        if ($m.Success) { return $m.Value }
      } elseif ($c -eq '[') {
        $depth = 0; $inStr = $false
        for ($k = $j; $k -lt $t.Length; $k++) {
          $ch = $t[$k]
          if ($inStr) { if ($ch -eq '\') { $k++ } elseif ($ch -eq '"') { $inStr = $false } }
          elseif ($ch -eq '"') { $inStr = $true }
          elseif ($ch -eq '[') { $depth++ }
          elseif ($ch -eq ']') { $depth--; if ($depth -eq 0) { return $t.Substring($j, $k - $j + 1) } }
        }
      }
    }
    $i = $t.IndexOf($needle, $j)
  }
  return $null
}
function Convert-GathererPage([string]$html, [string]$url) {
  $sb = New-Object Text.StringBuilder
  foreach ($m in ([regex]'self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)').Matches($html)) {
    try { [void]$sb.Append((ConvertFrom-Json ('["' + $m.Groups[1].Value + '"]'))[0]) } catch {}
  }
  $t = $sb.ToString()
  $name = Get-GathererValue $t 'oracleName'
  if (-not $name) { return $null }
  $or = { param($v, $d) if ($v) { $v } else { $d } }
  '{"source":"gatherer","url":' + (ConvertTo-Json $url) +
    ',"name":' + $name +
    ',"text":' + (& $or (Get-GathererValue $t 'oracleText') '""') +
    ',"type":' + (& $or (Get-GathererValue $t 'oracleTypeLine') '""') +
    ',"mana":' + (& $or (Get-GathererValue $t 'oracleManaText') '""') +
    ',"rulings":' + (& $or (Get-GathererValue $t 'rulings') '[]') + '}'
}
function Invoke-Gatherer($req, $res) {
  $id = $req.QueryString['mvid']
  if ($id -notmatch '^\d{1,9}$') { Send-Text $res '{"error":"bad multiverse id"}' 'application/json' 400; return }
  $file = Join-Path $ApiCache "gatherer-$id.json"
  if (Test-Path $file) { Send-Bytes $res ([IO.File]::ReadAllBytes($file)) 'application/json; charset=utf-8' 200; return }
  try {
    $url = "https://gatherer.wizards.com/Pages/Card/Details.aspx?multiverseid=$id"
    for ($hop = 0; $hop -lt 6; $hop++) {
      $msg = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Get, $url)
      [void]$msg.Headers.TryAddWithoutValidation('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ArcaneTable/0.4 (personal fan project)')
      [void]$msg.Headers.TryAddWithoutValidation('Accept', 'text/html')
      $r = $http.SendAsync($msg).Result
      # Gatherer answers old-style links with a 308 redirect, which Windows PowerShell does not follow by itself
      $code = [int]$r.StatusCode
      if ($code -ge 300 -and $code -lt 400 -and $r.Headers.Location) {
        $next = (New-Object Uri(([Uri]$url), $r.Headers.Location)).AbsoluteUri
        if ($next -notmatch '^https://gatherer\.wizards\.com/') { break }
        $url = $next
      } else { break }
    }
    if (-not $r.IsSuccessStatusCode) { Send-Text $res '{"error":"Gatherer did not have that card"}' 'application/json' 502; return }
    $html = [Text.Encoding]::UTF8.GetString($r.Content.ReadAsByteArrayAsync().Result)
    $json = Convert-GathererPage $html $r.RequestMessage.RequestUri.AbsoluteUri
    if (-not $json) { Send-Text $res '{"error":"Could not read the Gatherer page"}' 'application/json' 502; return }
    $bytes = [Text.Encoding]::UTF8.GetBytes($json)
    [IO.File]::WriteAllBytes($file, $bytes)
    Send-Bytes $res $bytes 'application/json; charset=utf-8' 200
  } catch { Send-Text $res '{"error":"Could not reach Gatherer"}' 'application/json' 502 }
}

# ---------------- Rooms
# Each room is one shared JSON document with a version number. Clients poll for newer
# versions and push changes; a push based on an old version is refused (409) so two
# players can't overwrite each other's moves.
$Rooms = @{}
Get-ChildItem $RoomDir -Filter '*.json' -ErrorAction SilentlyContinue |
  Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-7) } |
  ForEach-Object { try { $j = [IO.File]::ReadAllText($_.FullName); $nl = $j.IndexOf("`n"); $Rooms[$_.BaseName] = @{ v = [int]$j.Substring(0, $nl); data = $j.Substring($nl + 1) } } catch {} }

function New-RoomId {
  $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  do { $id = -join (1..6 | ForEach-Object { $chars[(Get-Random -Maximum $chars.Length)] }) } while ($Rooms.ContainsKey($id))
  $id
}

function Invoke-Room($req, $res) {
  $parts = $req.Url.AbsolutePath.Trim('/').Split('/')
  if ($parts.Length -eq 2 -and $parts[1] -eq 'new' -and $req.HttpMethod -eq 'POST') {
    $id = New-RoomId; $Rooms[$id] = @{ v = 0; data = 'null' }
    Send-Text $res ('{"id":"' + $id + '"}') 'application/json'; return
  }
  if ($parts.Length -ne 2 -or $parts[1] -notmatch '^[A-Z0-9]{4,8}$') { Send-Text $res '{"error":"bad room"}' 'application/json' 400; return }
  $id = $parts[1]; $room = $Rooms[$id]
  if (-not $room) { Send-Text $res '{"error":"no such room"}' 'application/json' 404; return }

  if ($req.HttpMethod -eq 'GET') {
    $since = 0; [void][int]::TryParse($req.QueryString['v'], [ref]$since)
    if ($room.v -gt $since) { Send-Text $res ('{"v":' + $room.v + ',"data":' + $room.data + '}') 'application/json' }
    else { Send-Text $res ('{"v":' + $room.v + '}') 'application/json' }
    return
  }
  if ($req.HttpMethod -eq 'POST') {
    if ($req.ContentLength64 -gt 8MB) { Send-Text $res '{"error":"too big"}' 'application/json' 413; return }
    $base = -1; [void][int]::TryParse($req.QueryString['base'], [ref]$base)
    $body = Read-Body $req
    if ($base -ne $room.v) { Send-Text $res ('{"v":' + $room.v + ',"data":' + $room.data + '}') 'application/json' 409; return }
    if (-not $body.Trim().StartsWith('{')) { Send-Text $res '{"error":"bad data"}' 'application/json' 400; return }
    $room.v++; $room.data = $body
    try { [IO.File]::WriteAllText((Join-Path $RoomDir "$id.json"), "$($room.v)`n$body") } catch {}
    Send-Text $res ('{"v":' + $room.v + '}') 'application/json'; return
  }
  Send-Text $res 'method not allowed' -status 405
}

# ---------------- /info: links friends can use
function Get-LanIps {
  try {
    Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop |
      Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' -and $_.InterfaceAlias -notmatch 'vEthernet|Loopback|WSL|VirtualBox|VMware' } |
      Select-Object -ExpandProperty IPAddress
  } catch { @() }
}
# Is this request from the host computer itself? (Requests that come in through the internet link
# also arrive from this machine, so the headers Cloudflare adds are checked too.)
function Test-HostRequest($req) {
  $req.IsLocal -and -not $req.Headers['Cf-Connecting-Ip'] -and -not $req.Headers['X-Forwarded-For'] -and -not $req.Headers['Cf-Ray']
}
function Invoke-Info($req, $res) {
  $lan = if ($script:LanOk) { @(Get-LanIps | ForEach-Object { "http://$($_):$Port" }) } else { @() }
  $q = { param($s) '"' + ($s -replace '\\', '\\' -replace '"', '\"') + '"' }
  if ($script:PublicUrl -and $script:tunnel -and $script:tunnel.HasExited) { $script:PublicUrl = $null }      # the tunnel stopped
  $json = '{"lan":[' + (($lan | ForEach-Object { & $q $_ }) -join ',') + '],"lanOk":' + ([bool]$script:LanOk).ToString().ToLower() +
          ',"public":' + $(if ($script:PublicUrl) { & $q $script:PublicUrl } else { 'null' }) + ',"internetAsked":' + ([bool]$Internet).ToString().ToLower() +
          ',"isHost":' + ([bool](Test-HostRequest $req)).ToString().ToLower() + ',"hasTunnelProgram":' + ([bool](Get-Cloudflared)).ToString().ToLower() + '}'
  Send-Text $res $json 'application/json'
}

# ---------------- Internet link: a Cloudflare "quick tunnel" (free, no account)
# It gives this computer a random https://....trycloudflare.com address that forwards to the game.
# Anyone who has that address can reach the game pages and rooms while this window is open.
$script:PublicUrl = $null
$script:tunnel = $null
function Get-Cloudflared {
  @((Join-Path $Root 'cloudflared.exe'), (Get-Command cloudflared -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source)) |
    Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
}
# Downloads Cloudflare's tunnel program from its official release page, and keeps it only if
# Windows confirms the file is signed by Cloudflare.
function Get-CloudflaredDownload {
  $dest = Join-Path $Root 'cloudflared.exe'; $tmp = Join-Path $CacheDir 'cloudflared.download.exe'
  $dl = New-Object System.Net.Http.HttpClient
  $dl.Timeout = [TimeSpan]::FromMinutes(10)
  try {
    $bytes = $dl.GetByteArrayAsync('https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe').Result
    if ($bytes.Length -lt 5MB) { throw 'the download was incomplete' }
    [IO.File]::WriteAllBytes($tmp, $bytes)
    $sig = Get-AuthenticodeSignature $tmp
    if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notmatch 'Cloudflare') { Remove-Item $tmp -Force -ErrorAction SilentlyContinue; throw 'the downloaded file is not signed by Cloudflare, so it was thrown away' }
    Move-Item $tmp $dest -Force
  } finally { $dl.Dispose() }
}
function Start-Tunnel {
  if ($script:PublicUrl -and $script:tunnel -and -not $script:tunnel.HasExited) { return $script:PublicUrl }
  $script:PublicUrl = $null
  if ($script:tunnel -and -not $script:tunnel.HasExited) { Stop-Process -Id $script:tunnel.Id -Force -ErrorAction SilentlyContinue }
  $cf = Get-Cloudflared
  if (-not $cf) { return $null }
  $log = Join-Path $CacheDir 'tunnel.log'; Remove-Item $log -ErrorAction SilentlyContinue
  $script:tunnel = Start-Process $cf -ArgumentList @('tunnel', '--no-autoupdate', '--url', "http://localhost:$Port", '--http-host-header', "localhost:$Port") -RedirectStandardError $log -WindowStyle Hidden -PassThru
  for ($i = 0; $i -lt 50 -and -not $script:PublicUrl; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-Path $log) { $m = [regex]::Match((Get-Content $log -Raw -ErrorAction SilentlyContinue) + '', 'https://[a-z0-9-]+\.trycloudflare\.com'); if ($m.Success) { $script:PublicUrl = $m.Value } }
  }
  $script:PublicUrl
}
# POST /tunnel/start : the "Get an invite link" button. Only the host computer may ask for it.
function Invoke-Tunnel($req, $res) {
  if ($req.HttpMethod -ne 'POST' -or -not (Test-HostRequest $req)) { Send-Text $res '{"error":"Only the host computer can open the internet link."}' 'application/json' 403; return }
  try {
    if (-not (Get-Cloudflared)) { Write-Host "  Downloading Cloudflare's tunnel program (one time)..."; Get-CloudflaredDownload }
    $u = Start-Tunnel
    if ($u) { Write-Host "  Internet    : $u/arcane-table.html" -ForegroundColor Green; Send-Text $res ('{"public":"' + $u + '"}') 'application/json' }
    else { Send-Text $res '{"error":"The internet link did not start. Check your connection and try again."}' 'application/json' 502 }
  } catch {
    $msg = if ($_.Exception.InnerException) { $_.Exception.InnerException.Message } else { $_.Exception.Message }
    Send-Text $res ('{"error":' + (ConvertTo-Json ("Could not set up the internet link: " + $msg)) + '}') 'application/json' 502
  }
}

# ---------------- static pages (only .html files in this folder)
function Invoke-Static($req, $res) {
  $rel = [Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart('/')
  if (-not $rel) { $rel = 'arcane-table.html' }
  if ($rel -match '^battlefields/[\w-]+\.jpg$') {            # table backgrounds
    $pic = Join-Path (Join-Path $Root 'battlefields') ($rel -replace '^battlefields/', '')
    if (Test-Path $pic -PathType Leaf) { Send-Bytes $res ([IO.File]::ReadAllBytes($pic)) $Mime['.jpg'] 200 'max-age=86400' }
    else { Send-Text $res 'Not found' -status 404 }
    return
  }
  if ($rel -notmatch '^[\w .-]+\.html$') { Send-Text $res 'Not found' -status 404; return }
  $full = Join-Path $Root $rel
  if (-not (Test-Path $full -PathType Leaf)) { Send-Text $res 'Not found' -status 404; return }
  Send-Bytes $res ([IO.File]::ReadAllBytes($full)) $Mime['.html']
}

# ---------------- start listening
# Listening on all addresses lets friends on your Wi-Fi connect. Windows only allows that after
# "Allow friends on my Wi-Fi.bat" has been run once (or when running as administrator).
$script:LanOk = $false
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://+:$Port/")
try { $listener.Start(); $script:LanOk = $true }
catch {
  $listener = New-Object System.Net.HttpListener
  $listener.Prefixes.Add("http://localhost:$Port/")
  $listener.Start()
}

# Optional: open the internet link straight away (it can also be opened later from the room screen)
if ($Internet -and (Get-Cloudflared)) { Write-Host "  Opening internet link..."; [void](Start-Tunnel) }

Write-Host ""
Write-Host "  Arcane Table is running." -ForegroundColor Yellow
Write-Host "  Game        : http://localhost:$Port/arcane-table.html"
Write-Host "  Card search : http://localhost:$Port/card-finder.html"
if ($IsLinux -or $IsMacOS) { Write-Host "  Listening on port $Port for everyone who can reach this machine." }
elseif ($script:LanOk) { Get-LanIps | ForEach-Object { Write-Host "  Same Wi-Fi  : http://$($_):$Port/arcane-table.html" } }
else { Write-Host "  Same Wi-Fi  : off (run 'Allow friends on my Wi-Fi.bat' once to turn it on)" -ForegroundColor DarkGray }
if ($Internet) {
  if ($script:PublicUrl) { Write-Host "  Internet    : $($script:PublicUrl)/arcane-table.html" -ForegroundColor Green }
  else { Write-Host "  Internet    : not open yet. Create a room and press 'Get an invite link'." -ForegroundColor DarkGray }
}
Write-Host "  Close this window to stop."
Write-Host ""
if ($Open) { Start-Process "http://localhost:$Port/$Open" }

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request; $res = $ctx.Response
    try {
      $p = $req.Url.AbsolutePath
      if ($p.StartsWith('/api/'))      { Invoke-Api $req $res }
      elseif ($p -eq '/img')           { Invoke-Img $req $res }
      elseif ($p -eq '/gatherer')      { Invoke-Gatherer $req $res }
      elseif ($p.StartsWith('/room/')) { Invoke-Room $req $res }
      elseif ($p -eq '/info')          { Invoke-Info $req $res }
      elseif ($p -eq '/tunnel/start')  { Invoke-Tunnel $req $res }
      else                             { Invoke-Static $req $res }
    } catch {
      try { Send-Text $res ("Server error: " + $_.Exception.Message) -status 500 } catch {}
    } finally {
      try { $res.OutputStream.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
  if ($script:tunnel -and -not $script:tunnel.HasExited) { Stop-Process -Id $script:tunnel.Id -Force -ErrorAction SilentlyContinue }
}
