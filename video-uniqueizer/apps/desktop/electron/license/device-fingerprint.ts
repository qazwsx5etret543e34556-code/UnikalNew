import { app, safeStorage } from 'electron';
import { createHash } from 'crypto';
import { execSync } from 'child_process';
import { join } from 'path';
import { existsSync, readFileSync } from 'fs';

const SALT = 'vup_hwid_salt_2024_secure_key';

interface DeviceInfo {
  machineGuid: string;
  macAddress: string;
  volumeSerial: string;
  cpuId: string;
}

export class DeviceFingerprint {
  private static instance: DeviceFingerprint;
  private fingerprint: string | null = null;
  private deviceInfo: DeviceInfo | null = null;

  private constructor() {}

  static getInstance(): DeviceFingerprint {
    if (!DeviceFingerprint.instance) {
      DeviceFingerprint.instance = new DeviceFingerprint();
    }
    return DeviceFingerprint.instance;
  }

  async getDeviceInfo(): Promise<DeviceInfo> {
    if (this.deviceInfo) return this.deviceInfo;

    const info: DeviceInfo = {
      machineGuid: '',
      macAddress: '',
      volumeSerial: '',
      cpuId: ''
    };

    try {
      // Windows: Get MachineGuid from registry
      if (process.platform === 'win32') {
        try {
          const guidOutput = execSync(
            'reg query "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Cryptography" /v MachineGuid',
            { encoding: 'utf-8' }
          );
          const match = guidOutput.match(/MachineGuid\s+REG_SZ\s+(\S+)/);
          info.machineGuid = match ? match[1] : 'unknown';
        } catch (e) {
          info.machineGuid = 'unknown';
        }

        // Get MAC address
        try {
          const macOutput = execSync('wmic nic where "PhysicalAdapter=true" get MACAddress', {
            encoding: 'utf-8'
          });
          const macs = macOutput
            .split('\n')
            .filter((line: string) => line.trim() && !line.includes('MACAddress'))
            .map((m: string) => m.trim())
            .filter((m: string) => m.length === 17);
          info.macAddress = macs[0] || 'unknown';
        } catch (e) {
          info.macAddress = 'unknown';
        }

        // Get Volume Serial
        try {
          const volOutput = execSync('wmic logicaldisk where "DeviceID=\'C:\'" get VolumeSerialNumber', {
            encoding: 'utf-8'
          });
          const match = volOutput.match(/(\d{4}-\d{4})/);
          info.volumeSerial = match ? match[1] : 'unknown';
        } catch (e) {
          info.volumeSerial = 'unknown';
        }

        // Get CPU ID
        try {
          const cpuOutput = execSync('wmic cpu get ProcessorId', { encoding: 'utf-8' });
          const lines = cpuOutput.split('\n').filter((l: string) => l.trim());
          info.cpuId = lines[1]?.trim() || 'unknown';
        } catch (e) {
          info.cpuId = 'unknown';
        }
      } else {
        // Fallback for non-Windows (development)
        info.machineGuid = 'dev-machine-' + require('os').hostname();
        info.macAddress = 'dev-mac-00:00:00:00:00:00';
        info.volumeSerial = 'dev-vol-00000000';
        info.cpuId = 'dev-cpu-unknown';
      }
    } catch (error) {
      console.error('Error getting device info:', error);
      info.machineGuid = 'error';
      info.macAddress = 'error';
      info.volumeSerial = 'error';
      info.cpuId = 'error';
    }

    this.deviceInfo = info;
    return info;
  }

  async getHWID(): Promise<string> {
    if (this.fingerprint) return this.fingerprint;

    const info = await this.getDeviceInfo();
    
    // Combine all identifiers
    const combined = `${info.machineGuid}|${info.macAddress}|${info.volumeSerial}|${info.cpuId}`;
    
    // Create SHA256 hash
    const hash = createHash('sha256');
    hash.update(combined + SALT);
    this.fingerprint = hash.digest('hex');

    return this.fingerprint;
  }

  async getShortHWID(): Promise<string> {
    const hwid = await this.getHWID();
    return hwid.substring(0, 16).toUpperCase();
  }

  clearCache(): void {
    this.fingerprint = null;
    this.deviceInfo = null;
  }
}

export const deviceFingerprint = DeviceFingerprint.getInstance();
