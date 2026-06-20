import { Router } from 'express';
import { plantCtrl } from '../controllers/plant.controller.js';
import { auth } from '../middlewares/auth.js';

const r = Router();
r.use(auth);
r.get('/', plantCtrl.list);
r.post('/', plantCtrl.create);
r.get('/:id', plantCtrl.detail);
r.put('/:id', plantCtrl.update);
r.delete('/:id', plantCtrl.remove);
r.post('/:id/water', plantCtrl.water);
r.put('/:id/health', plantCtrl.health);
export default r;
