# Build Video Uniqueizer Pro for Windows
# Run this script in PowerShell

$ErrorActionPreference = "Stop"

Write-Host "Building Video Uniqueizer Pro for Windows..." -ForegroundColor Green

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js is not installed. Please install Node.js 22.x first." -ForegroundColor Red
    exit 1
}

# Check Node version
$nodeVersion = node --version
Write-Host "Node.js version: $nodeVersion" -ForegroundColor Cyan

# Install pnpm if not exists
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
}

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Green
pnpm install

# Build the application
Write-Host "Building application..." -ForegroundColor Green
pnpm run build

# Package for Windows
Write-Host "Packaging for Windows..." -ForegroundColor Green
pnpm run package

Write-Host "Build completed successfully!" -ForegroundColor Green
Write-Host "Output location: apps/desktop/dist/" -ForegroundColor Cyan
