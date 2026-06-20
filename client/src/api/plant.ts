import { api } from '../utils/request';
import type { Plant, PlantCreate, Paginated } from '@greenly/shared';

export const plantApi = {
  list: (params?: any) => api.get<{ success: boolean; data: Paginated<Plant> }>('/plants', { params }).then(r => r.data!),
  byId: (id: string) => api.get<{ success: boolean; data: Plant }>(`/plants/${id}`).then(r => r.data!),
  create: (d: Partial<PlantCreate>) => api.post<{ success: boolean; data: Plant }>('/plants', d).then(r => r.data!),
  update: (id: string, d: any) => api.put<{ success: boolean; data: Plant }>(`/plants/${id}`, d).then(r => r.data!),
  remove: (id: string) => api.delete(`/plants/${id}`),
  water: (id: string) => api.post<{ success: boolean; data: Plant }>(`/plants/${id}/water`).then(r => r.data!),
  health: (id: string, health: string) => api.put<{ success: boolean; data: Plant }>(`/plants/${id}/health`, { health }).then(r => r.data!),
};
