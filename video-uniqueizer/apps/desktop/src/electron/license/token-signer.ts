import crypto from 'crypto';
import { safeStorage } from 'electron';
import { logger } from '../logger.js';

const OBFUSCATED_SECRET = Buffer.from('566964656f556e69717565697a657250726f32303234', 'hex').toString('utf-8');

export interface LicenseToken {
  userId: string;
  deviceId: string;
  issuedAt: number;
  expiresAt: number;
  signature: string;
}

export class TokenSigner {
  private secret: string;

  constructor() {
    this.secret = OBFUSCATED_SECRET;
  }

  sign(payload: Omit<LicenseToken, 'signature'>): string {
    const payloadStr = JSON.stringify(payload);
    const hmac = crypto.createHmac('sha256', this.secret);
    hmac.update(payloadStr);
    const signature = hmac.digest('hex');
    
    const token: LicenseToken = {
      ...payload,
      signature,
    };

    return Buffer.from(JSON.stringify(token)).toString('base64');
  }

  verify(tokenBase64: string): LicenseToken | null {
    try {
      const tokenStr = Buffer.from(tokenBase64, 'base64').toString('utf-8');
      const token: LicenseToken = JSON.parse(tokenStr);

      const payloadStr = JSON.stringify({
        userId: token.userId,
        deviceId: token.deviceId,
        issuedAt: token.issuedAt,
        expiresAt: token.expiresAt,
      });

      const hmac = crypto.createHmac('sha256', this.secret);
      hmac.update(payloadStr);
      const expectedSignature = hmac.digest('hex');

      if (token.signature !== expectedSignature) {
        logger.warn('Token signature mismatch');
        return null;
      }

      return token;
    } catch (error) {
      logger.error('Token verification failed:', error);
      return null;
    }
  }

  isExpired(token: LicenseToken): boolean {
    return Date.now() > token.expiresAt;
  }
}

export const tokenSigner = new TokenSigner();
