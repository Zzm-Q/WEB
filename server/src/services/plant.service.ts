import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/error.js';
import type { Plant, PlantCreate, Paginated } from '@greenly/shared';

function fmt(p: any): Plant {
  return {
    id: p.id, userId: p.userId, name: p.name, species: p.species,
    image: p.image || '', status: p.status, health: p.health,
    location: p.location || '', wateringFrequency: p.wateringFrequency,
    lastWatered: p.lastWatered?.toISOString() || new Date().toISOString(),
    nextWatering: p.nextWatering?.toISOString() || '',
    notes: p.notes || '', description: p.description || '',
    careLevel: p.careLevel || 'easy', lightNeeds: p.lightNeeds || 'medium', waterNeeds: p.waterNeeds || 'medium',
    temperature: p.temperatureMin != null ? { min: p.temperatureMin, max: p.temperatureMax || 30 } : undefined,
    humidity: p.humidity || undefined,
    careTips: p.careTips ? JSON.parse(p.careTips) : [],
    createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString(),
  };
}

export const plantService = {
  async list(userId: string, q: any): Promise<Paginated<Plant>> {
    const page = +q.page || 1, ps = +q.pageSize || 100;
    const where: any = { userId };
    if (q.status) where.status = q.status;
    if (q.health) where.health = q.health;
    if (q.search) where.OR = [{ name: { contains: q.search } }, { species: { contains: q.search } }];
    const [data, total] = await Promise.all([
      prisma.plant.findMany({ where, skip: (page-1)*ps, take: ps, orderBy: { updatedAt: 'desc' } }),
      prisma.plant.count({ where }),
    ]);
    return { data: data.map(fmt), total, page, pageSize: ps, totalPages: Math.ceil(total/ps) };
  },

  async byId(userId: string, id: string) {
    const p = await prisma.plant.findUnique({ where: { id } });
    if (!p || p.userId !== userId) throw new AppError('植物不存在', 404);
    return fmt(p);
  },

  async create(userId: string, d: PlantCreate) {
    const p = await prisma.plant.create({
      data: {
        userId, name: d.name, species: d.species, image: d.image,
        location: d.location, wateringFrequency: d.wateringFrequency || 7,
        notes: d.notes, description: d.description,
        careLevel: d.careLevel, lightNeeds: d.lightNeeds, waterNeeds: d.waterNeeds,
        careTips: d.careTips ? JSON.stringify(d.careTips) : undefined,
      },
    });
    return fmt(p);
  },

  async update(userId: string, id: string, d: any) {
    const old = await prisma.plant.findUnique({ where: { id } });
    if (!old || old.userId !== userId) throw new AppError('植物不存在', 404);
    const data: any = {};
    for (const k of ['name','species','image','status','health','location','wateringFrequency','notes','description','careLevel','lightNeeds','waterNeeds']) {
      if (d[k] !== undefined) data[k] = d[k];
    }
    if (d.careTips) data.careTips = JSON.stringify(d.careTips);
    return fmt(await prisma.plant.update({ where: { id }, data }));
  },

  async remove(userId: string, id: string) {
    const p = await prisma.plant.findUnique({ where: { id } });
    if (!p || p.userId !== userId) throw new AppError('植物不存在', 404);
    await prisma.plant.delete({ where: { id } });
  },

  async water(userId: string, id: string) {
    const p = await prisma.plant.findUnique({ where: { id } });
    if (!p || p.userId !== userId) throw new AppError('植物不存在', 404);
    const now = new Date();
    const next = new Date(+now + p.wateringFrequency * 86400000);
    const updated = await prisma.plant.update({ where: { id }, data: { lastWatered: now, nextWatering: next } });
    await prisma.careRecord.create({ data: { userId, plantId: id, action: 'water', notes: '浇水' } });
    return fmt(updated);
  },

  async health(userId: string, id: string, h: string) {
    const p = await prisma.plant.findUnique({ where: { id } });
    if (!p || p.userId !== userId) throw new AppError('植物不存在', 404);
    return fmt(await prisma.plant.update({ where: { id }, data: { health: h } }));
  },
};
