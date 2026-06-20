import { Router } from 'express';
import { statsService } from '../services/stats.service.js';
import { auth } from '../middlewares/auth.js';

const r = Router();

/**
 * @swagger
 * /stats:
 *   get:
 *     tags: [Stats]
 *     summary: 获取当前用户的养护统计数据
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 统计数据，包含植物数量、完成率、健康分布等
 */
r.get('/', auth, (req, res) => statsService.getStats(req.userId!).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));

export default r;
