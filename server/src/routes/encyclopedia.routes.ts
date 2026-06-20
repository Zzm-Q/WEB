import { Router } from 'express';
import { encyclopediaService } from '../services/encyclopedia.service.js';
import { auth } from '../middlewares/auth.js';

const r = Router();

/**
 * @swagger
 * /encyclopedia:
 *   get:
 *     tags: [Encyclopedia]
 *     summary: 获取植物百科列表
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: 搜索关键词
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 成功
 */
r.get('/', (req, res) => encyclopediaService.list(req.query).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));

/**
 * @swagger
 * /encyclopedia/{id}:
 *   get:
 *     tags: [Encyclopedia]
 *     summary: 获取百科详情
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 成功
 */
r.get('/:id', (req, res) => encyclopediaService.getById(req.params.id).then(d => res.json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));

/**
 * @swagger
 * /encyclopedia:
 *   post:
 *     tags: [Encyclopedia]
 *     summary: 新增百科条目（管理员）
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               species:
 *                 type: string
 *               description:
 *                 type: string
 *               careLevel:
 *                 type: string
 *               lightNeeds:
 *                 type: string
 *               waterNeeds:
 *                 type: string
 *               careTips:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: 创建成功
 */
r.post('/', auth, (req, res) => encyclopediaService.create(req.body).then(d => res.status(201).json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));

r.put('/:id', auth, (req, res) => encyclopediaService.update(req.params.id as string, req.body).then(d => res.json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));
r.delete('/:id', auth, (req, res) => encyclopediaService.remove(req.params.id as string).then(() => res.json({ success: true })).catch(e => res.status(500).json({ success: false, message: e.message })));

export default r;
