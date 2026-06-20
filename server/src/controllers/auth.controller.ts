import type { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service.js';
import { z } from 'zod';

const reg = z.object({ email: z.string().email(), password: z.string().min(8), name: z.string().min(1), phone: z.string().optional() });
const log = z.object({ email: z.string().email(), password: z.string().min(1) });

export const authCtrl = {
  register: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const d = reg.parse(req.body);
      res.status(201).json({ success: true, data: await authService.register(d.email, d.password, d.name, d.phone), message:'注册成功' });
    } catch(e) {
      if (e instanceof z.ZodError) { res.status(400).json({ success: false, message: e.errors.map(x => x.message).join('; ') }); return; }
      next(e);
    }
  },
  login: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const d = log.parse(req.body);
      res.json({ success: true, data: await authService.login(d.email, d.password), message:'登录成功' });
    } catch(e) {
      if (e instanceof z.ZodError) { res.status(400).json({ success: false, message: e.errors.map(x => x.message).join('; ') }); return; }
      next(e);
    }
  },
  refresh: async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ success: true, data: await authService.refresh(req.body.refreshToken || '') }); } catch(e) { next(e); }
  },
  logout: async (req: Request, res: Response, next: NextFunction) => {
    try { await authService.logout(req.body.refreshToken || ''); res.json({ success: true }); } catch(e) { next(e); }
  },
  me: async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ success: true, data: await authService.me(req.userId!) }); } catch(e) { next(e); }
  },
};
