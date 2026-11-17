import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { OnboardingRepository } from "@/data/repositories/OnboardingRepository";
import { clampStartDate, composePlan } from "@/engine/planner";
import { pruneHiddenAnswers } from "@/engine/questionnaire";
import type { LocalDate, QuestSelection } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";
import { requestReminderSync } from "../reminders/syncReminders";
import type { OnboardingInputs } from "./useOnboardingInputs";

export interface ConfirmOnboarding {
  isSaving: boolean;
  errorCode: ErrorCode | null;
  /** Resolves true once everything is saved; a second tap while saving does nothing. */
  confirm(
    inputs: OnboardingInputs,
    selection: readonly QuestSelection[],
    startDate: LocalDate,
  ): Promise<boolean>;
}

export function useConfirmOnboarding(): ConfirmOnboarding {
  const [isSaving, setIsSaving] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  async function confirm(
    inputs: OnboardingInputs,
    selection: readonly QuestSelection[],
    startDate: LocalDate,
  ): Promise<boolean> {
    if (savingRef.current) return false;
    savingRef.current = true;
    setIsSaving(true);
    setErrorCode(null);
    let saved = false;
    try {
      const now = new Date();
      // A start picked before midnight may be in the past by now; it moves to today.
      const plan = composePlan(
        { ...inputs.planner, startDate: clampStartDate(toLocalDate(now), startDate) },
        selection,
      );
      const db = await openDatabase();
      await new OnboardingRepository(db).complete(
        {
          answers: pruneHiddenAnswers(inputs.answers),
          profile: inputs.profile,
          baseline: inputs.baseline,
          healthSource: inputs.healthSource,
          plan,
        },
        now,
      );
      saved = true;
      void requestReminderSync();
    } catch (error) {
      setErrorCode(toErrorCode(error));
    }
    // After a successful save the button stays locked: the screen is about to leave the onboarding.
    if (!saved) {
      savingRef.current = false;
      setIsSaving(false);
    }
    return saved;
  }

  return { isSaving, errorCode, confirm };
}
