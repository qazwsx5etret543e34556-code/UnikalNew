import { spawn } from 'child_process';
import { logger } from './logger.js';

export interface GPUInfo {
  vendor: string;
  model: string;
  vram?: number;
  cudaAvailable: boolean;
  nvencAvailable: boolean;
  qsvAvailable: boolean;
  amfAvailable: boolean;
}

export class GPUDetector {
  async detectGPU(): Promise<GPUInfo> {
    const info: GPUInfo = {
      vendor: 'unknown',
      model: 'unknown',
      cudaAvailable: false,
      nvencAvailable: false,
      qsvAvailable: false,
      amfAvailable: false,
    };

    try {
      if (process.platform === 'win32') {
        await this.detectWindowsGPU(info);
      } else if (process.platform === 'darwin') {
        await this.detectMacGPU(info);
      } else {
        await this.detectLinuxGPU(info);
      }
    } catch (error) {
      logger.error('GPU detection failed:', error);
    }

    return info;
  }

  private async detectWindowsGPU(info: GPUInfo): Promise<void> {
    try {
      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);

      // Get GPU info from DirectX
      const { stdout } = await execAsync(
        'wmic path win32_VideoController get Name,AdapterRAM,VideoProcessor'
      );

      const lines = stdout.trim().split('\n').slice(1);
      if (lines.length > 0) {
        const parts = lines[0].trim().split(/\s+/);
        info.model = parts.slice(0, 3).join(' ') || 'Unknown GPU';
        
        if (parts[3]) {
          const vramBytes = parseInt(parts[3], 10);
          if (!isNaN(vramBytes)) {
            info.vram = Math.round(vramBytes / (1024 * 1024)); // MB
          }
        }
      }

      // Check for NVIDIA
      if (info.model.toLowerCase().includes('nvidia')) {
        info.vendor = 'NVIDIA';
        info.cudaAvailable = true;
        info.nvencAvailable = true;
      }
      // Check for Intel
      else if (info.model.toLowerCase().includes('intel')) {
        info.vendor = 'Intel';
        info.qsvAvailable = true;
      }
      // Check for AMD
      else if (info.model.toLowerCase().includes('amd') || info.model.toLowerCase().includes('radeon')) {
        info.vendor = 'AMD';
        info.amfAvailable = true;
      }
    } catch (error) {
      logger.warn('Windows GPU detection failed:', error);
    }
  }

  private async detectMacGPU(info: GPUInfo): Promise<void> {
    info.vendor = 'Apple';
    info.model = 'Apple Silicon';
    
    // macOS uses VideoToolbox, not CUDA/NVENC
    info.cudaAvailable = false;
    info.nvencAvailable = false;
    info.qsvAvailable = false;
    info.amfAvailable = false;
  }

  private async detectLinuxGPU(info: GPUInfo): Promise<void> {
    try {
      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);

      const { stdout } = await execAsync('lspci | grep -i vga');
      
      if (stdout.toLowerCase().includes('nvidia')) {
        info.vendor = 'NVIDIA';
        info.cudaAvailable = true;
        info.nvencAvailable = true;
      } else if (stdout.toLowerCase().includes('intel')) {
        info.vendor = 'Intel';
        info.qsvAvailable = true;
      } else if (stdout.toLowerCase().includes('amd')) {
        info.vendor = 'AMD';
        info.amfAvailable = true;
      }

      info.model = stdout.split(':')[1]?.trim() || 'Unknown GPU';
    } catch (error) {
      logger.warn('Linux GPU detection failed:', error);
    }
  }
}

export const gpuDetector = new GPUDetector();
