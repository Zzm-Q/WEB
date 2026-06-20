import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/error.js';

function fmt(r: any) {
  return {
    id: r.id, plantId: r.plantId, image: r.image || '',
    height: r.height, leafCount: r.leafCount,
    notes: r.notes, recordedAt: r.recordedAt.toISOString(), createdAt: r.createdAt.toISOString(),
  };
}

export const growthService = {
  async list(plantId: string) {
    const records = await prisma.growthRecord.findMany({
      where: { plantId }, orderBy: { recordedAt: 'desc' },
    });
    return records.map(fmt);
  },

  async create(plantId: string, data: any) {
    const plant = await prisma.plant.findUnique({ where: { id: plantId } });
    if (!plant) throw new AppError('植物不存在', 404);
    return fmt(await prisma.growthRecord.create({
      data: { plantId, image: data.image, height: data.height, leafCount: data.leafCount, notes: data.notes, recordedAt: data.recordedAt ? new Date(data.recordedAt) : new Date() },
    }));
  },

  async remove(id: string) {
    await prisma.growthRecord.delete({ where: { id } });
  },
};
