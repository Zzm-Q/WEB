import { Router } from 'express';
import { growthService } from '../services/growth.service.js';
import { auth } from '../middlewares/auth.js';

const r = Router();

/**
 * @swagger
 * /growth/{plantId}:
 *   get:
 *     tags: [Growth]
 *     summary: 获取植物的生长记录列表
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: plantId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 生长记录列表
 *   post:
 *     tags: [Growth]
 *     summary: 添加生长记录
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: plantId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *               height:
 *                 type: number
 *               leafCount:
 *                 type: integer
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: 创建成功
 */
r.get('/:plantId', auth, (req, res) => growthService.list(req.params.plantId).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));
r.post('/:plantId', auth, (req, res) => growthService.create(req.params.plantId, req.body).then(d => res.status(201).json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));
r.delete('/:id', auth, (req, res) => growthService.remove(req.params.id).then(() => res.json({ success: true })).catch(e => res.status(500).json({ success: false, message: e.message })));

export default r;
