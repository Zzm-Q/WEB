import { api } from '../utils/request';
import type { CarePlan, CareTask, CareRecord } from '@greenly/shared';

export const careApi = {
  plans: () => api.get<{ success: boolean; data: CarePlan[] }>('/care/plans').then(r => r.data!),
  planById: (id: string) => api.get<{ success: boolean; data: CarePlan }>(`/care/plans/${id}`).then(r => r.data!),
  createPlan: (d: any) => api.post<{ success: boolean; data: CarePlan }>('/care/plans', d).then(r => r.data!),
  generatePlan: (plantId: string) => api.post<{ success: boolean; data: CarePlan }>('/care/plans/generate', { plantId }).then(r => r.data!),
  updatePlan: (id: string, d: any) => api.put<{ success: boolean; data: CarePlan }>(`/care/plans/${id}`, d).then(r => r.data!),
  tasks: (params?: any) => api.get<{ success: boolean; data: CareTask[] }>('/care/tasks', { params }).then(r => r.data!),
  createTask: (d: any) => api.post<{ success: boolean; data: CareTask }>('/care/tasks', d).then(r => r.data!),
  updateTask: (id: string, d: any) => api.put<{ success: boolean; data: CareTask }>(`/care/tasks/${id}`, d).then(r => r.data!),
  completeTask: (id: string) => api.put<{ success: boolean; data: CareTask }>(`/care/tasks/${id}/complete`).then(r => r.data!),
  records: (plantId?: string) => api.get<{ success: boolean; data: CareRecord[] }>('/care/records', { params: { plantId } }).then(r => r.data!),
  createRecord: (d: any) => api.post<{ success: boolean; data: CareRecord }>('/care/records', d).then(r => r.data!),
};
