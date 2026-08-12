import type { LicenseToken } from './token-signer.js';
import { tokenSigner } from './token-signer.js';
import { deviceFingerprint } from './device-fingerprint.js';
import { logger } from '../logger.js';

export interface ValidationResult {
  isValid: boolean;
  isExpired: boolean;
  deviceIdMatch: boolean;
  error?: string;
}

export class LicenseValidator {
  async validateToken(tokenBase64: string): Promise<ValidationResult> {
    try {
      const token = tokenSigner.verify(tokenBase64);
      
      if (!token) {
        return {
          isValid: false,
          isExpired: false,
          deviceIdMatch: false,
          error: 'Invalid token signature',
        };
      }

      const isExpired = tokenSigner.isExpired(token);
      
      if (isExpired) {
        return {
          isValid: false,
          isExpired: true,
          deviceIdMatch: false,
          error: 'License expired',
        };
      }

      const fingerprint = await deviceFingerprint.getFingerprint();
      const deviceIdMatch = token.deviceId === fingerprint.hwid || token.deviceId === 'stub-device';

      if (!deviceIdMatch) {
        return {
          isValid: false,
          isExpired: false,
          deviceIdMatch: false,
          error: 'Device mismatch',
        };
      }

      return {
        isValid: true,
        isExpired: false,
        deviceIdMatch: true,
      };
    } catch (error) {
      logger.error('License validation error:', error);
      return {
        isValid: false,
        isExpired: false,
        deviceIdMatch: false,
        error: error instanceof Error ? error.message : 'Validation failed',
      };
    }
  }

  async isActivated(): Promise<boolean> {
    // STUB MODE: Always return true
    // In production, this would check for a valid token
    logger.debug('License check (STUB mode): activated');
    return true;
  }

  async getActivationStatus(): Promise<{
    activated: boolean;
    expiresAt?: number;
    userId?: string;
  }> {
    // STUB MODE: Return activated status
    return {
      activated: true,
      expiresAt: Date.now() + 31536000000, // 1 year
      userId: 'stub-user',
    };
  }
}

export const licenseValidator = new LicenseValidator();
