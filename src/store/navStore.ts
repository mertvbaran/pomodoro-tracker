import { create } from 'zustand'

export type Panel = 'tasks' | 'dashboard'

type NavStore = {
  activePanel: Panel | null
  open: (panel: Panel) => void
  close: () => void
}

export const useNavStore = create<NavStore>((set) => ({
  activePanel: null,
  open: (panel) => set({ activePanel: panel }),
  close: () => set({ activePanel: null }),
}))
