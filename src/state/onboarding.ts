import { create } from "zustand";
import type { QuestSelection } from "@/engine/types";
import type { HealthBaseline } from "@/health/types";

/** The two health windows the onboarding reads: activity and sleep average, and the wake-time median. */
export interface HealthReading {
  window: HealthBaseline;
  sleepWindow: HealthBaseline;
}

interface OnboardingSessionState {
  /** undefined: not read in this session; null: the read failed. */
  baseline: HealthReading | null | undefined;
  /** The plan edited in review; null means the suggested plan. */
  selection: readonly QuestSelection[] | null;
  setBaseline(baseline: HealthReading | null): void;
  setSelection(selection: readonly QuestSelection[] | null): void;
  reset(): void;
}

export const useOnboardingSession = create<OnboardingSessionState>()((set) => ({
  baseline: undefined,
  selection: null,
  setBaseline: (baseline) => set({ baseline }),
  setSelection: (selection) => set({ selection }),
  reset: () => set({ baseline: undefined, selection: null }),
}));
