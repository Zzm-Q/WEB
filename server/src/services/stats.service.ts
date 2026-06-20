import prisma from '../lib/prisma.js';

export const statsService = {
  async getStats(userId: string) {
    const [plants, tasks, records] = await Promise.all([
      prisma.plant.findMany({ where: { userId } }),
      prisma.careTask.findMany({ where: { userId } }),
      prisma.careRecord.findMany({ where: { userId } }),
    ]);

    // 健康分布
    const healthDist = { healthy: 0, needs_care: 0, sick: 0 };
    plants.forEach(p => { if (p.status in healthDist) healthDist[p.status as keyof typeof healthDist]++; });

    // 养护完成率
    const completed = tasks.filter(t => t.status === 'completed').length;
    const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

    // 近30天浇水次数
    const now = new Date();
    const d30 = new Date(+now - 30 * 86400000);
    const waterActions30 = records.filter(r => r.action === 'water' && new Date(r.createdAt) >= d30).length;

    // 本月养护天数（有做任何养护动作的天数）
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const careDays = new Set(
      records.filter(r => new Date(r.createdAt) >= monthStart).map(r => new Date(r.createdAt).toDateString())
    ).size;

    // 逾期任务
    const overdue = tasks.filter(t => t.status === 'pending' && new Date(t.dueDate) < now).length;

    return {
      totalPlants: plants.length,
      totalTasks: tasks.length,
      completedTasks: completed,
      completionRate,
      waterActions30d: waterActions30,
      careDaysThisMonth: careDays,
      overdueTasks: overdue,
      healthDistribution: healthDist,
      totalRecords: records.length,
    };
  },
};
