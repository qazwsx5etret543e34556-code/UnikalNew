import { safeStorage } from 'electron';
import { runQuery, executeQuery } from '../db/index.js';
import type { LicenseData } from '@video-uniqueizer/shared-types';

const STORAGE_KEY = 'vup_license_data';

interface CachedLicense {
  token: string;
  hwid: string;
  expiresAt: number;
  isValid: boolean;
  cachedAt: number;
}

export class LicenseCache {
  private static instance: LicenseCache;
  private cache: CachedLicense | null = null;

  private constructor() {}

  static getInstance(): LicenseCache {
    if (!LicenseCache.instance) {
      LicenseCache.instance = new LicenseCache();
    }
    return LicenseCache.instance;
  }

  /**
   * Save license to both database and safeStorage
   */
  async save(licenseData: LicenseData): Promise<void> {
    try {
      // Save to safeStorage (encrypted)
      const encrypted = safeStorage.encryptString(JSON.stringify(licenseData));
      
      // Note: In Electron, we need to handle this asynchronously in main process
      // For now, we'll store in DB as well
      const cached: CachedLicense = {
        token: licenseData.token || '',
        hwid: licenseData.hwid || '',
        expiresAt: licenseData.expiresAt || 0,
        isValid: licenseData.isValid,
        cachedAt: Date.now()
      };
      this.cache = cached;

      // Also save to database
      this.saveToDatabase(cached);
    } catch (error) {
      console.error('Failed to save license cache:', error);
      throw error;
    }
  }

  /**
   * Get license from cache or database
   */
  async get(): Promise<LicenseData | null> {
    // Check memory cache first
    if (this.cache) {
      return this.cacheToLicenseData(this.cache);
    }

    // Try database
    try {
      const results = runQuery<CachedLicense>(
        'SELECT * FROM license_cache WHERE is_valid = 1 ORDER BY cached_at DESC LIMIT 1'
      );
      
      if (results.length > 0) {
        this.cache = results[0];
        return this.cacheToLicenseData(this.cache);
      }
    } catch (error) {
      console.error('Failed to get license from database:', error);
    }

    return null;
  }

  /**
   * Clear cached license
   */
  async clear(): Promise<void> {
    this.cache = null;
    
    try {
      executeQuery('UPDATE license_cache SET is_valid = 0');
    } catch (error) {
      console.error('Failed to clear license cache:', error);
    }
  }

  /**
   * Check if cached license is still valid
   */
  isCacheValid(): boolean {
    if (!this.cache) return false;
    
    // Check if expired
    if (Date.now() > this.cache.expiresAt) {
      return false;
    }

    // Cache is valid for 24 hours max before re-validation
    const cacheAge = Date.now() - this.cache.cachedAt;
    const maxCacheAge = 24 * 60 * 60 * 1000; // 24 hours
    
    return cacheAge < maxCacheAge;
  }

  /**
   * Save to database
   */
  private saveToDatabase(cached: CachedLicense): void {
    try {
      executeQuery(`
        INSERT INTO license_cache (token, hwid, expires_at, is_valid, cached_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          token = excluded.token,
          hwid = excluded.hwid,
          expires_at = excluded.expires_at,
          is_valid = excluded.is_valid,
          cached_at = excluded.cached_at
      `, [
        cached.token,
        cached.hwid,
        cached.expiresAt,
        cached.isValid ? 1 : 0,
        cached.cachedAt
      ]);
    } catch (error) {
      console.error('Failed to save license to database:', error);
    }
  }

  /**
   * Convert cached license to LicenseData
   */
  private cacheToLicenseData(cached: CachedLicense): LicenseData {
    return {
      token: cached.token,
      hwid: cached.hwid,
      expiresAt: cached.expiresAt,
      isValid: cached.isValid && Date.now() < cached.expiresAt,
      licenseType: 'personal', // Default, would be decoded from token
      features: [] // Would be decoded from token
    };
  }
}

export const licenseCache = LicenseCache.getInstance();
