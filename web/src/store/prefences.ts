import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface PreferencesState {
  compactCatalog: boolean;
  hydrated: boolean;

  setCompactCatalog: (value: boolean) => void;
  setHydrated: (value: boolean) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      compactCatalog: false,
      hydrated: false,

      setCompactCatalog: (compactCatalog) => set({ compactCatalog }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: 'music-player-preferences',
      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        compactCatalog: state.compactCatalog,
      }),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
