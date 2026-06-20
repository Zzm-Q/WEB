import { Router } from 'express';
import { careCtrl } from '../controllers/care.controller.js';
import { auth } from '../middlewares/auth.js';

const r = Router();
r.use(auth);
r.get('/plans', careCtrl.plans);
r.post('/plans', careCtrl.createPlan);
r.post('/plans/generate', careCtrl.generatePlan);
r.get('/plans/:id', careCtrl.planById);
r.put('/plans/:id', careCtrl.updatePlan);
r.get('/tasks', careCtrl.tasks);
r.post('/tasks', careCtrl.createTask);
r.put('/tasks/:id', careCtrl.updateTask);
r.put('/tasks/:id/complete', careCtrl.completeTask);
r.get('/records', careCtrl.records);
r.post('/records', careCtrl.createRecord);
export default r;
