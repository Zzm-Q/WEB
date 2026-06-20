import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/error.js';

function fmt(e: any) {
  return {
    id: e.id, name: e.name, species: e.species, image: e.image || '',
    description: e.description, careLevel: e.careLevel,
    lightNeeds: e.lightNeeds, waterNeeds: e.waterNeeds,
    careTips: e.careTips ? JSON.parse(e.careTips) : [],
  };
}

export const encyclopediaService = {
  async list(q: any) {
    const where: any = { isPublic: true };
    if (q.search) where.OR = [{ name: { contains: q.search } }, { species: { contains: q.search } }];
    const page = +q.page || 1, ps = +q.pageSize || 50;
    const [data, total] = await Promise.all([
      prisma.plantEncyclopedia.findMany({ where, skip: (page-1)*ps, take: ps, orderBy: { name: 'asc' } }),
      prisma.plantEncyclopedia.count({ where }),
    ]);
    return { data: data.map(fmt), total, page, pageSize: ps, totalPages: Math.ceil(total/ps) };
  },

  async getById(id: string) {
    const e = await prisma.plantEncyclopedia.findUnique({ where: { id } });
    if (!e) throw new AppError('条目不存在', 404);
    return fmt(e);
  },

  async create(data: any) {
    return fmt(await prisma.plantEncyclopedia.create({
      data: { ...data, careTips: data.careTips ? JSON.stringify(data.careTips) : '[]' },
    }));
  },

  async update(id: string, data: any) {
    const e = await prisma.plantEncyclopedia.findUnique({ where: { id } });
    if (!e) throw new AppError('条目不存在', 404);
    return fmt(await prisma.plantEncyclopedia.update({ where: { id }, data }));
  },

  async remove(id: string) {
    await prisma.plantEncyclopedia.delete({ where: { id } });
  },
};
