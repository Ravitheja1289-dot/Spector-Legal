$ErrorActionPreference = "Stop"

$rootDir = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $rootDir "backend"

if (-not (Test-Path (Join-Path $rootDir ".env.local"))) {
    Write-Warning ".env.local not found in $rootDir. Backend and Next.js may fail to load environment variables."
}

Write-Host "Starting Specter Backend (FastAPI on http://localhost:8000)..." -ForegroundColor Cyan
$backendProcess = Start-Process -FilePath "python" `
    -ArgumentList "-m", "uvicorn", "main:app", "--port", "8000" `
    -WorkingDirectory $backendDir `
    -PassThru `
    -NoNewWindow

try {
    Write-Host "Starting Specter Frontend (Next.js on http://localhost:3000)..." -ForegroundColor Green
    Push-Location $rootDir
    npm run dev
}
finally {
    Pop-Location -ErrorAction SilentlyContinue
    if ($backendProcess -and -not $backendProcess.HasExited) {
        Write-Host "`nStopping Specter Backend (PID $($backendProcess.Id))..." -ForegroundColor Yellow
        Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
    }
}
