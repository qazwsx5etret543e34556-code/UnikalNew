import { exec } from 'child_process';
import { promisify } from 'util';
import { networkInterfaces } from 'os';
import { logger } from '../logger.js';

const execAsync = promisify(exec);

export interface DeviceFingerprint {
  machineGuid: string;
  macAddress: string;
  volumeSerial: string;
  hwid: string;
}

export class DeviceFingerprintService {
  private cachedFingerprint: DeviceFingerprint | null = null;

  async getFingerprint(): Promise<DeviceFingerprint> {
    if (this.cachedFingerprint) {
      return this.cachedFingerprint;
    }

    const machineGuid = await this.getMachineGuid();
    const macAddress = await this.getMacAddress();
    const volumeSerial = await this.getVolumeSerial();

    const hwid = this.generateHWID(machineGuid, macAddress, volumeSerial);

    this.cachedFingerprint = {
      machineGuid,
      macAddress,
      volumeSerial,
      hwid,
    };

    return this.cachedFingerprint;
  }

  private async getMachineGuid(): Promise<string> {
    try {
      if (process.platform === 'win32') {
        const { stdout } = await execAsync(
          'reg query "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Cryptography" /v MachineGuid'
        );
        const match = stdout.match(/MachineGuid\s+REG_SZ\s+([^\r\n]+)/);
        return match ? match[1].trim() : 'unknown-guid';
      }
      return 'non-windows-machine';
    } catch (error) {
      logger.error('Failed to get MachineGuid:', error);
      return 'unknown-guid';
    }
  }

  private async getMacAddress(): Promise<string> {
    try {
      const nets = networkInterfaces();
      for (const name of Object.keys(nets)) {
        const net = nets[name];
        if (!net) continue;
        
        for (const iface of net) {
          if (iface.mac && iface.mac !== '00:00:00:00:00:00' && !iface.internal) {
            return iface.mac;
          }
        }
      }
      return 'unknown-mac';
    } catch (error) {
      logger.error('Failed to get MAC address:', error);
      return 'unknown-mac';
    }
  }

  private async getVolumeSerial(): Promise<string> {
    try {
      if (process.platform === 'win32') {
        const { stdout } = await execAsync('vol C:');
        const match = stdout.match(/([A-F0-9]{4}-[A-F0-9]{4})/);
        return match ? match[1] : 'unknown-volume';
      }
      return 'non-windows-volume';
    } catch (error) {
      logger.error('Failed to get Volume Serial:', error);
      return 'unknown-volume';
    }
  }

  private generateHWID(...parts: string[]): string {
    const combined = parts.join('|');
    const hash = require('crypto').createHash('sha256').update(combined).digest('hex');
    return hash.substring(0, 32);
  }

  clearCache(): void {
    this.cachedFingerprint = null;
  }
}

export const deviceFingerprint = new DeviceFingerprintService();
