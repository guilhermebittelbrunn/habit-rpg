import { useCallback, useEffect, useMemo, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import type { PlannerInput } from "@/engine/planner";
import { buildProfile } from "@/engine/profile";
import { deriveSignals } from "@/engine/questionnaire";
import type { Answers, HealthBaselineInput, HealthDataSource, Profile } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { type HealthReading, useOnboardingSession } from "@/state/onboarding";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";
import { readHealth, toBaselineInput, toMedianWakeTime } from "./healthInput";

export interface OnboardingInputs {
  /** The draft as saved, including answers to questions now hidden. */
  answers: Answers;
  profile: Profile;
  baseline: HealthBaselineInput | null;
  healthSource: HealthDataSource | null;
  planner: PlannerInput;
}

export type OnboardingInputsState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode; retry(): void }
  | ({ status: "ready" } & OnboardingInputs);

type Loaded = { answers: Answers; reading: HealthReading | null } | { errorCode: ErrorCode };

function toInputs(answers: Answers, reading: HealthReading | null, now: Date): OnboardingInputs {
  const signals = deriveSignals(answers);
  const baseline = toBaselineInput(reading);
  const healthSource = reading?.source ?? null;
  const profile = buildProfile({ signals, baseline, healthSource });
  return {
    answers,
    profile,
    baseline,
    healthSource,
    planner: {
      signals,
      profile,
      baseline,
      healthSource,
      medianWakeTime: toMedianWakeTime(reading),
      startDate: toLocalDate(now),
    },
  };
}

/** Saved draft plus the session's health reading (or a fresh one) turned into the profile and planner input. */
export function useOnboardingInputs(): OnboardingInputsState {
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const load = useCallback(() => {
    setLoaded(null);
    const session = useOnboardingSession.getState();
    const reading =
      session.baseline === undefined
        ? readHealth(new Date()).then((result) => {
            useOnboardingSession.getState().setBaseline(result);
            return result;
          })
        : Promise.resolve(session.baseline);
    Promise.all([openDatabase().then((db) => new AnswersRepository(db).getDraft()), reading]).then(
      ([draft, health]) => setLoaded({ answers: draft ?? {}, reading: health }),
      (error: unknown) => setLoaded({ errorCode: toErrorCode(error) }),
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return useMemo((): OnboardingInputsState => {
    if (!loaded) return { status: "loading" };
    if ("errorCode" in loaded) return { status: "error", errorCode: loaded.errorCode, retry: load };
    try {
      return { status: "ready", ...toInputs(loaded.answers, loaded.reading, new Date()) };
    } catch (error) {
      return { status: "error", errorCode: toErrorCode(error), retry: load };
    }
  }, [loaded, load]);
}

const ANSWER_ERRORS: readonly ErrorCode[] = ["INVALID_ANSWERS", "INVALID_PLAN_INPUT"];

/** Errors that only going back to the questionnaire can fix; the others are worth a retry. */
export function needsAnswerReview(code: ErrorCode): boolean {
  return ANSWER_ERRORS.includes(code);
}
