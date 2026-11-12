import { useMemo } from "react";
import { clampStartDate, journeySummary, startDateOptions } from "@/engine/planner";
import type { JourneySummary, LocalDate, QuestSelection } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { useOnboardingSession } from "@/state/onboarding";
import { toErrorCode } from "../app/toErrorCode";
import { useCurrentDate } from "../app/useCurrentDate";
import { attributeScale } from "../insight/attributeScale";
import type { OnboardingInputs } from "./useOnboardingInputs";
import { usePlanDraft } from "./usePlanDraft";

export type JourneySummaryState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode; retry(): void }
  | {
      status: "ready";
      inputs: OnboardingInputs;
      selection: readonly QuestSelection[];
      summary: JourneySummary;
      today: LocalDate;
      /** Days that can be Day 1, today first. */
      options: readonly LocalDate[];
      /** Outer ring of the attribute radar. */
      scale: number;
      select(date: LocalDate): void;
    };

type Computed = { ok: true; summary: JourneySummary } | { ok: false; errorCode: ErrorCode };

/** The draft plan with the Day 1 the person picks, kept in the session until the onboarding ends. */
export function useJourneySummary(): JourneySummaryState {
  const draft = usePlanDraft();
  const today = useCurrentDate();
  const chosen = useOnboardingSession((state) => state.startDate);
  const setStartDate = useOnboardingSession((state) => state.setStartDate);
  const ready = draft.status === "ready" ? draft : null;
  const startDate = clampStartDate(today, chosen ?? today);
  const inputs = ready?.inputs ?? null;
  const selection = ready?.selection ?? null;

  const computed = useMemo((): Computed | null => {
    if (!inputs || !selection) return null;
    try {
      return {
        ok: true,
        summary: journeySummary({
          planner: { ...inputs.planner, startDate },
          selection,
          day1: inputs.profile.day1Attributes,
        }),
      };
    } catch (error) {
      return { ok: false, errorCode: toErrorCode(error) };
    }
  }, [inputs, selection, startDate]);
  const options = useMemo(() => startDateOptions(today), [today]);

  if (draft.status !== "ready") return draft;
  if (!computed) return { status: "loading" };
  if (!computed.ok)
    return { status: "error", errorCode: computed.errorCode, retry: () => setStartDate(null) };

  const { summary } = computed;
  return {
    status: "ready",
    inputs: draft.inputs,
    selection: draft.selection,
    summary,
    today,
    options,
    scale: attributeScale({ day1: summary.day1, current: summary.day1, projection: summary.projection }),
    select: (date) => setStartDate(date === today ? null : date),
  };
}
