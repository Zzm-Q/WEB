import { plantApi } from '../api/plant';
import type { Plant } from '@greenly/shared';

export const plantStore = (set: any, _get: any) => ({
  plants: [] as Plant[],
  currentPlant: null as Plant | null,
  loading: false,

  fetchPlants: async () => {
    set({ loading: true });
    try {
      const r = await plantApi.list({ pageSize: 100 });
      set({ plants: r.data, loading: false });
    } catch (e) { set({ plants: [], loading: false }); }
  },

  fetchPlantById: async (id: string) => {
    try {
      const p = await plantApi.byId(id);
      set({ currentPlant: p });
      return p;
    } catch (e) { throw e; }
  },

  setCurrentPlant: (p: Plant | null) => set({ currentPlant: p }),

  addPlant: async (d: any) => {
    const p = await plantApi.create(d);
    set((s: any) => ({ plants: [...s.plants, p] }));
    return p;
  },

  updatePlant: async (id: string, d: any) => {
    const p = await plantApi.update(id, d);
    set((s: any) => ({
      plants: s.plants.map((x: Plant) => x.id === id ? p : x),
      currentPlant: s.currentPlant?.id === id ? p : s.currentPlant,
    }));
  },

  deletePlant: async (id: string) => {
    await plantApi.remove(id);
    set((s: any) => ({
      plants: s.plants.filter((x: Plant) => x.id !== id),
      currentPlant: s.currentPlant?.id === id ? null : s.currentPlant,
    }));
  },

  waterPlant: async (id: string) => {
    const p = await plantApi.water(id);
    set((s: any) => ({
      plants: s.plants.map((x: Plant) => x.id === id ? p : x),
      currentPlant: s.currentPlant?.id === id ? p : s.currentPlant,
    }));
  },

  updatePlantHealth: async (id: string, health: string) => {
    const p = await plantApi.health(id, health);
    set((s: any) => ({
      plants: s.plants.map((x: Plant) => x.id === id ? p : x),
      currentPlant: s.currentPlant?.id === id ? p : s.currentPlant,
    }));
  },
});
