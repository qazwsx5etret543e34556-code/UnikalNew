import { createHmac } from 'crypto';

// Obfuscated secret key (in production, this would be more complex)
const SECRET_KEY = Buffer.from('76705f7365637265745f6b65795f323032345f70726f64756374696f6e', 'hex').toString('utf-8');

interface LicenseToken {
  hwid: string;
  issuedAt: number;
  expiresAt: number;
  licenseType: 'trial' | 'personal' | 'business';
  features: string[];
}

export class TokenSigner {
  private static instance: TokenSigner;

  private constructor() {}

  static getInstance(): TokenSigner {
    if (!TokenSigner.instance) {
      TokenSigner.instance = new TokenSigner();
    }
    return TokenSigner.instance;
  }

  /**
   * Sign a license token with HMAC-SHA256
   */
  sign(token: LicenseToken): string {
    const payload = JSON.stringify(token);
    const signature = createHmac('sha256', SECRET_KEY).update(payload).digest('hex');
    
    // Combine payload and signature (base64 encoded)
    const combined = `${Buffer.from(payload).toString('base64')}.${signature}`;
    return combined;
  }

  /**
   * Verify and decode a signed token
   */
  verify(signedToken: string): LicenseToken | null {
    try {
      const parts = signedToken.split('.');
      if (parts.length !== 2) {
        return null;
      }

      const [payloadBase64, signature] = parts;
      const payload = Buffer.from(payloadBase64, 'base64').toString('utf-8');
      
      // Verify signature
      const expectedSignature = createHmac('sha256', SECRET_KEY).update(payload).digest('hex');
      if (signature !== expectedSignature) {
        return null;
      }

      const token: LicenseToken = JSON.parse(payload);
      return token;
    } catch (error) {
      console.error('Token verification failed:', error);
      return null;
    }
  }

  /**
   * Create a new license token
   */
  createLicense(
    hwid: string,
    licenseType: 'trial' | 'personal' | 'business' = 'trial',
    validityDays: number = 30
  ): string {
    const now = Date.now();
    const token: LicenseToken = {
      hwid,
      issuedAt: now,
      expiresAt: now + (validityDays * 24 * 60 * 60 * 1000),
      licenseType,
      features: this.getFeaturesForType(licenseType)
    };

    return this.sign(token);
  }

  /**
   * Get features based on license type
   */
  private getFeaturesForType(type: 'trial' | 'personal' | 'business'): string[] {
    switch (type) {
      case 'trial':
        return ['basic_effects', 'watermark'];
      case 'personal':
        return ['all_effects', 'no_watermark', 'presets'];
      case 'business':
        return ['all_effects', 'no_watermark', 'presets', 'batch_processing', 'priority_support'];
      default:
        return ['basic_effects'];
    }
  }

  /**
   * Check if token is expired
   */
  isExpired(token: LicenseToken): boolean {
    return Date.now() > token.expiresAt;
  }

  /**
   * Check if token matches current HWID
   */
  matchesHWID(token: LicenseToken, hwid: string): boolean {
    return token.hwid === hwid;
  }
}

export const tokenSigner = TokenSigner.getInstance();
