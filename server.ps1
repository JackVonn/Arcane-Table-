# Arcane Table local server
#  - Serves the game pages (http://localhost:8787)
#  - Relays Scryfall API calls (/api/...) and caches card images on disk (/img?u=...)
#  - Looks up Oracle text and rulings on Gatherer (/gatherer?mvid=...)
#  - Hosts online rooms (/room/...) so friends can join from a link
#  - -Internet: also opens a public link through a Cloudflare quick tunnel (needs cloudflared.exe)
# No install needed: runs on the PowerShell that ships with Windows.
# It also runs on Linux with PowerShell 7 (pwsh), which is how the Docker image for cloud hosting
# starts it (see HOSTING.txt). There the port can be given with the PORT environment variable.

#  - Card lookups, pictures and Gatherer pages are fetched on a few worker threads, so one slow
#    download cannot hold up everybody else's game (see "Workers" near the bottom).
# -DefsOnly is used internally: it loads the definitions without starting the server, which is how
# each worker thread gets them.

param([int]$Port = 8787, [string]$Open = '', [switch]$Internet, [switch]$DefsOnly, [int]$Workers = 6)
if ($env:PORT -match '^\d+$' -and -not $PSBoundParameters.ContainsKey('Port')) { $Port = [int]$env:PORT }
if ($env:WORKERS -match '^\d+$' -and -not $PSBoundParameters.ContainsKey('Workers')) { $Workers = [int]$env:WORKERS }

$ErrorActionPreference = 'Stop'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
try { Add-Type -AssemblyName System.Net.Http } catch {}

$Root     = $PSScriptRoot
# Saved cards, pictures and rooms. CACHE_DIR can put them somewhere else: in the cloud that means a
# disk that outlives the container, so a new deployment does not throw away a game in progress.
$CacheDir = if ($env:CACHE_DIR) { $env:CACHE_DIR } else { Join-Path $Root 'cache' }
$ImgCache = Join-Path $CacheDir 'img'
$ApiCache = Join-Path $CacheDir 'api'
$RoomDir  = Join-Path $CacheDir 'rooms'
New-Item -ItemType Directory -Force $ImgCache, $ApiCache, $RoomDir | Out-Null

# How long a saved Scryfall answer is used before asking again. A day is plenty: card text and
# pictures almost never change, and new sets are not needed mid-game. CARD_TTL (seconds) can change
# it; 0 means always ask Scryfall, as the server used to.
$ApiTtl = 86400
if ($env:CARD_TTL -match '^\d+$') { $ApiTtl = [int]$env:CARD_TTL }

$http = New-Object System.Net.Http.HttpClient
$http.Timeout = [TimeSpan]::FromSeconds(30)
$http.DefaultRequestHeaders.UserAgent.ParseAdd('ArcaneTable/0.3 (personal fan project)')
$http.DefaultRequestHeaders.Accept.ParseAdd('application/json;q=0.9,*/*;q=0.8')

# Scryfall asks for 50-100 ms between requests. Several worker threads ask for cards at once, so the
# time of the last call is kept where every thread can see it (one place for the whole process) and
# only one thread at a time may look at it. That keeps the whole server inside Scryfall's limit,
# however many workers there are. Card pictures come from a plain file server (cards.scryfall.io),
# which has no such limit, so Invoke-Img does not come through here and stays fully parallel.
$script:RateMutex = New-Object System.Threading.Mutex($false, 'Local\ArcaneTableScryfallRate')
function Wait-RateLimit {
  $held = $false
  try { $held = $script:RateMutex.WaitOne(5000) } catch { $held = $false }
  try {
    $last = [AppDomain]::CurrentDomain.GetData('at-rate-last')
    if ($last -is [DateTime]) {
      $gap = ([DateTime]::UtcNow - $last).TotalMilliseconds
      if ($gap -lt 100) { Start-Sleep -Milliseconds ([int](100 - $gap)) }
    }
    [AppDomain]::CurrentDomain.SetData('at-rate-last', [DateTime]::UtcNow)
  } finally { if ($held) { try { $script:RateMutex.ReleaseMutex() } catch {} } }
}

function Get-Hash([string]$s) {
  $sha = [Security.Cryptography.SHA1]::Create()
  ($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($s)) | ForEach-Object { $_.ToString('x2') }) -join ''
}

# Writes a cache file so that two workers fetching the same card at the same moment cannot leave a
# half-written one behind: each writes its own temporary file and then puts it in place. If that
# fails (the other worker got there first) the cache is simply not updated, which costs nothing.
function Save-CacheFile([string]$file, [byte[]]$bytes) {
  $tmp = "$file.$PID." + [guid]::NewGuid().ToString('N').Substring(0, 8) + '.tmp'
  try {
    [IO.File]::WriteAllBytes($tmp, $bytes)
    if (Test-Path $file) { try { [IO.File]::Delete($file) } catch {} }
    [IO.File]::Move($tmp, $file)
  } catch { try { if (Test-Path $tmp) { [IO.File]::Delete($tmp) } } catch {} }
}
# Reads a cache file, or returns $null if it is missing or being replaced at this moment
function Read-CacheFile([string]$file) {
  try { if (Test-Path $file) { return [IO.File]::ReadAllBytes($file) } } catch {}
  return $null
}
# How many seconds ago a cache file was written, or $null if it isn't there
function Get-CacheAge([string]$file) {
  try { if (Test-Path $file) { return ([DateTime]::UtcNow - [IO.File]::GetLastWriteTimeUtc($file)).TotalSeconds } } catch {}
  return $null
}
# Scryfall answers 429 when it has had enough, and warns that carrying on earns a network block.
# When that happens every worker stops asking until the time it named has passed. The waiting time
# is kept in one place for the whole process, so one worker's 429 quiets all of them.
function Get-CoolOff {
  $u = [AppDomain]::CurrentDomain.GetData('at-api-cooloff')
  if ($u -is [DateTime] -and [DateTime]::UtcNow -lt $u) { return $u }
  return $null
}
function Set-CoolOff([int]$seconds) {
  if ($seconds -lt 1) { $seconds = 60 }
  if ($seconds -gt 600) { $seconds = 600 }
  [AppDomain]::CurrentDomain.SetData('at-api-cooloff', [DateTime]::UtcNow.AddSeconds($seconds))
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

  # Saved answers for JSON (GET and collection POSTs): both a copy to fall back on when Scryfall
  # cannot be reached, and the answer itself while it is still fresh.
  $key  = Get-Hash ($req.HttpMethod + ' ' + $path + ' ' + $body)
  $file = Join-Path $ApiCache "$key.json"

  # A card's text and pictures hardly ever change, so a saved answer from today is used as it stands.
  # That keeps a table of players from asking Scryfall the same things over and over, which is how a
  # shared server gets itself rate-limited. Add &fresh=1 to a request to insist on asking Scryfall.
  $age = Get-CacheAge $file
  if ($age -ne $null -and $age -lt $ApiTtl -and $req.QueryString['fresh'] -ne '1') {
    $saved = Read-CacheFile $file
    if ($saved) { Send-Bytes $res $saved 'application/json' 200; return }
  }

  # Scryfall has asked us to wait: answer from the saved copy, and do not add to the pile
  $cool = Get-CoolOff
  if ($cool) {
    $saved = Read-CacheFile $file
    if ($saved) { Send-Bytes $res $saved 'application/json' 200; return }
    $wait = [int]([Math]::Ceiling(($cool - [DateTime]::UtcNow).TotalSeconds))
    Send-Text $res ('{"object":"error","status":503,"details":"Scryfall has asked this server to wait about ' + $wait + ' more seconds before asking again. Cards already looked up still work."}') 'application/json' 503
    return
  }

  try {
    Wait-RateLimit
    $send = {
      if ($isGet) { $http.GetAsync($url).Result }
      else { $http.PostAsync($url, (New-Object System.Net.Http.StringContent($body, [Text.Encoding]::UTF8, 'application/json'))).Result }
    }
    $r = & $send
    if ([int]$r.StatusCode -eq 429) {
      # Honour the wait Scryfall names, and quieten every worker for that long
      $after = 0
      try { if ($r.Headers.RetryAfter -and $r.Headers.RetryAfter.Delta) { $after = [int]$r.Headers.RetryAfter.Delta.TotalSeconds } } catch {}
      Set-CoolOff $after
      $saved = Read-CacheFile $file
      if ($saved) { Send-Bytes $res $saved 'application/json' 200; return }
      Send-Text $res ('{"object":"error","status":503,"details":"Scryfall has asked this server to wait before asking for more cards. Try again in a minute."}') 'application/json' 503
      return
    }
    $bytes = $r.Content.ReadAsByteArrayAsync().Result
    $type  = if ($r.Content.Headers.ContentType) { $r.Content.Headers.ContentType.ToString() } else { 'application/json' }

    # /cards/named?format=image redirects to an image; send it back as-is
    if ($type -like 'image/*') { Send-Bytes $res $bytes $type 200 'max-age=86400'; return }

    if ($r.IsSuccessStatusCode) { Save-CacheFile $file $bytes }
    Send-Bytes $res $bytes $type ([int]$r.StatusCode)
  } catch {
    $saved = Read-CacheFile $file; if ($saved) { Send-Bytes $res $saved 'application/json' 200; return }
    Send-Text $res ('{"object":"error","status":502,"details":"Local server could not reach Scryfall and has no saved copy."}') 'application/json' 502
  }
}

# ---------------- /img?u=https://cards.scryfall.io/... -> disk cache
function Invoke-Img($req, $res) {
  $u = $req.QueryString['u']
  if (-not $u -or $u -notmatch '^https://(cards|svgs)\.scryfall\.io/') { Send-Text $res 'bad image url' -status 400; return }
  $ext  = if ($u -match '\.png(\?|$)') { '.png' } elseif ($u -match '\.svg(\?|$)') { '.svg' } else { '.jpg' }
  $file = Join-Path $ImgCache ((Get-Hash ($u -replace '\?.*$', '')) + $ext)
  $pic = Read-CacheFile $file
  if (-not $pic) {
    try {
      $r = $http.GetAsync($u).Result
      if (-not $r.IsSuccessStatusCode) { Send-Text $res 'image not found' -status ([int]$r.StatusCode); return }
      $pic = $r.Content.ReadAsByteArrayAsync().Result
      Save-CacheFile $file $pic
    } catch { Send-Text $res 'offline and image not cached' -status 504; return }
  }
  Send-Bytes $res $pic $Mime[$ext] 200 'max-age=31536000, immutable'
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
  $saved = Read-CacheFile $file
  if ($saved) { Send-Bytes $res $saved 'application/json; charset=utf-8' 200; return }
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
    Save-CacheFile $file $bytes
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

# A player who opens an invite in their own Arcane Table plays from their own computer's page (http://localhost...),
# which reaches this server's rooms across sites. Browsers allow that only when the server says so: it is allowed for
# pages served from a computer itself or from a home network, the places an Arcane Table game runs.
function Set-RoomCors($req, $res) {
  $o = $req.Headers['Origin']
  if ($o -and $o -match '^http://(localhost|127\.0\.0\.1|\[::1\]|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(:\d{1,5})?$') {
    $res.AddHeader('Access-Control-Allow-Origin', $o); $res.AddHeader('Vary', 'Origin')
    $res.AddHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); $res.AddHeader('Access-Control-Allow-Headers', 'Content-Type')
    $res.AddHeader('Access-Control-Allow-Private-Network', 'true'); $res.AddHeader('Access-Control-Max-Age', '600')
  }
}
# Errors and odd moments from the players' games (and notes from "Report a problem"), one JSON line each in
# cache/watch.log, so they can be looked at while a game goes on. Short reports only, and only so many a minute:
# the internet link can be open.
$WatchLog = Join-Path $CacheDir 'watch.log'
$script:RepMin = -1; $script:RepCount = 0
function Invoke-Report($req, $res) {
  Set-RoomCors $req $res
  if ($req.HttpMethod -eq 'OPTIONS') { $res.StatusCode = 204; return }
  if ($req.HttpMethod -ne 'POST') { Send-Text $res 'method not allowed' -status 405; return }
  if ($req.ContentLength64 -lt 0 -or $req.ContentLength64 -gt 16KB) { Send-Text $res '{"error":"too big"}' 'application/json' 413; return }
  $min = [int][Math]::Floor(([DateTime]::UtcNow - [DateTime]'2020-01-01').TotalMinutes)
  if ($min -ne $script:RepMin) { $script:RepMin = $min; $script:RepCount = 0 }
  $script:RepCount++
  if ($script:RepCount -gt 120) { Send-Text $res '{"error":"slow down"}' 'application/json' 429; return }
  $body = Read-Body $req
  if ($body.Length -gt 16384 -or -not $body.Trim().StartsWith('{')) { Send-Text $res '{"error":"bad data"}' 'application/json' 400; return }
  try { $null = $body | ConvertFrom-Json -ErrorAction Stop } catch { Send-Text $res '{"error":"bad data"}' 'application/json' 400; return }
  $line = '{"at":"' + [DateTime]::Now.ToString('s') + '","r":' + ($body -replace '[\r\n]+', ' ') + '}'
  try {
    if ((Test-Path $WatchLog) -and (Get-Item $WatchLog).Length -gt 4MB) { Move-Item $WatchLog (Join-Path $CacheDir 'watch.old.log') -Force }
    [IO.File]::AppendAllText($WatchLog, $line + "`n", (New-Object Text.UTF8Encoding($false)))
  } catch {}
  Send-Text $res '{"ok":true}' 'application/json'
}
function Invoke-Room($req, $res) {
  Set-RoomCors $req $res
  if ($req.HttpMethod -eq 'OPTIONS') { $res.StatusCode = 204; return }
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
# Which version of the game this computer has: players on different versions are warned in the room.
# Line endings are left out, so the same game checked out on two computers gives the same answer.
$script:Build = ''; $script:BuildAt = 0
function Get-Build {
  try {
    $f = Join-Path $Root 'arcane-table.html'; $t = (Get-Item $f).LastWriteTimeUtc.Ticks
    if ($script:BuildAt -ne $t) {
      $txt = [IO.File]::ReadAllText($f) -replace "`r", ''
      $bytes = [Text.Encoding]::UTF8.GetBytes($txt)
      $sha = [Security.Cryptography.SHA256]::Create()
      $script:Build = ([BitConverter]::ToString($sha.ComputeHash($bytes)) -replace '-', '').Substring(0, 12).ToLower(); $script:BuildAt = $t
    }
    $script:Build
  } catch { '' }
}
# A new Cloudflare link can take minutes before its address is found anywhere: until then nobody can open it. It counts
# as working once public DNS servers know it (asked at most every 4 seconds; once it is found it stays working).
$script:PublicReady = $false; $script:ReadyAt = [DateTime]::MinValue
function Test-PublicReady {
  if (-not $script:PublicUrl) { return $false }
  if ($script:PublicReady) { return $true }
  if (([DateTime]::UtcNow - $script:ReadyAt).TotalSeconds -lt 4) { return $false }
  $script:ReadyAt = [DateTime]::UtcNow
  $h = ([Uri]$script:PublicUrl).Host
  if (Get-Command Resolve-DnsName -ErrorAction SilentlyContinue) {
    foreach ($srv in '1.1.1.1', '8.8.8.8') {
      try { if (@(Resolve-DnsName -Name $h -Server $srv -Type A -DnsOnly -QuickTimeout -ErrorAction Stop | Where-Object { $_.IPAddress }).Count) { $script:PublicReady = $true; break } } catch {}
    }
  } else { try { if (@([Net.Dns]::GetHostAddresses($h)).Count) { $script:PublicReady = $true } } catch {} }
  $script:PublicReady
}
# Cloudflare throws a quick link away when the tunnel has been cut off for a while (the computer slept, the network
# dropped): from then on the tunnel program only hears "Tunnel not found" and the link is gone for good. Seen in its log,
# the link is dropped here too, so the room says so and offers a new one instead of showing a dead link.
$script:LinkDied = $false; $script:DeadAt = [DateTime]::MinValue
# Only the log of the tunnel started by THIS run is read: a leftover tunnel program from an earlier run keeps writing "Tunnel not found" into
# the file it was given, and that must never make a working new link look dead.
function Test-TunnelDead {
  if (-not $script:PublicUrl -or -not $script:tunnel -or -not $script:TunnelLog) { return }
  if (([DateTime]::UtcNow - $script:DeadAt).TotalSeconds -lt 4) { return }
  $script:DeadAt = [DateTime]::UtcNow
  $t = ''; try { $t = ((Get-Content $script:TunnelLog -Tail 60 -ErrorAction Stop) -join "`n") -replace "`0", '' } catch { return }
  if ($t.LastIndexOf('Tunnel not found') -gt $t.LastIndexOf('Registered tunnel connection')) {
    try { if (-not $script:tunnel.HasExited) { Stop-Process -Id $script:tunnel.Id -Force -ErrorAction SilentlyContinue } } catch {}
    $script:PublicUrl = $null; $script:PublicReady = $false; $script:LinkDied = $true
    Write-Host "  Internet    : Cloudflare dropped the link. Press 'Open to online players' in the room for a new one." -ForegroundColor Yellow
  }
}
function Invoke-Info($req, $res) {
  $lan = if ($script:LanOk) { @(Get-LanIps | ForEach-Object { "http://$($_):$Port" }) } else { @() }
  $q = { param($s) '"' + ($s -replace '\\', '\\' -replace '"', '\"') + '"' }
  if ($script:PublicUrl -and $script:tunnel -and $script:tunnel.HasExited) { $script:PublicUrl = $null; $script:PublicReady = $false; $script:LinkDied = $true }      # the tunnel stopped
  Test-TunnelDead
  $json = '{"lan":[' + (($lan | ForEach-Object { & $q $_ }) -join ',') + '],"lanOk":' + ([bool]$script:LanOk).ToString().ToLower() +
          ',"public":' + $(if ($script:PublicUrl) { & $q $script:PublicUrl } else { 'null' }) + ',"publicReady":' + ([bool](Test-PublicReady)).ToString().ToLower() + ',"linkDied":' + ([bool]$script:LinkDied).ToString().ToLower() + ',"internetAsked":' + ([bool]$Internet).ToString().ToLower() +
          ',"isHost":' + ([bool](Test-HostRequest $req)).ToString().ToLower() + ',"hasTunnelProgram":' + ([bool](Get-Cloudflared)).ToString().ToLower() +
          ',"build":"' + (Get-Build) + '","workers":' + [string]$script:WorkerCount + ',"cardTtl":' + [string]$ApiTtl +
          ',"waiting":' + $(if (Get-CoolOff) { 'true' } else { 'false' }) + '}'
  Send-Text $res $json 'application/json'
}

# ---------------- Internet link: a Cloudflare "quick tunnel" (free, no account)
# It gives this computer a random https://....trycloudflare.com address that forwards to the game.
# Anyone who has that address can reach the game pages and rooms while this window is open.
$script:PublicUrl = $null
$script:tunnel = $null; $script:TunnelLog = $null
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
# A tunnel program left over from an earlier run of this server (its window was closed, or the script was started again) is still running:
# it serves nothing, keeps retrying and keeps writing into the log it was given. Stopped before a new tunnel starts (never the current one).
function Stop-StaleTunnels {
  try {
    $mine = if ($script:tunnel) { $script:tunnel.Id } else { -1 }
    $mark = [regex]::Escape("--url http://localhost:$Port") + '(\s|$)'
    Get-CimInstance Win32_Process -Filter "Name='cloudflared.exe'" -ErrorAction Stop |
      Where-Object { $_.ProcessId -ne $mine -and $_.CommandLine -match $mark } |
      ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; Write-Host "  Internet    : stopped a leftover tunnel program from an earlier run (process $($_.ProcessId))" -ForegroundColor DarkGray }
  } catch {}
}
function Start-Tunnel {
  if ($script:PublicUrl -and $script:tunnel -and -not $script:tunnel.HasExited) { return $script:PublicUrl }
  $script:PublicUrl = $null; $script:PublicReady = $false; $script:LinkDied = $false
  if ($script:tunnel -and -not $script:tunnel.HasExited) { Stop-Process -Id $script:tunnel.Id -Force -ErrorAction SilentlyContinue }
  $cf = Get-Cloudflared
  if (-not $cf) { return $null }
  Stop-StaleTunnels
  Get-ChildItem -LiteralPath $CacheDir -Filter 'tunnel*.log' -ErrorAction SilentlyContinue | Remove-Item -ErrorAction SilentlyContinue      # earlier logs (one a leftover program still holds stays, and is never read)
  $log = Join-Path $CacheDir ('tunnel-' + [DateTime]::UtcNow.ToString('yyyyMMddHHmmssfff') + '.log'); $script:TunnelLog = $log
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

# ---------------- Workers: the slow jobs, kept off everybody else's path
# Fetching a card, a card picture or a Gatherer page means waiting on another website, which can take
# a second or more. The server used to answer one request at a time, so while one player's deck art
# came down, every other player's game sat still waiting its turn: with a hundred cards to fetch that
# is a minute of everyone staring at a frozen table. Those three jobs now go on a queue that a few
# worker threads take from, so the game's own traffic (rooms, pages) is never behind a download.
# Each worker loads this same file with -DefsOnly to get the functions, then answers whatever it is
# handed. A worker owns the response it takes and closes it itself.
if ($DefsOnly) { return }

$SlowPath = { param($p) $p.StartsWith('/api/') -or $p -eq '/img' -or $p -eq '/gatherer' }
$Queue = New-Object System.Collections.Concurrent.BlockingCollection[object]
$WorkerBody = {
  param($queue, $script)
  . $script -DefsOnly
  foreach ($ctx in $queue.GetConsumingEnumerable()) {
    $req = $ctx.Request; $res = $ctx.Response
    try {
      $p = $req.Url.AbsolutePath
      if ($p.StartsWith('/api/'))  { Invoke-Api $req $res }
      elseif ($p -eq '/img')       { Invoke-Img $req $res }
      elseif ($p -eq '/gatherer')  { Invoke-Gatherer $req $res }
      else                         { Send-Text $res 'Not found' -status 404 }
    } catch {
      try { Send-Text $res ("Server error: " + $_.Exception.Message) -status 500 } catch {}
    } finally {
      try { $res.OutputStream.Close() } catch {}
    }
  }
}
$Me = $PSCommandPath
if (-not $Me) { $Me = Join-Path $Root 'server.ps1' }
$Pool = @()
if ($Workers -gt 0) {
  foreach ($i in 1..$Workers) {
    try {
      $rs = [runspacefactory]::CreateRunspace(); $rs.Open()
      $ps = [powershell]::Create(); $ps.Runspace = $rs
      [void]$ps.AddScript($WorkerBody.ToString()).AddArgument($Queue).AddArgument($Me)
      $Pool += @{ ps = $ps; handle = $ps.BeginInvoke() }
    } catch { }        # a worker that will not start is no disaster: see Invoke-Slow below
  }
}
$script:WorkerCount = $Pool.Count     # /info reports this, so a cloud deployment can be checked
# Hands a request to a worker. With no workers running it is answered here instead, as it used to be,
# so the server still works even if threads cannot be started.
function Invoke-Slow($ctx, $req, $res) {
  if ($Pool.Count) { $Queue.Add($ctx); return $true }
  $p = $req.Url.AbsolutePath
  if ($p.StartsWith('/api/'))  { Invoke-Api $req $res }
  elseif ($p -eq '/img')       { Invoke-Img $req $res }
  else                         { Invoke-Gatherer $req $res }
  return $false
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

# Invite links (arcanetable://join/?room=...&via=...) open the game in this folder: open-invite.ps1 starts it if needed.
# Only for this Windows user (no administrator needed), and only rewritten when it points somewhere else.
function Register-InviteLinks {
  if ($IsLinux -or $IsMacOS -or $Port -ne 8787) { return }
  $h = Join-Path $Root 'open-invite.ps1'
  if (-not (Test-Path $h)) { return }
  try {
    $k = 'HKCU:\Software\Classes\arcanetable'
    $cmd = '"' + (Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe') + '" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $h + '" "%1"'
    $cur = $null; try { $cur = (Get-ItemProperty -LiteralPath "$k\shell\open\command" -ErrorAction Stop).'(default)' } catch {}
    if ($cur -eq $cmd) { return }
    New-Item -Path "$k\shell\open\command" -Force | Out-Null
    Set-ItemProperty -LiteralPath $k -Name '(default)' -Value 'URL:Arcane Table invite'
    Set-ItemProperty -LiteralPath $k -Name 'URL Protocol' -Value ''
    Set-ItemProperty -LiteralPath "$k\shell\open\command" -Name '(default)' -Value $cmd
  } catch {}
}
Register-InviteLinks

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
    $handedOver = $false                       # a worker has it, and will close it when it is done
    try {
      $p = $req.Url.AbsolutePath
      if (& $SlowPath $p)                 { $handedOver = Invoke-Slow $ctx $req $res }
      elseif ($p.StartsWith('/room/'))    { Invoke-Room $req $res }
      elseif ($p -eq '/info')             { Invoke-Info $req $res }
      elseif ($p -eq '/report')           { Invoke-Report $req $res }
      elseif ($p -eq '/tunnel/start')     { Invoke-Tunnel $req $res }
      else                                { Invoke-Static $req $res }
    } catch {
      $handedOver = $false
      try { Send-Text $res ("Server error: " + $_.Exception.Message) -status 500 } catch {}
    } finally {
      if (-not $handedOver) { try { $res.OutputStream.Close() } catch {} }
    }
  }
} finally {
  $listener.Stop()
  try { $Queue.CompleteAdding() } catch {}                 # lets the workers finish and stop
  foreach ($w in $Pool) { try { $w.ps.Dispose() } catch {} }
  if ($script:tunnel -and -not $script:tunnel.HasExited) { Stop-Process -Id $script:tunnel.Id -Force -ErrorAction SilentlyContinue }
}
