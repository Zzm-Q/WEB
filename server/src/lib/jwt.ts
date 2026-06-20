import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function sign(payload: object, secret: string, expiresIn: string) {
  return jwt.sign(payload, secret, { expiresIn } as any);
}
export function accessToken(userId: string) {
  return sign({ userId, type: 'access' }, env.JWT_ACCESS_SECRET, '15m');
}
export function refreshToken(userId: string) {
  return sign({ userId, type: 'refresh' }, env.JWT_REFRESH_SECRET, '7d');
}
export function verifyAccess(token: string) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as { userId: string };
}
export function verifyRefresh(token: string) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as { userId: string };
}
