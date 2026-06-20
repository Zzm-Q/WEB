import { Router } from 'express';
import { deviceService } from '../services/device.service.js';
import { auth } from '../middlewares/auth.js';

const r = Router();

/**
 * @swagger
 * /devices:
 *   get:
 *     tags: [Devices]
 *     summary: 设备列表
 *     security: [{ bearerAuth: [] }]
 *     responses: { 200: { description: 设备列表 } }
 *   post:
 *     tags: [Devices]
 *     summary: 添加设备
 *     security: [{ bearerAuth: [] }]
 *     requestBody: { content: { application/json: { schema: { type: object, properties: { name: { type: string }, type: { type: string }, location: { type: string }, model: { type: string }, params: { type: object } } } } } }
 *     responses: { 201: { description: 创建成功 } }
 */
r.get('/', auth, (req, res) => deviceService.list(req.userId!).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));
r.post('/', auth, (req, res) => deviceService.create(req.userId!, req.body).then(d => res.status(201).json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));
r.get('/:id', auth, (req, res) => deviceService.byId(req.userId!, req.params.id).then(d => res.json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));
r.put('/:id', auth, (req, res) => deviceService.update(req.userId!, req.params.id, req.body).then(d => res.json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));
r.delete('/:id', auth, (req, res) => deviceService.remove(req.userId!, req.params.id).then(() => res.json({ success: true })).catch(e => res.status(500).json({ success: false, message: e.message })));

export default r;
