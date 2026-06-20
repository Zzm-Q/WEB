import { create } from 'zustand';
import { userStore } from './user';
import { plantStore } from './plant';
import { careStore } from './care';
import { aiStore } from './ai';
import { appStore } from './app';

export const useStore = create<any>((set: any, get: any) => ({
  ...userStore(set, get),
  ...plantStore(set, get),
  ...careStore(set, get),
  ...aiStore(set, get),
  ...appStore(set, get),
}));
