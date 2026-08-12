import type { LicenseData } from '@video-uniqueizer/shared-types';

/**
 * License Client - STUB MODE
 * 
 * This is a placeholder for future HTTP client implementation.
 * In production, this would communicate with the license server.
 * Currently operates in STUB mode (always returns success).
 */

interface ActivateRequest {
  token: string;
  hwid: string;
  version: string;
}

interface ActivateResponse {
  success: boolean;
  message?: string;
  license?: LicenseData;
}

interface ValidateRequest {
  token: string;
  hwid: string;
}

interface ValidateResponse {
  valid: boolean;
  message?: string;
  license?: LicenseData;
}

export class LicenseClient {
  private static instance: LicenseClient;
  private baseUrl: string = ''; // Would be set to API URL in production
  private apiVersion: string = 'v1';

  private constructor() {}

  static getInstance(): LicenseClient {
    if (!LicenseClient.instance) {
      LicenseClient.instance = new LicenseClient();
    }
    return LicenseClient.instance;
  }

  /**
   * Activate license via server
   * STUB MODE: Always succeeds
   */
  async activate(request: ActivateRequest): Promise<ActivateResponse> {
    // STUB MODE - simulate successful activation
    console.log('[LicenseClient STUB] Activating:', request.hwid);
    
    return {
      success: true,
      message: 'Activated successfully (STUB Mode)',
      license: {
        token: request.token,
        hwid: request.hwid,
        expiresAt: Date.now() + (365 * 24 * 60 * 60 * 1000),
        isValid: true,
        licenseType: 'personal',
        features: ['all_effects', 'no_watermark', 'presets', 'batch_processing']
      }
    };

    // PRODUCTION CODE (future):
    // try {
    //   const response = await fetch(`${this.baseUrl}/api/${this.apiVersion}/license/activate`, {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json'
    //     },
    //     body: JSON.stringify(request)
    //   });
    //   
    //   const data = await response.json();
    //   return data as ActivateResponse;
    // } catch (error) {
    //   console.error('License activation failed:', error);
    //   return {
    //     success: false,
    //     message: 'Network error'
    //   };
    // }
  }

  /**
   * Validate license via server
   * STUB MODE: Always returns valid
   */
  async validate(request: ValidateRequest): Promise<ValidateResponse> {
    // STUB MODE - simulate successful validation
    console.log('[LicenseClient STUB] Validating:', request.hwid);
    
    return {
      valid: true,
      message: 'Valid (STUB Mode)',
      license: {
        token: request.token,
        hwid: request.hwid,
        expiresAt: Date.now() + (365 * 24 * 60 * 60 * 1000),
        isValid: true,
        licenseType: 'personal',
        features: ['all_effects', 'no_watermark', 'presets', 'batch_processing']
      }
    };

    // PRODUCTION CODE (future):
    // try {
    //   const response = await fetch(`${this.baseUrl}/api/${this.apiVersion}/license/validate`, {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json'
    //     },
    //     body: JSON.stringify(request)
    //   });
    //   
    //   const data = await response.json();
    //   return data as ValidateResponse;
    // } catch (error) {
    //   console.error('License validation failed:', error);
    //   return {
    //     valid: false,
    //     message: 'Network error'
    //   };
    // }
  }

  /**
   * Get offline activation code
   * STUB MODE: Returns mock code
   */
  async getOfflineCode(hwid: string): Promise<{ success: boolean; code?: string; message?: string }> {
    // STUB MODE
    return {
      success: true,
      code: `OFFLINE-${hwid.substring(0, 8).toUpperCase()}-STUB`
    };

    // PRODUCTION CODE (future):
    // try {
    //   const response = await fetch(`${this.baseUrl}/api/${this.apiVersion}/license/offline/request`, {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json'
    //     },
    //     body: JSON.stringify({ hwid })
    //   });
    //   
    //   const data = await response.json();
    //   return data;
    // } catch (error) {
    //   return {
    //     success: false,
    //     message: 'Network error'
    //   };
    // }
  }

  /**
   * Exchange offline response for license
   * STUB MODE: Returns mock license
   */
  async exchangeOfflineCode(responseCode: string, hwid: string): Promise<ActivateResponse> {
    // STUB MODE
    return {
      success: true,
      message: 'Offline activated (STUB Mode)',
      license: {
        token: `offline_${responseCode}`,
        hwid,
        expiresAt: Date.now() + (365 * 24 * 60 * 60 * 1000),
        isValid: true,
        licenseType: 'personal',
        features: ['all_effects', 'no_watermark', 'presets', 'batch_processing']
      }
    };

    // PRODUCTION CODE (future):
    // try {
    //   const response = await fetch(`${this.baseUrl}/api/${this.apiVersion}/license/offline/activate`, {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json'
    //     },
    //     body: JSON.stringify({ responseCode, hwid })
    //   });
    //   
    //   const data = await response.json();
    //   return data as ActivateResponse;
    // } catch (error) {
    //   return {
    //     success: false,
    //     message: 'Network error'
    //   };
    // }
  }

  /**
   * Deactivate license on server
   */
  async deactivate(token: string, hwid: string): Promise<{ success: boolean; message?: string }> {
    // STUB MODE
    return {
      success: true,
      message: 'Deactivated (STUB Mode)'
    };

    // PRODUCTION CODE (future):
    // try {
    //   const response = await fetch(`${this.baseUrl}/api/${this.apiVersion}/license/deactivate`, {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json'
    //     },
    //     body: JSON.stringify({ token, hwid })
    //   });
    //   
    //   const data = await response.json();
    //   return data;
    // } catch (error) {
    //   return {
    //     success: false,
    //     message: 'Network error'
    //   };
    // }
  }
}

export const licenseClient = LicenseClient.getInstance();
