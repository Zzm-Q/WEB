import prisma from '../lib/prisma.js';

const ACHIEVEMENTS = [
  { type: 'streak', title: '连续养护3天', desc: '连续3天完成养护任务', icon: '🔥', days: 3 },
  { type: 'streak', title: '连续养护7天', desc: '一周不间断养护', icon: '⭐', days: 7 },
  { type: 'streak', title: '连续养护30天', desc: '养护已成为习惯', icon: '👑', days: 30 },
  { type: 'count', title: '养护5次', desc: '累计完成5次养护', icon: '🌱', count: 5 },
  { type: 'count', title: '养护20次', desc: '经验丰富的园丁', icon: '🌿', count: 20 },
  { type: 'count', title: '养护50次', desc: '植物养护大师', icon: '🌳', count: 50 },
  { type: 'milestone', title: '首个植物', desc: '添加了第一株植物', icon: '🎉', plants: 1 },
  { type: 'milestone', title: '迷你花园', desc: '拥有5株植物', icon: '🌺', plants: 5 },
  { type: 'milestone', title: '植物收藏家', desc: '拥有10株植物', icon: '🏆', plants: 10 },
  { type: 'special', title: '首次发帖', desc: '在社区发布了第一个帖子', icon: '📝', posts: 1 },
  { type: 'special', title: '社区活跃', desc: '发布了5个帖子', icon: '💬', posts: 5 },
  { type: 'special', title: 'AI 探索者', desc: '首次使用 AI 识别植物', icon: '🤖', aiRecognize: 1 },
];

export const achievementService = {
  async checkAndGrant(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { plants: true, careRecords: true, posts: true },
    });
    if (!user) return [];

    const existing = await prisma.achievement.findMany({ where: { userId } });
    const existingTypes = new Set(existing.map(a => a.type + '_' + a.title));
    const plants = user.plants.length;
    const records = user.careRecords.length;
    const posts = user.posts.length;

    // 计算连续养护天数
    const dates = [...new Set(user.careRecords.map(r => new Date(r.createdAt).toDateString()))].sort().reverse();
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < dates.length; i++) {
      const d = new Date(dates[i]);
      const expected = new Date(now);
      expected.setDate(expected.getDate() - i);
      if (d.toDateString() === expected.toDateString()) streak++;
      else break;
    }

    const newAchievements: any[] = [];

    for (const def of ACHIEVEMENTS) {
      if (existingTypes.has(def.type + '_' + def.title)) continue;
      let earned = false;
      if (def.days && streak >= def.days) earned = true;
      if (def.count && records >= def.count) earned = true;
      if (def.plants && plants >= def.plants) earned = true;
      if (def.posts && posts >= def.posts) earned = true;
      if (earned) {
        const a = await prisma.achievement.create({
          data: { userId, type: def.type, title: def.title, desc: def.desc, icon: def.icon },
        });
        newAchievements.push(a);
      }
    }

    return { achievements: existing.concat(newAchievements).map(a => ({ id: a.id, type: a.type, title: a.title, desc: a.desc, icon: a.icon, unlockedAt: a.unlockedAt.toISOString() })), streak, totalPlants: plants, totalRecords: records, totalPosts: posts };
  },

  async getUserAchievements(userId: string) {
    const result = await achievementService.checkAndGrant(userId);
    return result;
  },
};
