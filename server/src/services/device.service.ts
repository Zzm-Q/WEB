import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/error.js';

function fmt(d: any) {
  return {
    id: d.id, userId: d.userId, name: d.name, type: d.type,
    status: d.status, location: d.location || '', model: d.model || '',
    params: d.params ? JSON.parse(d.params) : {},
    lastActive: d.lastActive?.toISOString() || null,
    createdAt: d.createdAt.toISOString(), updatedAt: d.updatedAt.toISOString(),
  };
}

export const deviceService = {
  async list(userId: string) {
    const devices = await prisma.device.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } });
    return devices.map(fmt);
  },

  async byId(userId: string, id: string) {
    const d = await prisma.device.findUnique({ where: { id } });
    if (!d || d.userId !== userId) throw new AppError('设备不存在', 404);
    return fmt(d);
  },

  async create(userId: string, data: any) {
    return fmt(await prisma.device.create({
      data: {
        userId, name: data.name, type: data.type || 'other',
        location: data.location, model: data.model,
        params: data.params ? JSON.stringify(data.params) : undefined,
        status: 'offline',
      },
    }));
  },

  async update(userId: string, id: string, data: any) {
    const d = await prisma.device.findUnique({ where: { id } });
    if (!d || d.userId !== userId) throw new AppError('设备不存在', 404);
    const update: any = {};
    for (const k of ['name','type','status','location','model']) {
      if (data[k] !== undefined) update[k] = data[k];
    }
    if (data.params) update.params = JSON.stringify(data.params);
    return fmt(await prisma.device.update({ where: { id }, data: update }));
  },

  async remove(userId: string, id: string) {
    const d = await prisma.device.findUnique({ where: { id } });
    if (!d || d.userId !== userId) throw new AppError('设备不存在', 404);
    await prisma.device.delete({ where: { id } });
  },
};
