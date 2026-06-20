export const appStore = (set: any, get: any) => ({
  theme: 'light' as string,
  language: 'zh-CN' as string,
  init: () => {
    const t = localStorage.getItem('theme');
    if (t) set({ theme: t });
    const l = localStorage.getItem('language');
    if (l) set({ language: l });
  },
  setTheme: (t: string) => { localStorage.setItem('theme', t); set({ theme: t }); },
});
