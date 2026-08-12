/**
 * License status types
 */
export type LicenseStatus = 'active' | 'inactive' | 'expired' | 'invalid';

/**
 * License information
 */
export interface LicenseInfo {
  isActivated: boolean;
  status: LicenseStatus;
  expiresAt?: number; // timestamp
  deviceId?: string;
  licenseKey?: string;
}

/**
 * License validation result
 */
export interface LicenseValidationResult {
  isValid: boolean;
  status: LicenseStatus;
  message?: string;
  expiresAt?: number;
}

/**
 * Device fingerprint for license binding
 */
export interface DeviceFingerprint {
  hwid: string;
  machineGuid: string;
  macAddress: string;
  volumeSerial: string;
}

/**
 * License token structure
 */
export interface LicenseToken {
  deviceId: string;
  licenseKey: string;
  issuedAt: number;
  expiresAt: number;
  signature: string;
}

/**
 * License activation request
 */
export interface LicenseActivationRequest {
  licenseKey: string;
  deviceFingerprint: DeviceFingerprint;
}

/**
 * License activation response
 */
export interface LicenseActivationResponse {
  success: boolean;
  token?: LicenseToken;
  message?: string;
}
