import { Router } from 'express';
import { achievementService } from '../services/achievement.service.js';
import { auth } from '../middlewares/auth.js';

const r = Router();

r.get('/', auth, (req, res) => achievementService.getUserAchievements(req.userId!).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));

export default r;
