/**
 * Overlay Filters Builder
 * Generates FFmpeg overlay filters for stickers, watermarks, etc.
 */

import type { OverlayConfig, VideoInfo } from '@video-uniqueizer/shared-types';
import { randomInRange } from './index.js';

export function buildOverlayFilters(overlays: OverlayConfig | undefined, videoInfo?: VideoInfo): string {
  if (!overlays || !videoInfo) return '';
  
  const filters: string[] = [];
  
  // 1. Sticker overlay
  if (overlays.stickerPath && overlays.stickerPath.trim() !== '') {
    const size = overlays.stickerSize || 0.15; // default 15% of video width
    const opacity = overlays.stickerOpacity ?? 0.8;
    const position = overlays.stickerPosition || 'bottom-right';
    
    const stickerWidth = Math.round(videoInfo.width * size);
    
    // Calculate position
    let positionExpr = '';
    switch (position) {
      case 'top-left':
        positionExpr = 'x=10:y=10';
        break;
      case 'top-right':
        positionExpr = `x=w-overlay_w-10:y=10`;
        break;
      case 'bottom-left':
        positionExpr = `x=10:y=h-overlay_h-10`;
        break;
      case 'center':
        positionExpr = `x=(w-overlay_w)/2:y=(h-overlay_h)/2`;
        break;
      case 'bottom-right':
      default:
        positionExpr = `x=w-overlay_w-10:y=h-overlay_h-10`;
        break;
    }
    
    filters.push(`movie=${escapeFilterArg(overlays.stickerPath)}[sticker];[sticker]scale=${stickerWidth}:-1[sticker_scaled];[sticker_scaled]format=rgba[sticker_fmt];[sticker_fmt]colorchannelmixer=aa=${opacity}[sticker_final]`);
    filters.push(`[0:v][sticker_final]overlay=${positionExpr}`);
  }
  
  // 2. Transparent square pattern (anti-fingerprint measure)
  if (overlays.transparentSquareSize && overlays.transparentSquareSize > 0) {
    const squareSize = overlays.transparentSquareSize;
    const positions = overlays.transparentSquarePosition?.split(',') || ['10%', '10%'];
    const xPos = positions[0] || '10%';
    const yPos = positions[1] || '10%';
    
    filters.push(`color=s=${squareSize}x${squareSize}:c=black@0.1[trans_sq];[0:v][trans_sq]overlay=${xPos}:${yPos}`);
  }
  
  // 3. Start image (intro frame)
  // Note: This requires concat filter which is complex, handled separately in command builder
  
  // 4. Background replace (chroma key)
  if (overlays.backgroundReplaceColor || overlays.backgroundReplaceImage) {
    const chromaColor = overlays.backgroundReplaceColor || 'green';
    
    if (overlays.backgroundReplaceImage) {
      // Replace with image
      filters.push(`chromakey=${chromaColor}:0.3:0.2[ckout];movie=${escapeFilterArg(overlays.backgroundReplaceImage)}[bg];[bg][ckout]overlay=0:0`);
    } else {
      // Just remove background
      filters.push(`chromakey=${chromaColor}:0.3:0.2`);
    }
  }
  
  // Combine all overlay filters
  return filters.join(';');
}

/**
 * Escape special characters for FFmpeg filter arguments
 */
function escapeFilterArg(arg: string): string {
  return arg.replace(/'/g, "'\\''").replace(/:/g, '\\:').replace(/,/g, '\\,');
}
