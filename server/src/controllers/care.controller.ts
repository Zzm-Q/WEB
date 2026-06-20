import type { Request, Response } from 'express';
import { careService } from '../services/care.service.js';

function send(res: Response, fn: () => Promise<any>, code = 200) {
  return fn().then(d => res.status(code).json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message }));
}

export const careCtrl = {
  plans: (req: Request, res: Response) => send(res, () => careService.plans(req.userId!)),
  planById: (req: Request, res: Response) => send(res, () => careService.planById(req.userId!, req.params.id)),
  createPlan: (req: Request, res: Response) => send(res, () => careService.createPlan(req.userId!, req.body), 201),
  generatePlan: (req: Request, res: Response) => send(res, () => careService.generatePlan(req.userId!, req.body.plantId), 201),
  updatePlan: (req: Request, res: Response) => send(res, () => careService.updatePlan(req.userId!, req.params.id, req.body)),
  tasks: (req: Request, res: Response) => send(res, () => careService.tasks(req.userId!, req.query)),
  createTask: (req: Request, res: Response) => send(res, () => careService.createTask(req.userId!, req.body), 201),
  updateTask: (req: Request, res: Response) => send(res, () => careService.updateTask(req.userId!, req.params.id, req.body)),
  completeTask: (req: Request, res: Response) => send(res, () => careService.completeTask(req.userId!, req.params.id)),
  records: (req: Request, res: Response) => send(res, () => careService.records(req.userId!, req.query.plantId as string)),
  createRecord: (req: Request, res: Response) => send(res, () => careService.createRecord(req.userId!, req.body), 201),
};
