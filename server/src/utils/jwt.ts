import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config/index.js';

/**
 * 生成 Access Token
 */
export function generateAccessToken(userId: string, role: string): string {
  const options: SignOptions = { expiresIn: '2h' };
  return jwt.sign(
    { userId, role },
    config.jwtSecret,
    options
  );
}

/**
 * 生成 Refresh Token
 */
export function generateRefreshToken(userId: string): string {
  const options: SignOptions = { expiresIn: '7d' };
  return jwt.sign(
    { userId },
    config.jwtRefreshSecret,
    options
  );
}

/**
 * 验证 Access Token
 */
export function verifyAccessToken(token: string): { userId: string; role: string; iat: number; exp: number } {
  return jwt.verify(token, config.jwtSecret) as { userId: string; role: string; iat: number; exp: number };
}

/**
 * 验证 Refresh Token
 */
export function verifyRefreshToken(token: string): { userId: string; iat: number; exp: number } {
  return jwt.verify(token, config.jwtRefreshSecret) as { userId: string; iat: number; exp: number };
}
