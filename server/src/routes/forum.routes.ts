import { Router } from 'express';
import { forumService } from '../services/forum.service.js';
import { auth } from '../middlewares/auth.js';

const r = Router();

/**
 * @swagger
 * /forum/posts:
 *   get:
 *     tags: [Forum]
 *     summary: 获取帖子列表
 *     parameters:
 *       - in: query; name: page; schema: { type: integer }
 *       - in: query; name: tag; schema: { type: string }; description: all|care|share|question|other
 *       - in: query; name: sort; schema: { type: string }; description: latest|hot
 *     responses: { 200: { description: 成功 } }
 *   post:
 *     tags: [Forum]
 *     summary: 发布帖子
 *     security: [{ bearerAuth: [] }]
 *     requestBody: { content: { application/json: { schema: { type: object; properties: { title: { type: string }; content: { type: string }; tag: { type: string }; images: { type: array; items: { type: string } } } } } } }
 *     responses: { 201: { description: 发布成功 } }
 */
r.get('/posts', (req, res) => forumService.getPosts(req.query).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));
r.post('/posts', auth, (req, res) => forumService.createPost(req.userId!, req.body).then(d => res.status(201).json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));

/**
 * @swagger
 * /forum/posts/{id}:
 *   get:
 *     tags: [Forum]
 *     summary: 获取帖子详情（含评论）
 *     parameters:
 *       - in: path; name: id; required: true; schema: { type: string }
 *     responses: { 200: { description: 成功 } }
 *   delete:
 *     tags: [Forum]
 *     summary: 删除帖子
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path; name: id; required: true; schema: { type: string }
 *     responses: { 200: { description: 删除成功 } }
 */
r.get('/posts/:id', (req, res) => forumService.getPost(req.params.id).then(d => res.json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));
r.delete('/posts/:id', auth, (req, res) => forumService.deletePost(req.userId!, req.params.id).then(() => res.json({ success: true })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));

/**
 * @swagger
 * /forum/posts/{id}/comments:
 *   post:
 *     tags: [Forum]
 *     summary: 发表评论
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path; name: id; required: true; schema: { type: string }
 *     requestBody: { content: { application/json: { schema: { type: object; properties: { content: { type: string }; parentId: { type: string } } } } } }
 *     responses: { 201: { description: 评论成功 } }
 */
r.post('/posts/:id/comments', auth, (req, res) => forumService.addComment(req.userId!, req.params.id, req.body).then(d => res.status(201).json({ success: true, data: d })).catch(e => res.status(e.code||500).json({ success: false, message: e.message })));

/**
 * @swagger
 * /forum/posts/{id}/like:
 *   post:
 *     tags: [Forum]
 *     summary: 点赞/取消点赞帖子
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path; name: id; required: true; schema: { type: string }
 *     responses: { 200: { description: 成功 } }
 */
r.post('/posts/:id/like', auth, (req, res) => forumService.toggleLike(req.userId!, req.params.id).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));

/**
 * @swagger
 * /forum/comments/{id}/like:
 *   post:
 *     tags: [Forum]
 *     summary: 点赞评论
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path; name: id; required: true; schema: { type: string }
 *     responses: { 200: { description: 成功 } }
 */
r.post('/comments/:id/like', auth, (req, res) => forumService.toggleLike(req.userId!, undefined, req.params.id).then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, message: e.message })));

export default r;
