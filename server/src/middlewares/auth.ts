import type { Request, Response, NextFunction } from 'express';
import { verifyAccess } from '../lib/jwt.js';

declare global { namespace Express { interface Request { userId?: string } } }

export function auth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: '请先登录' });
    return;
  }
  try {
    req.userId = verifyAccess(h.slice(7)).userId;
    next();
  } catch {
    res.status(401).json({ success: false, message: '登录已过期' });
  }
}
