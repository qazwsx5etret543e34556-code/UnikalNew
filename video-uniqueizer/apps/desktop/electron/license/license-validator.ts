import { deviceFingerprint } from './device-fingerprint.js';
import { tokenSigner } from './token-signer.js';
import { licenseCache } from './license-cache.js';
import type { LicenseData, LicenseStatus } from '@video-uniqueizer/shared-types';

/**
 * License Validator - STUB MODE
 * 
 * In STUB mode, the application is always considered activated.
 * This file contains the full architecture for real license validation
 * that can be enabled by switching STUB_MODE to false.
 */

const STUB_MODE = true; // Set to false for production with real licensing

export class LicenseValidator {
  private static instance: LicenseValidator;
  private currentHWID: string | null = null;

  private constructor() {}

  static getInstance(): LicenseValidator {
    if (!LicenseValidator.instance) {
      LicenseValidator.instance = new LicenseValidator();
    }
    return LicenseValidator.instance;
  }

  /**
   * Get current device HWID
   */
  async getHWID(): Promise<string> {
    if (this.currentHWID) return this.currentHWID;
    this.currentHWID = await deviceFingerprint.getHWID();
    return this.currentHWID;
  }

  /**
   * Check if application is activated
   * STUB MODE: Always returns true
   */
  async isActivated(): Promise<boolean> {
    if (STUB_MODE) {
      return true;
    }

    try {
      const cached = await licenseCache.get();
      
      if (!cached || !cached.isValid) {
        return false;
      }

      // Check expiration
      if (Date.now() > cached.expiresAt) {
        await licenseCache.clear();
        return false;
      }

      // Verify HWID matches
      const currentHWID = await this.getHWID();
      if (cached.hwid && cached.hwid !== currentHWID) {
        await licenseCache.clear();
        return false;
      }

      return true;
    } catch (error) {
      console.error('License validation error:', error);
      return false;
    }
  }

  /**
   * Get current license status
   */
  async getStatus(): Promise<LicenseStatus> {
    if (STUB_MODE) {
      return {
        isValid: true,
        isActivated: true,
        licenseType: 'personal',
        expiresAt: Date.now() + (365 * 24 * 60 * 60 * 1000), // 1 year from now
        features: ['all_effects', 'no_watermark', 'presets', 'batch_processing'],
        hwid: await this.getHWID(),
        message: 'Activated (STUB Mode)'
      };
    }

    try {
      const cached = await licenseCache.get();
      const hwid = await this.getHWID();

      if (!cached || !cached.isValid) {
        return {
          isValid: false,
          isActivated: false,
          licenseType: null,
          expiresAt: null,
          features: [],
          hwid,
          message: 'Not activated'
        };
      }

      if (Date.now() > cached.expiresAt) {
        await licenseCache.clear();
        return {
          isValid: false,
          isActivated: false,
          licenseType: null,
          expiresAt: null,
          features: [],
          hwid,
          message: 'License expired'
        };
      }

      if (cached.hwid && cached.hwid !== hwid) {
        return {
          isValid: false,
          isActivated: false,
          licenseType: null,
          expiresAt: null,
          features: [],
          hwid,
          message: 'Hardware mismatch'
        };
      }

      return {
        isValid: true,
        isActivated: true,
        licenseType: cached.licenseType || 'personal',
        expiresAt: cached.expiresAt,
        features: cached.features || [],
        hwid,
        message: 'Active'
      };
    } catch (error) {
      console.error('Get license status error:', error);
      return {
        isValid: false,
        isActivated: false,
        licenseType: null,
        expiresAt: null,
        features: [],
        hwid: await this.getHWID(),
        message: 'Validation error'
      };
    }
  }

  /**
   * Activate with license token
   * STUB MODE: Creates a local token and saves it
   */
  async activate(token: string): Promise<{ success: boolean; message: string }> {
    if (STUB_MODE) {
      // In stub mode, just create a valid local license
      const hwid = await this.getHWID();
      const licenseData: LicenseData = {
        token: 'stub_token_' + Date.now(),
        hwid,
        expiresAt: Date.now() + (365 * 24 * 60 * 60 * 1000), // 1 year
        isValid: true,
        licenseType: 'personal',
        features: ['all_effects', 'no_watermark', 'presets', 'batch_processing']
      };
      
      await licenseCache.save(licenseData);
      
      return {
        success: true,
        message: 'Activated successfully (STUB Mode)'
      };
    }

    try {
      // Real validation logic (for future use)
      const hwid = await this.getHWID();
      
      // Verify token signature
      const decoded = tokenSigner.verify(token);
      if (!decoded) {
        return {
          success: false,
          message: 'Invalid license token'
        };
      }

      // Check if token matches HWID
      if (!tokenSigner.matchesHWID(decoded, hwid)) {
        return {
          success: false,
          message: 'License does not match this device'
        };
      }

      // Check expiration
      if (tokenSigner.isExpired(decoded)) {
        return {
          success: false,
          message: 'License has expired'
        };
      }

      // Save valid license
      const licenseData: LicenseData = {
        token,
        hwid,
        expiresAt: decoded.expiresAt,
        isValid: true,
        licenseType: decoded.licenseType,
        features: decoded.features
      };

      await licenseCache.save(licenseData);

      return {
        success: true,
        message: 'Activated successfully'
      };
    } catch (error) {
      console.error('Activation error:', error);
      return {
        success: false,
        message: 'Activation failed'
      };
    }
  }

  /**
   * Deactivate license
   */
  async deactivate(): Promise<{ success: boolean; message: string }> {
    try {
      await licenseCache.clear();
      return {
        success: true,
        message: 'Deactivated successfully'
      };
    } catch (error) {
      console.error('Deactivation error:', error);
      return {
        success: false,
        message: 'Deactivation failed'
      };
    }
  }

  /**
   * Generate offline request code (for offline activation)
   */
  async generateOfflineRequest(): Promise<string> {
    const hwid = await this.getHWID();
    const timestamp = Date.now();
    return `VUP-OFFLINE-${hwid.substring(0, 16).toUpperCase()}-${timestamp}`;
  }

  /**
   * Apply offline response code
   */
  async applyOfflineResponse(responseCode: string): Promise<{ success: boolean; message: string }> {
    if (STUB_MODE) {
      return this.activate('offline_stub_token');
    }

    try {
      // Parse and validate response code (future implementation)
      const hwid = await this.getHWID();
      
      // Decode and verify response
      // This would contain a signed token from the server
      
      return {
        success: false,
        message: 'Offline activation not implemented in STUB mode'
      };
    } catch (error) {
      console.error('Offline response error:', error);
      return {
        success: false,
        message: 'Failed to apply response code'
      };
    }
  }
}

export const licenseValidator = LicenseValidator.getInstance();
