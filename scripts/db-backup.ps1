param(
  [string]$DatabaseUrl = "",
  [string]$OutputDir = "output/backups"
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($DatabaseUrl)) {
  if (-not [string]::IsNullOrWhiteSpace($env:DATABASE_URL)) {
    $DatabaseUrl = $env:DATABASE_URL.Trim()
  } elseif (Test-Path ".env") {
    $line = Get-Content ".env" | Where-Object { $_ -match '^\s*DATABASE_URL\s*=' } | Select-Object -First 1
    if ($line) {
      $rawVal = ($line -split '=', 2)[1].Trim()
      $DatabaseUrl = $rawVal.Trim('"').Trim("'")
    }
  }
}

if ([string]::IsNullOrWhiteSpace($DatabaseUrl)) {
  Write-Error "No se proporciono -DatabaseUrl ni se encontro DATABASE_URL en entorno/.env."
  exit 1
}

$pgDumpCmd = Get-Command pg_dump -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -First 1
if (-not $pgDumpCmd) {
  $candidate = "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe"
  if (Test-Path $candidate) {
    $pgDumpCmd = $candidate
  }
}

if (-not $pgDumpCmd) {
  Write-Error "No se encontro pg_dump.exe en PATH ni en PostgreSQL 17."
  exit 1
}

if (-not (Test-Path $OutputDir)) {
  New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupFileName = "delfi-store-backup-$stamp.sql"
$backupPath = Join-Path (Resolve-Path $OutputDir).Path $backupFileName

& $pgDumpCmd --no-owner --no-acl --clean --if-exists --format=plain --file="$backupPath" "$DatabaseUrl"
if ($LASTEXITCODE -ne 0) {
  Write-Error "pg_dump fallo con codigo $LASTEXITCODE."
  exit $LASTEXITCODE
}

if (-not (Test-Path $backupPath)) {
  Write-Error "El archivo de respaldo no fue generado."
  exit 1
}

$fileInfo = Get-Item $backupPath
if ($fileInfo.Length -le 0) {
  Write-Error "El archivo de respaldo esta vacio."
  exit 1
}

$hash = (Get-FileHash -Path $backupPath -Algorithm SHA256).Hash

Write-Output "RESPALDO_OK"
Write-Output ("ARCHIVO={0}" -f $backupPath)
Write-Output ("BYTES={0}" -f $fileInfo.Length)
Write-Output ("SHA256={0}" -f $hash)
