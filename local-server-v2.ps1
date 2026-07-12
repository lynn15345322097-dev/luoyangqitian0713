$ErrorActionPreference = 'Stop'
$Root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$Index = Join-Path $Root 'index.html'
if (-not (Test-Path -LiteralPath $Index -PathType Leaf)) {
    Write-Host 'ERROR: index.html was not found.' -ForegroundColor Red
    Write-Host 'Please fully extract the ZIP before launching.'
    Read-Host 'Press Enter to close'
    exit 1
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, 0)
$listener.Start()
$Port = ([System.Net.IPEndPoint]$listener.LocalEndpoint).Port
$Url = "http://127.0.0.1:$Port/index.html"

$Mime = @{
    '.html'='text/html; charset=utf-8'; '.htm'='text/html; charset=utf-8';
    '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8';
    '.mjs'='text/javascript; charset=utf-8'; '.json'='application/json; charset=utf-8';
    '.bin'='application/octet-stream'; '.md'='text/markdown; charset=utf-8';
    '.svg'='image/svg+xml'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg';
    '.webp'='image/webp'; '.gif'='image/gif'; '.ico'='image/x-icon'
}

Write-Host '============================================================' -ForegroundColor DarkGray
Write-Host 'Luoyang Heritage Website - Local Server' -ForegroundColor Green
Write-Host '============================================================' -ForegroundColor DarkGray
Write-Host "Website: $Url" -ForegroundColor Cyan
Write-Host "Folder : $Root"
Write-Host 'Keep this window open while using the website.' -ForegroundColor Yellow
Write-Host '============================================================' -ForegroundColor DarkGray
Start-Process $Url

function Send-Response($Stream, [int]$Status, [string]$Reason, [byte[]]$Body, [string]$ContentType, [bool]$HeadOnly) {
    if ($null -eq $Body) { $Body = New-Object byte[] 0 }
    $Header = "HTTP/1.1 $Status $Reason`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nCache-Control: no-cache`r`nAccess-Control-Allow-Origin: *`r`nConnection: close`r`n`r`n"
    $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
    $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
    if (-not $HeadOnly -and $Body.Length -gt 0) { $Stream.Write($Body, 0, $Body.Length) }
    $Stream.Flush()
}

try {
    while ($true) {
        $client = $listener.AcceptTcpClient()
        $stream = $null; $reader = $null
        try {
            $stream = $client.GetStream()
            $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 8192, $true)
            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) { continue }
            do { $line = $reader.ReadLine() } while ($null -ne $line -and $line -ne '')
            $parts = $requestLine.Split(' ')
            if ($parts.Length -lt 2) { continue }
            $method = $parts[0].ToUpperInvariant()
            $headOnly = $method -eq 'HEAD'
            if ($method -ne 'GET' -and -not $headOnly) {
                Send-Response $stream 405 'Method Not Allowed' ([Text.Encoding]::UTF8.GetBytes('Method Not Allowed')) 'text/plain; charset=utf-8' $false
                continue
            }
            $rawPath = $parts[1].Split('?')[0]
            try { $decodedPath = [Uri]::UnescapeDataString($rawPath) } catch { $decodedPath = '/' }
            if ([string]::IsNullOrWhiteSpace($decodedPath) -or $decodedPath -eq '/') { $decodedPath = '/index.html' }
            $relative = $decodedPath.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
            $fullPath = [IO.Path]::GetFullPath((Join-Path $Root $relative))
            $prefix = $Root.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
            if (-not $fullPath.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) {
                Send-Response $stream 403 'Forbidden' ([Text.Encoding]::UTF8.GetBytes('Forbidden')) 'text/plain; charset=utf-8' $false
                continue
            }
            if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
                Send-Response $stream 404 'Not Found' ([Text.Encoding]::UTF8.GetBytes('Not Found')) 'text/plain; charset=utf-8' $false
                continue
            }
            $ext = [IO.Path]::GetExtension($fullPath).ToLowerInvariant()
            $ct = if ($Mime.ContainsKey($ext)) { $Mime[$ext] } else { 'application/octet-stream' }
            Send-Response $stream 200 'OK' ([IO.File]::ReadAllBytes($fullPath)) $ct $headOnly
        } catch {
            Write-Host $_.Exception.Message -ForegroundColor DarkYellow
        } finally {
            if ($null -ne $reader) { $reader.Dispose() }
            if ($null -ne $stream) { $stream.Dispose() }
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
}
