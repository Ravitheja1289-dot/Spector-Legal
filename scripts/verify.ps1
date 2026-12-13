$ErrorActionPreference = "Stop"

$rootDir = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $rootDir "backend"

Write-Host "=== [1/4] Frontend TypeScript Check ===" -ForegroundColor Cyan
Push-Location $rootDir
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "`n=== [2/4] Frontend Production Build ===" -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Pop-Location

Write-Host "`n=== [3/4] Backend Syntax Compilation ===" -ForegroundColor Cyan
python -m compileall -q $backendDir
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "`n=== [4/4] Backend Module Import Check ===" -ForegroundColor Cyan
Push-Location $backendDir
python -c "import main; from app import document_generator, chat, processor, summary, extraction, chunking, embeddings; print('All backend modules imported successfully.')"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Pop-Location

Write-Host "`nAll UI & Backend pipeline checks passed!" -ForegroundColor Green
