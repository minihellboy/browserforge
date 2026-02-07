import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  searchQuery: string;
  favorites: string[];
  recents: string[];
  commandPaletteOpen: boolean;
  mobileMenuOpen: boolean;
  setSearchQuery: (query: string) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  addFavorite: (toolId: string) => void;
  removeFavorite: (toolId: string) => void;
  toggleFavorite: (toolId: string) => void;
  addRecent: (toolId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      searchQuery: "",
      favorites: [],
      recents: [],
      commandPaletteOpen: false,
      mobileMenuOpen: false,
      setSearchQuery: (query) => set({ searchQuery: query }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
      addFavorite: (toolId) =>
        set((s) => ({ favorites: [...s.favorites, toolId] })),
      removeFavorite: (toolId) =>
        set((s) => ({ favorites: s.favorites.filter((id) => id !== toolId) })),
      toggleFavorite: (toolId) => {
        const { favorites } = get();
        if (favorites.includes(toolId)) {
          set({ favorites: favorites.filter((id) => id !== toolId) });
        } else {
          set({ favorites: [...favorites, toolId] });
        }
      },
      addRecent: (toolId) =>
        set((s) => ({
          recents: [toolId, ...s.recents.filter((id) => id !== toolId)].slice(
            0,
            20
          ),
        })),
    }),
    {
      name: "browserforge-app",
      partialize: (state) => ({
        favorites: state.favorites,
        recents: state.recents,
      }),
    }
  )
);
