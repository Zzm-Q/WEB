import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/error.js';

function post(p: any) {
  return {
    id: p.id, userId: p.userId,
    author: { id: p.user.id, name: p.user.name, avatar: p.user.avatar || '' },
    title: p.title, content: p.content,
    images: p.images ? JSON.parse(p.images) : [],
    tag: p.tag, likeCount: p.likeCount, commentCount: p.commentCount,
    createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString(),
  };
}

function comment(c: any) {
  return {
    id: c.id, postId: c.postId,
    author: { id: c.user.id, name: c.user.name, avatar: c.user.avatar || '' },
    content: c.content, parentId: c.parentId, likeCount: c.likeCount,
    createdAt: c.createdAt.toISOString(),
  };
}

export const forumService = {
  async getPosts(q: any) {
    const page = +q.page || 1, ps = +q.pageSize || 20;
    const where: any = {};
    if (q.tag && q.tag !== 'all') where.tag = q.tag;
    const orderBy: any = q.sort === 'hot' ? { likeCount: 'desc' } : { createdAt: 'desc' };
    const [data, total] = await Promise.all([
      prisma.post.findMany({ where, skip: (page-1)*ps, take: ps, orderBy, include: { user: { select: { id: true, name: true, avatar: true } } } }),
      prisma.post.count({ where }),
    ]);
    return { data: data.map(post), total, page, pageSize: ps, totalPages: Math.ceil(total/ps) };
  },

  async getPost(id: string) {
    const p = await prisma.post.findUnique({ where: { id }, include: { user: { select: { id: true, name: true, avatar: true } } } });
    if (!p) throw new AppError('帖子不存在', 404);
    const comments = await prisma.comment.findMany({
      where: { postId: id, parentId: null },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: { user: { select: { id: true, name: true, avatar: true } } },
        },
      },
    });
    return { ...post(p), comments: comments.map(c => ({ ...comment(c), replies: c.replies.map(comment) })) };
  },

  async createPost(userId: string, data: any) {
    const p = await prisma.post.create({
      data: { userId, title: data.title, content: data.content, tag: data.tag || 'other', images: data.images ? JSON.stringify(data.images) : undefined },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    return post(p);
  },

  async deletePost(userId: string, id: string) {
    const p = await prisma.post.findUnique({ where: { id } });
    if (!p) throw new AppError('帖子不存在', 404);
    if (p.userId !== userId) throw new AppError('无权删除', 403);
    await prisma.post.delete({ where: { id } });
  },

  async addComment(userId: string, postId: string, data: { content: string; parentId?: string }) {
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new AppError('帖子不存在', 404);
    const c = await prisma.comment.create({
      data: { postId, userId, content: data.content, parentId: data.parentId || null },
      include: { user: { select: { id: true, name: true, avatar: true } }, replies: { include: { user: { select: { id: true, name: true, avatar: true } } } } },
    });
    await prisma.post.update({ where: { id: postId }, data: { commentCount: { increment: 1 } } });
    return { ...comment(c), replies: c.replies.map(comment) };
  },

  async toggleLike(userId: string, postId?: string, commentId?: string) {
    const where: any = { userId };
    if (postId) where.postId = postId;
    if (commentId) where.commentId = commentId;

    const existing = await prisma.like.findFirst({ where });
    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } });
      if (postId) await prisma.post.update({ where: { id: postId }, data: { likeCount: { decrement: 1 } } });
      if (commentId) await prisma.comment.update({ where: { id: commentId }, data: { likeCount: { decrement: 1 } } });
      return { liked: false };
    } else {
      await prisma.like.create({ data: { userId, postId, commentId } });
      if (postId) await prisma.post.update({ where: { id: postId }, data: { likeCount: { increment: 1 } } });
      if (commentId) await prisma.comment.update({ where: { id: commentId }, data: { likeCount: { increment: 1 } } });
      return { liked: true };
    }
  },
};
