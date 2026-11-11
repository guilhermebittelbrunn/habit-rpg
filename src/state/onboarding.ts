import { create } from "zustand";
import type { LocalDate, QuestSelection } from "@/engine/types";
import type { HealthBaseline, HealthSource } from "@/health/types";

/** The two health windows the onboarding reads: activity and sleep average, and the wake-time median. */
export interface HealthReading {
  window: HealthBaseline;
  sleepWindow: HealthBaseline;
  source: HealthSource;
}

interface OnboardingSessionState {
  /** undefined: not read in this session; null: the read failed. */
  baseline: HealthReading | null | undefined;
  /** The plan edited in review; null means the suggested plan. */
  selection: readonly QuestSelection[] | null;
  /** Day 1 picked in the journey summary; null means today. */
  startDate: LocalDate | null;
  setBaseline(baseline: HealthReading | null): void;
  setSelection(selection: readonly QuestSelection[] | null): void;
  setStartDate(startDate: LocalDate | null): void;
  reset(): void;
}

export const useOnboardingSession = create<OnboardingSessionState>()((set) => ({
  baseline: undefined,
  selection: null,
  startDate: null,
  setBaseline: (baseline) => set({ baseline }),
  setSelection: (selection) => set({ selection }),
  setStartDate: (startDate) => set({ startDate }),
  reset: () => set({ baseline: undefined, selection: null, startDate: null }),
}));
