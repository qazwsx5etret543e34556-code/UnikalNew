/**
 * License System Types
 */

export interface LicenseToken {
  userId: string;
  deviceId: string;
  hwid: string;
  issuedAt: number;
  expiresAt: number;
  signature: string;
  plan: LicensePlan;
}

export type LicensePlan = 'trial' | 'basic' | 'pro' | 'enterprise';

export interface LicenseStatus {
  isActivated: boolean;
  plan: LicensePlan;
  expiresAt?: number;
  daysRemaining?: number;
  features: LicenseFeatures;
}

export interface LicenseFeatures {
  maxConcurrentEncodes: number;
  maxVideoDuration: number; // in seconds
  watermarkRemoval: boolean;
  prioritySupport: boolean;
  advancedEffects: boolean;
  batchProcessing: boolean;
}

export interface DeviceFingerprint {
  machineGuid: string;
  macAddress: string;
  volumeSerial: string;
  hostname: string;
  combined: string;
}

export interface LicenseValidationResult {
  isValid: boolean;
  error?: string;
  status?: LicenseStatus;
}

export const DEFAULT_FEATURES: Record<LicensePlan, LicenseFeatures> = {
  trial: {
    maxConcurrentEncodes: 1,
    maxVideoDuration: 300, // 5 minutes
    watermarkRemoval: false,
    prioritySupport: false,
    advancedEffects: false,
    batchProcessing: false,
  },
  basic: {
    maxConcurrentEncodes: 2,
    maxVideoDuration: 1800, // 30 minutes
    watermarkRemoval: true,
    prioritySupport: false,
    advancedEffects: false,
    batchProcessing: true,
  },
  pro: {
    maxConcurrentEncodes: 4,
    maxVideoDuration: 7200, // 2 hours
    watermarkRemoval: true,
    prioritySupport: true,
    advancedEffects: true,
    batchProcessing: true,
  },
  enterprise: {
    maxConcurrentEncodes: 10,
    maxVideoDuration: -1, // unlimited
    watermarkRemoval: true,
    prioritySupport: true,
    advancedEffects: true,
    batchProcessing: true,
  },
};

// STUB MODE - Always activated for demo
export const STUB_LICENSE_STATUS: LicenseStatus = {
  isActivated: true,
  plan: 'pro',
  expiresAt: Date.now() + 31536000000, // 1 year from now
  daysRemaining: 365,
  features: DEFAULT_FEATURES.pro,
};
