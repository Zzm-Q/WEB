import { Router } from 'express';
import { checkinService } from '../services/checkin.service.js';
import { auth } from '../middlewares/auth.js';

const r = Router();

/**
 * @swagger
 * /care/checkin:
 *   post:
 *     tags: [Care]
 *     summary: 每日签到
 *     security: [{ bearerAuth: [] }]
 *     responses: { 201: { description: 签到成功 } }
 *   get:
 *     tags: [Care]
 *     summary: 签到状态
 *     security: [{ bearerAuth: [] }]
 *     responses: { 200: { description: 签到状态、连续天数、本月签到日期 } }
 */
r.post('/', auth, (req, res) => checkinService.checkin(req.userId!).then(d => res.status(201).json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));
r.get('/status', auth, (req, res) => checkinService.status(req.userId!).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));

export default r;
