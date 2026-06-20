import bcrypt from 'bcrypt';
import prisma from '../lib/prisma.js';
import { accessToken, refreshToken, verifyRefresh } from '../lib/jwt.js';
import { AppError } from '../middlewares/error.js';
import type { AuthResult, User } from '@greenly/shared';

function fmt(u: any): User {
  return {
    id: u.id, email: u.email, name: u.name,
    avatar: u.avatar || '', phone: u.phone || '',
    createdAt: u.createdAt.toISOString(), updatedAt: u.updatedAt.toISOString(),
  };
}

const T7D = 7 * 24 * 60 * 60 * 1000;

export const authService = {
  async register(email: string, password: string, name: string, phone?: string): Promise<AuthResult> {
    if (await prisma.user.findUnique({ where: { email } })) throw new AppError('邮箱已注册', 409);
    const u = await prisma.user.create({
      data: { email, passwordHash: await bcrypt.hash(password, 10), name, phone },
    });
    const at = accessToken(u.id);
    const rt = refreshToken(u.id);
    await prisma.refreshToken.create({ data: { token: rt, userId: u.id, expiresAt: new Date(Date.now() + T7D) } });
    return { user: fmt(u), accessToken: at, refreshToken: rt };
  },

  async login(email: string, password: string): Promise<AuthResult> {
    const u = await prisma.user.findUnique({ where: { email } });
    if (!u || !(await bcrypt.compare(password, u.passwordHash))) throw new AppError('邮箱或密码错误', 401);
    const at = accessToken(u.id);
    const rt = refreshToken(u.id);
    await prisma.refreshToken.create({ data: { token: rt, userId: u.id, expiresAt: new Date(Date.now() + T7D) } });
    return { user: fmt(u), accessToken: at, refreshToken: rt };
  },

  async refresh(oldRt: string) {
    let payload: { userId: string };
    try { payload = verifyRefresh(oldRt); } catch { throw new AppError('token无效', 401); }
    const stored = await prisma.refreshToken.findFirst({ where: { token: oldRt } });
    if (!stored) throw new AppError('token已失效', 401);
    await prisma.refreshToken.delete({ where: { id: stored.id } });
    const at = accessToken(payload.userId);
    const rt = refreshToken(payload.userId);
    await prisma.refreshToken.create({ data: { token: rt, userId: payload.userId, expiresAt: new Date(Date.now() + T7D) } });
    return { accessToken: at, refreshToken: rt };
  },

  async logout(token: string) {
    try { await prisma.refreshToken.deleteMany({ where: { token } }); } catch { /* ok */ }
  },

  async me(userId: string): Promise<User> {
    const u = await prisma.user.findUnique({ where: { id: userId } });
    if (!u) throw new AppError('用户不存在', 404);
    return fmt(u);
  },
};
