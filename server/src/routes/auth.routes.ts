import { Router } from 'express';
import { authCtrl } from '../controllers/auth.controller.js';
import { auth } from '../middlewares/auth.js';

const r = Router();
r.post('/register', authCtrl.register);
r.post('/login', authCtrl.login);
r.post('/refresh', authCtrl.refresh);
r.post('/logout', authCtrl.logout);
r.get('/me', auth, authCtrl.me);
export default r;
