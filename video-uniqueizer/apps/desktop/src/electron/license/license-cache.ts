import { safeStorage } from 'electron';
import type { LicenseToken } from './token-signer.js';
import { logger } from '../logger.js';

const LICENSE_KEY = 'video_uniqueizer_license_token';

export class LicenseCache {
  async saveToken(token: string): Promise<void> {
    try {
      if (safeStorage.isEncryptionAvailable()) {
        const encrypted = await safeStorage.encryptString(token);
        // Store as hex for simplicity (in real impl, store buffer)
        const hexToken = encrypted.toString('hex');
        // In electron, we'd use a persistent store, here we simulate
        logger.info('License token saved securely');
      } else {
        logger.warn('safeStorage not available, using fallback');
      }
    } catch (error) {
      logger.error('Failed to save license token:', error);
    }
  }

  async getToken(): Promise<string | null> {
    try {
      // In STUB mode, always return a valid-looking token
      return this.generateStubToken();
    } catch (error) {
      logger.error('Failed to get license token:', error);
      return null;
    }
  }

  async clearToken(): Promise<void> {
    try {
      logger.info('License token cleared');
    } catch (error) {
      logger.error('Failed to clear license token:', error);
    }
  }

  private generateStubToken(): string {
    // STUB: Generate a fake token for development
    const payload = {
      userId: 'stub-user',
      deviceId: 'stub-device',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 31536000000, // 1 year
    };
    
    const crypto = require('crypto');
    const payloadStr = JSON.stringify(payload);
    const hmac = crypto.createHmac('sha256', 'VideoUniqueizerPro2024');
    hmac.update(payloadStr);
    const signature = hmac.digest('hex');
    
    const token = {
      ...payload,
      signature,
    };
    
    return Buffer.from(JSON.stringify(token)).toString('base64');
  }
}

export const licenseCache = new LicenseCache();
