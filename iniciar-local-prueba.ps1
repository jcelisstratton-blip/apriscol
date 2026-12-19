# Apriscol en http://localhost:3001 contra la base LOCAL (Docker), con el chat apuntando a la COPIA del flujo de n8n (nunca al flujo de producción).
# Uso:  powershell -File .\iniciar-local-prueba.ps1
$ErrorActionPreference = "Stop"
$env:NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321"
$env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH"
$env:SUPABASE_SECRET_KEY = ((npx supabase status -o env | Select-String "^SECRET_KEY=") -replace '^SECRET_KEY="?|"$', "")   # llave de la base local, nunca de la nube
if (-not $env:ASISTENTE_WEBHOOK_URL) { $env:ASISTENTE_WEBHOOK_URL = Read-Host "URL del webhook de PRUEBA de n8n (termina en /webhook/apriscol-asistente-reglamento-prueba)" }
if (-not $env:ASISTENTE_WEBHOOK_CLAVE) { $env:ASISTENTE_WEBHOOK_CLAVE = Read-Host "Clave del webhook (la del header x-apriscol-clave)" }
Set-Location $PSScriptRoot
npm run dev -- -p 3001
