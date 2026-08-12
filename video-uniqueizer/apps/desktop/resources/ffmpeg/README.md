# FFmpeg Binaries

This directory should contain FFmpeg binaries for Windows x64.

## Download Instructions

1. Download FFmpeg static build from: https://ffmpeg.org/download.html
2. Extract the following files to this directory:
   - `ffmpeg.exe`
   - `ffprobe.exe`

Or run the PowerShell script in the root `scripts/` directory:

```powershell
.\scripts\download-ffmpeg.ps1
```

## Required Version

FFmpeg version 6.x or later is recommended for best compatibility with all effects.

## Directory Structure

```
resources/ffmpeg/
├── ffmpeg.exe
└── ffprobe.exe
```

## Note

The application will look for these binaries at runtime. If not found, the user will be prompted to download them.
