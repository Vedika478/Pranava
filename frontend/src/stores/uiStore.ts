import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppMode = 'citizen' | 'expert';
export type Lang = 'en' | 'hi';

interface UIState {
  appMode: AppMode;
  lang: Lang;
  setAppMode: (mode: AppMode) => void;
  toggleAppMode: () => void;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      appMode: 'citizen',
      lang: 'en',
      setAppMode: (appMode) => set({ appMode }),
      toggleAppMode: () => {
        const next = get().appMode === 'citizen' ? 'expert' : 'citizen';
        set({ appMode: next });
      },
      setLang: (lang) => set({ lang }),
      toggleLang: () => {
        const next = get().lang === 'en' ? 'hi' : 'en';
        set({ lang: next });
      },
    }),
    {
      name: 'airtraffic-ui',
      partialize: (state) => ({ appMode: state.appMode, lang: state.lang }),
    }
  )
);
