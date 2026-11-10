import { router } from "expo-router";
import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import type { ErrorCode } from "@/i18n/errors";
import { useReviewSession } from "@/state/review";
import { toErrorCode } from "../app/toErrorCode";

export interface RedoQuestionnaire {
  isBusy: boolean;
  errorCode: ErrorCode | null;
  /** Opens a blank questionnaire, or continues the retake already started. */
  start(): Promise<void>;
  /** Drops the answers of a retake; the current program stays as it is. */
  discard(): Promise<void>;
}

/**
 * A retake is a questionnaire draft kept while a program exists: it survives closing the app and the onboarding
 * gate lets it through. Confirming it saves a new program, which starts a new cycle with the history kept.
 */
export function useRedoQuestionnaire(onChange?: () => void): RedoQuestionnaire {
  const [isBusy, setIsBusy] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const busyRef = useRef(false);

  async function run(work: (answers: AnswersRepository) => Promise<void>): Promise<void> {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsBusy(true);
    setErrorCode(null);
    try {
      await work(new AnswersRepository(await openDatabase()));
    } catch (error) {
      setErrorCode(toErrorCode(error));
    } finally {
      busyRef.current = false;
      setIsBusy(false);
    }
  }

  const start = () =>
    run(async (answers) => {
      if ((await answers.getDraft()) === null) await answers.saveDraft({}, new Date());
      // A review "not now" of the current program must not carry over to the new one.
      useReviewSession.getState().finish();
      router.push("/questions");
    });

  const discard = () =>
    run(async (answers) => {
      await answers.deleteDraft();
      onChange?.();
    });

  return { isBusy, errorCode, start, discard };
}
