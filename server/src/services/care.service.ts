import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/error.js';
import type { CarePlan, CareTask, CareRecord } from '@greenly/shared';

function plan(p: any): CarePlan {
  return {
    id: p.id, plantId: p.plantId, plantName: '', title: p.title,
    description: p.description || '',
    tasks: (p.tasks || []).map(task),
    progress: p.tasks?.length ? Math.round(p.tasks.filter((t:any) => t.status === 'completed').length / p.tasks.length * 100) : 0,
    createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString(),
  };
}
function task(t: any): CareTask {
  return {
    id: t.id, plantId: t.plantId, plantName: '', planId: t.planId,
    title: t.title, type: t.type, description: t.description || '',
    dueDate: t.dueDate.toISOString(), completed: t.status === 'completed',
    completedAt: t.completedAt?.toISOString(), priority: t.priority,
    createdAt: t.createdAt.toISOString(),
  };
}
function record(r: any): CareRecord {
  return {
    id: r.id, plantId: r.plantId, plantName: '',
    type: r.action, title: r.notes || '', description: r.notes || '',
    completedAt: r.createdAt.toISOString(), notes: r.notes,
    images: r.images ? JSON.parse(r.images) : [],
  };
}

export const careService = {
  // Plans
  async plans(userId: string) {
    return (await prisma.carePlan.findMany({ where: { userId }, include: { tasks: true }, orderBy: { updatedAt: 'desc' } })).map(plan);
  },
  async planById(userId: string, id: string) {
    const p = await prisma.carePlan.findUnique({ where: { id }, include: { tasks: true } });
    if (!p || p.userId !== userId) throw new AppError('计划不存在', 404);
    return plan(p);
  },
  async createPlan(userId: string, data: any) {
    const plant = await prisma.plant.findUnique({ where: { id: data.plantId } });
    if (!plant || plant.userId !== userId) throw new AppError('植物不存在', 404);
    return plan(await prisma.carePlan.create({
      data: { userId, plantId: data.plantId, title: data.title, description: data.description, scheduleType: data.scheduleType || 'weekly', scheduleData: data.scheduleData ? JSON.stringify(data.scheduleData) : undefined },
      include: { tasks: true },
    }));
  },
  async generatePlan(userId: string, plantId: string) {
    const plant = await prisma.plant.findUnique({ where: { id: plantId } });
    if (!plant || plant.userId !== userId) throw new AppError('植物不存在', 404);
    return plan(await prisma.carePlan.create({
      data: {
        userId, plantId, title: `${plant.name} 养护计划`, description: '自动生成', scheduleType: 'weekly',
        tasks: { create: [
          { userId, plantId, title: `给${plant.name}浇水`, type:'water', dueDate: new Date(Date.now() + plant.wateringFrequency * 86400000), priority:'high' },
          { userId, plantId, title: `检查${plant.name}叶片健康`, type:'other', dueDate: new Date(Date.now() + 3*86400000), priority:'medium' },
        ]},
      },
      include: { tasks: true },
    }));
  },
  async updatePlan(userId: string, id: string, data: any) {
    const p = await prisma.carePlan.findUnique({ where: { id } });
    if (!p || p.userId !== userId) throw new AppError('计划不存在', 404);
    const d: any = {};
    if (data.title) d.title = data.title;
    if (data.description !== undefined) d.description = data.description;
    if (data.scheduleData) d.scheduleData = JSON.stringify(data.scheduleData);
    return plan(await prisma.carePlan.update({ where: { id }, data: d, include: { tasks: true } }));
  },

  // Tasks
  async tasks(userId: string, q: any) {
    const where: any = { userId };
    if (q.status) where.status = q.status;
    if (q.plantId) where.plantId = q.plantId;
    return (await prisma.careTask.findMany({ where, orderBy: { dueDate: 'asc' } })).map(task);
  },
  async createTask(userId: string, data: any) {
    const plant = await prisma.plant.findUnique({ where: { id: data.plantId } });
    if (!plant || plant.userId !== userId) throw new AppError('植物不存在', 404);
    return task(await prisma.careTask.create({
      data: { userId, plantId: data.plantId, planId: data.planId, title: data.title, type: data.type||'other', description: data.description, dueDate: new Date(data.dueDate), priority: data.priority||'medium' },
    }));
  },
  async updateTask(userId: string, id: string, data: any) {
    const t = await prisma.careTask.findUnique({ where: { id } });
    if (!t || t.userId !== userId) throw new AppError('任务不存在', 404);
    return task(await prisma.careTask.update({ where: { id }, data }));
  },
  async completeTask(userId: string, id: string) {
    const t = await prisma.careTask.findUnique({ where: { id } });
    if (!t || t.userId !== userId) throw new AppError('任务不存在', 404);
    const now = new Date();
    const updated = await prisma.careTask.update({ where: { id }, data: { status:'completed', completedAt: now } });
    await prisma.careRecord.create({ data: { userId, plantId: t.plantId, taskId: t.id, action: t.type, notes: `完成: ${t.title}` } });
    return task(updated);
  },

  // Records
  async records(userId: string, plantId?: string) {
    const where: any = { userId };
    if (plantId) where.plantId = plantId;
    return (await prisma.careRecord.findMany({ where, orderBy: { createdAt: 'desc' } })).map(record);
  },
  async createRecord(userId: string, data: any) {
    const plant = await prisma.plant.findUnique({ where: { id: data.plantId } });
    if (!plant || plant.userId !== userId) throw new AppError('植物不存在', 404);
    return record(await prisma.careRecord.create({
      data: { userId, plantId: data.plantId, taskId: data.taskId, action: data.action||data.type||'other', notes: data.notes, images: data.images ? JSON.stringify(data.images) : undefined },
    }));
  },
};
