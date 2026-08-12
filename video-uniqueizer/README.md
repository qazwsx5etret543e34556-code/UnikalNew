# Video Uniqueizer Pro

Commercial desktop application for video uniqueization (Windows 10/11 x64).

## Features

- **24 Video Effects**: Brightness, contrast, sharpness, saturation, hue, color balance, speed, resolution, zoom, rotate, flip, noise, blur, stickers, audio effects, and more
- **Queue Processing**: Process multiple videos with concurrent workers
- **GPU Acceleration**: Support for NVENC and QSV hardware encoding
- **Presets**: Save and load effect configurations
- **Multi-language**: English and Russian support
- **License System**: Offline token-based activation with HWID binding

## Tech Stack

- **Monorepo**: pnpm workspaces, Turborepo v2
- **Desktop**: Electron 31, React 18, Vite 5
- **Language**: TypeScript 5.4+ (Strict Mode)
- **UI**: Tailwind CSS 3.4, shadcn/ui components
- **State**: Zustand, React Query
- **Database**: sql.js (SQLite in-memory/file)
- **i18n**: i18next (RU/EN)
- **Build**: electron-builder (NSIS installer)

## Project Structure

```
video-uniqueizer/
├── apps/
│   └── desktop/              # Main Electron app
│       ├── electron/         # Main process code
│       ├── renderer/         # React renderer
│       └── resources/        # FFmpeg binaries, icons
├── packages/
│   ├── shared-types/         # Shared TypeScript types
│   └── ffmpeg-command-builder/  # FFmpeg command generation
└── scripts/                  # Build and download scripts
```

## Prerequisites

- Node.js 22.x
- pnpm 8.x
- Windows 10/11 x64

## Installation

```bash
# Install dependencies
pnpm install

# Download FFmpeg (run on Windows)
pnpm run download-ffmpeg

# Start development
pnpm run dev

# Build for production
pnpm run build
```

## FFmpeg Setup

FFmpeg binaries are not included in the repository. Run the download script:

```powershell
.\scripts\download-ffmpeg.ps1
```

Or manually place FFmpeg binaries in `apps/desktop/resources/ffmpeg/`:
- `ffmpeg.exe`
- `ffprobe.exe`

## Configuration

Copy `.env.example` to `.env` and configure:

```env
NODE_ENV=development
VITE_APP_VERSION=1.0.0
```

## License

STUB mode is enabled by default (always activated). The full license architecture is implemented and ready for production deployment.

## Building for Windows

```powershell
.\scripts\build-windows.ps1
```

This will create an NSIS installer in `dist/`.

## Architecture Notes

- **sql.js**: Used for database (no native C++ dependencies)
- **ES Modules**: All packages use `"type": "module"`
- **Turbo v2**: Uses `tasks` field in `turbo.json`
- **Safe Profile**: Fallback encoding profile if main encode fails
- **Progress Parsing**: Real-time FFmpeg progress monitoring

## 24 Effects

All effects support randomization within min/max ranges:

1. brightness
2. contrast
3. sharpness
4. saturation
5. hue
6. colorBalance
7. speed
8. resolution
9. zoom
10. rotate
11. flipHorizontal
12. flipVertical
13. noise
14. blur
15. sticker
16. backgroundAudio
17. startImage
18. baitVideo
19. transparentSquare
20. backgroundReplace
21. multiplier
22. metadataClean
23. audioPitchShift
24. audioVolume

## Safety Features

- Pre-flight checks (file existence, disk space)
- Graceful process termination
- Timeout handling
- Safe fallback profile
- Output validation via ffprobe

## Contributing

This is a commercial project. Contact the maintainer for access.

## Support

For issues and questions, please contact support.
