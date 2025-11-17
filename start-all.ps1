Write-Host "Iniciando todos los servicios..." -ForegroundColor Green
Write-Host ""

if (-not (Test-Path "backend/auth-service")) {
    Write-Host "Error: No se encuentra backend/auth-service" -ForegroundColor Red
    exit 1
}

function Start-Service {
    param(
        [string]$ServiceName,
        [string]$ServicePath,
        [string]$Port
    )
    
    Write-Host "[$ServiceName] Iniciando en puerto $Port..." -ForegroundColor Blue
    Set-Location $ServicePath
    $process = Start-Process -FilePath "node" -ArgumentList "index.js" -PassThru -NoNewWindow
    $process.Id | Out-File -FilePath "../logs/${ServiceName}.pid" -Encoding utf8
    Set-Location -Path "..\.."
}

# Crear directorio de logs
New-Item -ItemType Directory -Force -Path "backend/logs" | Out-Null

# Iniciar Auth Service
Start-Service -ServiceName "auth-service" -ServicePath "backend/auth-service" -Port "4001"
Start-Sleep -Seconds 2

# Iniciar Content Service
Start-Service -ServiceName "content-service" -ServicePath "backend/content-service" -Port "4002"
Start-Sleep -Seconds 2

# Iniciar API Gateway
Start-Service -ServiceName "api-gateway" -ServicePath "backend/api-gateway" -Port "5000"
Start-Sleep -Seconds 2


Write-Host ""
Write-Host "Todos los servicios iniciados!" -ForegroundColor Green
Write-Host ""
Write-Host "Servicios corriendo:"
Write-Host "   - Auth Service:    http://localhost:4001"
Write-Host "   - Content Service: http://localhost:4002"
Write-Host "   - API Gateway:     http://localhost:5000"