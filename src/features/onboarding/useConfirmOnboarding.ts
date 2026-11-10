import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { OnboardingRepository } from "@/data/repositories/OnboardingRepository";
import { composePlan } from "@/engine/planner";
import { pruneHiddenAnswers } from "@/engine/questionnaire";
import type { QuestSelection } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";
import { requestReminderSync } from "../reminders/syncReminders";
import type { OnboardingInputs } from "./useOnboardingInputs";

export interface ConfirmOnboarding {
  isSaving: boolean;
  errorCode: ErrorCode | null;
  /** Resolves true once everything is saved; a second tap while saving does nothing. */
  confirm(inputs: OnboardingInputs, selection: readonly QuestSelection[]): Promise<boolean>;
}

export function useConfirmOnboarding(): ConfirmOnboarding {
  const [isSaving, setIsSaving] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  async function confirm(inputs: OnboardingInputs, selection: readonly QuestSelection[]): Promise<boolean> {
    if (savingRef.current) return false;
    savingRef.current = true;
    setIsSaving(true);
    setErrorCode(null);
    let saved = false;
    try {
      const now = new Date();
      // Day 1 is the day of the confirmation, even when the review started before midnight.
      const plan = composePlan({ ...inputs.planner, startDate: toLocalDate(now) }, selection);
      const db = await openDatabase();
      await new OnboardingRepository(db).complete(
        {
          answers: pruneHiddenAnswers(inputs.answers),
          profile: inputs.profile,
          baseline: inputs.baseline,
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
