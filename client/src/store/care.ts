import { careApi } from '../api/care';
import type { CarePlan, CareTask, CareRecord } from '@greenly/shared';

export const careStore = (set: any, get: any) => ({
  plans: [] as CarePlan[],
  tasks: [] as CareTask[],
  records: [] as CareRecord[],
  loading: false,

  fetchAll: async () => {
    set({ loading: true });
    try {
      const [p, t, r] = await Promise.all([careApi.plans(), careApi.tasks(), careApi.records()]);
      set({ plans: p, tasks: t, records: r, loading: false });
    } catch (e) { set({ loading: false }); }
  },

  addTask: async (d: any) => {
    const t = await careApi.createTask(d);
    set((s: any) => ({ tasks: [...s.tasks, t] }));
    return { success: true, data: t };
  },

  completeTask: async (id: string) => {
    const t = await careApi.completeTask(id);
    set((s: any) => ({ tasks: s.tasks.map((x: CareTask) => x.id === id ? t : x) }));
    return { success: true };
  },

  deleteTask: async (id: string) => {
    set((s: any) => ({ tasks: s.tasks.filter((x: CareTask) => x.id !== id) }));
    return { success: true };
  },

  generatePlan: async (plantId: string) => {
    const p = await careApi.generatePlan(plantId);
    set((s: any) => ({ plans: [...s.plans, p] }));
    return p;
  },

  addRecord: async (d: any) => {
    const r = await careApi.createRecord(d);
    set((s: any) => ({ records: [...s.records, r] }));
    return { success: true, data: r };
  },

  todayTasks: () => {
    const now = new Date().toISOString().split('T')[0];
    return get().tasks.filter((t: CareTask) => t.dueDate.split('T')[0] === now && !t.completed);
  },

  overdueTasks: () => {
    const now = new Date();
    return get().tasks.filter((t: CareTask) => new Date(t.dueDate) < now && !t.completed);
  },
});
