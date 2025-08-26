import { create } from 'zustand';

interface SeasonalityState {
  selectedYear: number;
  setSelectedYear: (year: number) => void;
}

export const useSeasonalityStore = create<SeasonalityState>((set: (state: Partial<SeasonalityState>) => void) => ({
  selectedYear: new Date().getFullYear(),
  setSelectedYear: (year: number) => set({ selectedYear: year }),
}));
