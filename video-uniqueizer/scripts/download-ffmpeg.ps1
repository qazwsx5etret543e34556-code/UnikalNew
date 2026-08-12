# Download FFmpeg for Windows
# Run this script in PowerShell as Administrator

$ErrorActionPreference = "Stop"

$ffmpegUrl = "https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip"
$downloadPath = "$env:TEMP\ffmpeg.zip"
$extractPath = ".\apps\desktop\resources\ffmpeg"

Write-Host "Downloading FFmpeg..." -ForegroundColor Green

# Create directory if not exists
if (-not (Test-Path $extractPath)) {
    New-Item -ItemType Directory -Force -Path $extractPath | Out-Null
}

# Download FFmpeg
Invoke-WebRequest -Uri $ffmpegUrl -OutFile $downloadPath

Write-Host "Extracting FFmpeg..." -ForegroundColor Green

# Extract the zip file
Expand-Archive -Path $downloadPath -DestinationPath "$env:TEMP\ffmpeg_extracted" -Force

# Find the ffmpeg.exe and ffprobe.exe
$extractedFolder = Get-ChildItem "$env:TEMP\ffmpeg_extracted" -Directory | Select-Object -First 1
$ffmpegExe = Join-Path $extractedFolder.FullName "bin\ffmpeg.exe"
$ffprobeExe = Join-Path $extractedFolder.FullName "bin\ffprobe.exe"

# Copy to resources folder
if (Test-Path $ffmpegExe) {
    Copy-Item $ffmpegExe -Destination (Join-Path $extractPath "ffmpeg.exe") -Force
    Write-Host "ffmpeg.exe copied successfully" -ForegroundColor Green
} else {
    Write-Host "ffmpeg.exe not found in archive" -ForegroundColor Red
}

if (Test-Path $ffprobeExe) {
    Copy-Item $ffprobeExe -Destination (Join-Path $extractPath "ffprobe.exe") -Force
    Write-Host "ffprobe.exe copied successfully" -ForegroundColor Green
} else {
    Write-Host "ffprobe.exe not found in archive" -ForegroundColor Red
}

# Cleanup
Remove-Item $downloadPath -Force
Remove-Item "$env:TEMP\ffmpeg_extracted" -Recurse -Force

Write-Host "FFmpeg download completed!" -ForegroundColor Green
Write-Host "Binaries location: $extractPath" -ForegroundColor Cyan
