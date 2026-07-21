import { create } from "zustand";

/**
 * État UI léger et non persistant : ouverture de panneaux et de surfaces
 * transverses. Rien de métier ici — les données serveur vivent dans TanStack
 * Query, les filtres dans leur propre store.
 */
type UiState = {
  commandMenuOpen: boolean;
  setCommandMenuOpen: (open: boolean) => void;
  toggleCommandMenu: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  commandMenuOpen: false,
  setCommandMenuOpen: (open) => set({ commandMenuOpen: open }),
  toggleCommandMenu: () =>
    set((state) => ({ commandMenuOpen: !state.commandMenuOpen })),
}));
