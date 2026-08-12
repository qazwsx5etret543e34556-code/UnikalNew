import type { LicenseStatus } from '@video-uniqueizer/shared-types';
import { licenseValidator } from './license-validator.js';
import { licenseCache } from './license-cache.js';
import { deviceFingerprint } from './device-fingerprint.js';
import { tokenSigner } from './token-signer.js';
import { logger } from '../logger.js';

export class LicenseClient {
  async checkStatus(): Promise<LicenseStatus> {
    try {
      const activated = await licenseValidator.isActivated();
      const status = await licenseValidator.getActivationStatus();

      return {
        activated,
        expiresAt: status.expiresAt,
        userId: status.userId,
        isStub: true,
      };
    } catch (error) {
      logger.error('License status check failed:', error);
      return {
        activated: false,
        isStub: true,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async activate(token: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate token
      const result = await licenseValidator.validateToken(token);
      
      if (!result.isValid) {
        return {
          success: false,
          error: result.error,
        };
      }

      // Save token
      await licenseCache.saveToken(token);

      return { success: true };
    } catch (error) {
      logger.error('Activation failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Activation failed',
      };
    }
  }

  async deactivate(): Promise<void> {
    try {
      await licenseCache.clearToken();
      logger.info('License deactivated');
    } catch (error) {
      logger.error('Deactivation failed:', error);
    }
  }

  async getDeviceId(): Promise<string> {
    const fingerprint = await deviceFingerprint.getFingerprint();
    return fingerprint.hwid;
  }

  async generateOfflineRequest(): Promise<string> {
    const fingerprint = await deviceFingerprint.getFingerprint();
    
    const requestPayload = {
      deviceId: fingerprint.hwid,
      machineGuid: fingerprint.machineGuid,
      timestamp: Date.now(),
    };

    return Buffer.from(JSON.stringify(requestPayload)).toString('base64');
  }

  async applyOfflineResponse(responseBase64: string): Promise<{ success: boolean; error?: string }> {
    try {
      const responseStr = Buffer.from(responseBase64, 'base64').toString('utf-8');
      const responseData = JSON.parse(responseStr);

      if (!responseData.token) {
        return {
          success: false,
          error: 'Invalid offline response',
        };
      }

      return await this.activate(responseData.token);
    } catch (error) {
      logger.error('Offline activation failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Offline activation failed',
      };
    }
  }
}

export const licenseClient = new LicenseClient();
