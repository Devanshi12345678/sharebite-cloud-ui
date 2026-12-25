# ====================================================================
# ShareBite AWS Lambda Packaging Script (Windows PowerShell)
# ====================================================================
Write-Host "Packaging ShareBite Backend for AWS Lambda..." -ForegroundColor Cyan

$BackendDir = Split-Path -Parent $PSScriptRoot
$OutputDir = Join-Path $BackendDir "dist-lambda"
$ZipFile = Join-Path $BackendDir "sharebite-backend.zip"

# Clean up previous builds
if (Test-Path $OutputDir) {
    Remove-Item -Recurse -Force $OutputDir
}
if (Test-Path $ZipFile) {
    Remove-Item -Force $ZipFile
}

New-Item -ItemType Directory -Path $OutputDir | Out-Null

Write-Host "Copying files to deployment staging folder..." -ForegroundColor Yellow
Copy-Item -Recurse (Join-Path $BackendDir "src") $OutputDir
Copy-Item (Join-Path $BackendDir "package.json") $OutputDir
Copy-Item -Recurse (Join-Path $BackendDir "node_modules") $OutputDir

Write-Host "Compressing into sharebite-backend.zip..." -ForegroundColor Yellow
Compress-Archive -Path "$OutputDir\*" -DestinationPath $ZipFile -CompressionLevel Optimal

# Clean up staging
Remove-Item -Recurse -Force $OutputDir

$ZipSize = [math]::Round(((Get-Item $ZipFile).Length / 1MB), 2)
Write-Host "SUCCESS: Lambda deployment package created!" -ForegroundColor Green
Write-Host "File location: $ZipFile ($ZipSize MB)" -ForegroundColor Green
Write-Host "Ready to upload to AWS Lambda via AWS Console or AWS CLI." -ForegroundColor Cyan
