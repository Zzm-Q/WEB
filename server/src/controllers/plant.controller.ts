import type { Request, Response, NextFunction } from 'express';
import { plantService } from '../services/plant.service.js';

function send(res: Response, fn: () => Promise<any>, code = 200) {
  return fn().then(d => res.status(code).json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message }));
}

export const plantCtrl = {
  list: (req: Request, res: Response) => send(res, () => plantService.list(req.userId!, req.query)),
  detail: (req: Request, res: Response) => send(res, () => plantService.byId(req.userId!, req.params.id)),
  create: (req: Request, res: Response) => send(res, () => plantService.create(req.userId!, req.body), 201),
  update: (req: Request, res: Response) => send(res, () => plantService.update(req.userId!, req.params.id, req.body)),
  remove: (req: Request, res: Response) => send(res, () => plantService.remove(req.userId!, req.params.id)),
  water: (req: Request, res: Response) => send(res, () => plantService.water(req.userId!, req.params.id)),
  health: (req: Request, res: Response) => send(res, () => plantService.health(req.userId!, req.params.id, req.body.health)),
};
