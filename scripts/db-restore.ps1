param(
  [Parameter(Mandatory = $true)]
  [string]$BackupFile,
  [Parameter(Mandatory = $true)]
  [string]$TargetDatabaseUrl,
  [switch]$AllowRemote
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $BackupFile)) {
  Write-Error "No existe el archivo de respaldo: $BackupFile"
  exit 1
}

$cleanTargetUrl = $TargetDatabaseUrl.Trim()
if ([string]::IsNullOrWhiteSpace($cleanTargetUrl)) {
  Write-Error "TargetDatabaseUrl no puede estar vacio."
  exit 1
}

if (-not $AllowRemote) {
  if ($cleanTargetUrl -match '(?i)(supabase\.co|supabase\.com|neon\.tech)') {
    Write-Error "Bloqueado: TargetDatabaseUrl apunta a un host remoto (supabase/neon). Usa -AllowRemote solo si es intencional."
    exit 1
  }
}

$psqlCmd = Get-Command psql -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -First 1
if (-not $psqlCmd) {
  $candidate = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
  if (Test-Path $candidate) {
    $psqlCmd = $candidate
  }
}

if (-not $psqlCmd) {
  Write-Error "No se encontro psql.exe en PATH ni en PostgreSQL 17."
  exit 1
}

$resolvedBackup = (Resolve-Path $BackupFile).Path

& $psqlCmd --set ON_ERROR_STOP=1 --quiet --file="$resolvedBackup" "$cleanTargetUrl"
if ($LASTEXITCODE -ne 0) {
  Write-Error "psql fallo al restaurar con codigo $LASTEXITCODE."
  exit $LASTEXITCODE
}

$countSql = @"
SELECT 'User' AS tabla, COUNT(*) AS filas FROM "User"
UNION ALL SELECT 'Category', COUNT(*) FROM "Category"
UNION ALL SELECT 'Product', COUNT(*) FROM "Product"
UNION ALL SELECT 'ProductImage', COUNT(*) FROM "ProductImage"
UNION ALL SELECT 'DeliveryZone', COUNT(*) FROM "DeliveryZone"
UNION ALL SELECT 'UserAddress', COUNT(*) FROM "UserAddress"
UNION ALL SELECT 'Order', COUNT(*) FROM "Order"
UNION ALL SELECT 'OrderItem', COUNT(*) FROM "OrderItem"
UNION ALL SELECT 'OrderAddress', COUNT(*) FROM "OrderAddress";
"@

$countsRaw = $countSql | & $psqlCmd --no-align --tuples-only --field-separator="=" "$cleanTargetUrl"
if ($LASTEXITCODE -ne 0) {
  Write-Error "psql fallo al consultar conteos post-restauracion."
  exit $LASTEXITCODE
}

Write-Output "RESTAURACION_OK"
Write-Output ("ORIGEN={0}" -f $resolvedBackup)
foreach ($row in $countsRaw) {
  if (-not [string]::IsNullOrWhiteSpace($row)) {
    Write-Output ("CONTEO:{0}" -f $row.Trim())
  }
}
