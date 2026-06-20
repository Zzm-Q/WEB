import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/error.js';

function today() { return new Date().toISOString().split('T')[0]; }

export const checkinService = {
  async checkin(userId: string) {
    const td = today();
    const existing = await prisma.checkIn.findFirst({ where: { userId, date: td } });
    if (existing) throw new AppError('今天已签到', 400);

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const last = await prisma.checkIn.findFirst({ where: { userId }, orderBy: { date: 'desc' } });
    const streak = (last && last.date === yesterday) ? last.streak + 1 : 1;

    const ci = await prisma.checkIn.create({ data: { userId, date: td, streak } });
    return { id: ci.id, date: ci.date, streak: ci.streak, checkedIn: true };
  },

  async status(userId: string) {
    const td = today();
    const todayCheck = await prisma.checkIn.findFirst({ where: { userId, date: td } });
    const all = await prisma.checkIn.findMany({ where: { userId }, orderBy: { date: 'desc' }, take: 365 });
    const currentStreak = all.length > 0 ? all[0].streak : 0;

    // 本月签到日期
    const now = new Date();
    const monthStart = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    const monthChecks = all.filter(c => c.date.startsWith(monthStart)).map(c => c.date);

    // 总签到天数
    const totalDays = all.length;

    return {
      checkedIn: !!todayCheck,
      streak: todayCheck ? todayCheck.streak : currentStreak,
      totalDays,
      monthChecks,
      recent: all.slice(0, 7).map(c => ({ date: c.date, streak: c.streak })),
    };
  },
};
