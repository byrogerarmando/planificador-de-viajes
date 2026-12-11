# Configura Cloudflare para la web de viajes (solo hay que hacerlo una vez):
#   - base de datos D1 para el plan compartido entre los dos teléfonos
#   - almacén KV para las fotos compartidas
#   - publica la carpeta "publicar" con la función de tasas y sincronización
# Si tu proyecto de Cloudflare Pages tiene otro nombre, cámbialo aquí:
$Proyecto = 'mis-viajes'

Set-Location $PSScriptRoot
Write-Host ''
Write-Host '1/5  Iniciar sesión en Cloudflare (se abrirá el navegador; acepta el permiso)' -ForegroundColor Cyan
npx --yes wrangler login

Write-Host ''
Write-Host '2/5  Creando la base de datos del plan compartido...' -ForegroundColor Cyan
$d1 = (npx --yes wrangler d1 create viajes2027 2>&1 | Out-String)
$dbId = [regex]::Match($d1, 'database_id"?\s*[=:]\s*"([0-9a-f-]{36})"').Groups[1].Value
if (-not $dbId) {
  $list = (npx --yes wrangler d1 list --json 2>$null | Out-String) | ConvertFrom-Json
  $dbId = ($list | Where-Object { $_.name -eq 'viajes2027' } | Select-Object -First 1).uuid
}
if (-not $dbId) { Write-Host 'No se pudo obtener la base de datos:' -ForegroundColor Red; Write-Host $d1; Read-Host 'Enter para salir'; exit 1 }
Write-Host "     listo: $dbId"

Write-Host ''
Write-Host '3/5  Creando el almacén de fotos...' -ForegroundColor Cyan
$kv = (npx --yes wrangler kv namespace create FOTOS 2>&1 | Out-String)
$kvId = [regex]::Match($kv, '"?id"?\s*[=:]\s*"([0-9a-f]{32})"').Groups[1].Value
if (-not $kvId) {
  $list = (npx --yes wrangler kv namespace list 2>$null | Out-String) | ConvertFrom-Json
  $kvId = ($list | Where-Object { $_.title -like '*FOTOS*' } | Select-Object -First 1).id
}
if (-not $kvId) { Write-Host 'No se pudo obtener el almacén de fotos:' -ForegroundColor Red; Write-Host $kv; Read-Host 'Enter para salir'; exit 1 }
Write-Host "     listo: $kvId"

@"
# Configuración de Cloudflare Pages (la crea configurar-cloudflare.ps1)
name = "$Proyecto"
pages_build_output_dir = "./publicar"
compatibility_date = "2024-11-01"

[[d1_databases]]
binding = "DB"
database_name = "viajes2027"
database_id = "$dbId"

[[kv_namespaces]]
binding = "FOTOS"
id = "$kvId"
"@ | Set-Content -Encoding UTF8 wrangler.toml

Write-Host ''
Write-Host "4/5  Preparando el proyecto $Proyecto (si ya existe, sigue sin problema)..." -ForegroundColor Cyan
npx --yes wrangler pages project create $Proyecto --production-branch main 2>&1 | Out-Null

Write-Host ''
Write-Host '5/5  Publicando...' -ForegroundColor Cyan
& cmd /c "`"$PSScriptRoot\preparar.cmd`""
npx --yes wrangler pages deploy publicar --project-name $Proyecto --branch main

Write-Host ''
Write-Host "Listo. Abre https://$Proyecto.pages.dev, ve a Ajustes y toca 'Crear nuestro espacio compartido'." -ForegroundColor Green
Write-Host 'Para publicar cambios más adelante usa publicar.cmd' -ForegroundColor Green
Read-Host 'Enter para cerrar'
