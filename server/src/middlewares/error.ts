import type { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(message: string, public code: number = 400) { super(message) }
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error('[ERR]', err.message);
  const code = err instanceof AppError ? err.code : 500;
  res.status(code).json({ success: false, message: err.message });
}
