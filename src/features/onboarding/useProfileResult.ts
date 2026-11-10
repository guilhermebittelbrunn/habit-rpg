import { PILLAR_SCALE } from "@/engine/constants";
import { PILLARS, type Pillar, type Profile } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { useOnboardingInputs } from "./useOnboardingInputs";

export interface PillarScore {
  pillar: Pillar;
  value: number;
  isFocus: boolean;
}

export type ProfileResult =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode; retry(): void }
  | { status: "ready"; profile: Profile; pillars: readonly PillarScore[]; scale: number };

export function useProfileResult(): ProfileResult {
  const inputs = useOnboardingInputs();
  if (inputs.status !== "ready") return inputs;
  const { profile } = inputs;
  return {
    status: "ready",
    profile,
    pillars: PILLARS.map((pillar) => ({
      pillar,
      value: profile.pillars[pillar],
      isFocus: pillar === profile.focus,
    })),
    scale: PILLAR_SCALE,
  };
}
