import { useCallback, useEffect, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import {
  applyShortcut,
  bodyAnswerOf,
  chooseBodyActivity,
  findQuestion,
  isAnswerValid,
  isBodyMeasureValid,
  matchingShortcut,
  nextQuestion,
  previousQuestion,
  type Question,
  questionProgress,
  resumeQuestion,
  setBodyMeasure,
  toggleOption,
} from "@/engine/questionnaire";
import type { Answers, BodyMeasure, QuestionId, QuestionProgress } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { useOnboardingSession } from "@/state/onboarding";
import { toErrorCode } from "../app/toErrorCode";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; answers: Answers; cursor: QuestionId }
  | { status: "error"; errorCode: ErrorCode };

export type ContinueResult = "moved" | "finished" | "failed";

export interface QuestionnaireStep {
  question: Question;
  value: unknown;
  progress: QuestionProgress;
  canGoBack: boolean;
  canContinue: boolean;
  /** The shortcut whose options are exactly the current selection; null when none matches. */
  activeShortcut: string | null;
  /** Height or weight typed outside the accepted range; always false outside the body question. */
  measureInvalid: Readonly<Record<BodyMeasure, boolean>>;
}

export interface Questionnaire {
  status: LoadState["status"];
  loadErrorCode: ErrorCode | null;
  step: QuestionnaireStep | null;
  isSaving: boolean;
  saveErrorCode: ErrorCode | null;
  choose(option: string | number): void;
  /** Replaces the whole selection of the current question with the shortcut's options. */
  chooseShortcut(shortcutId: string): void;
  /** Height or weight of the body question; null clears the field. */
  setMeasure(field: BodyMeasure, value: number | null): void;
  /** Saves the draft and moves on; "finished" after the last visible question. */
  next(): Promise<ContinueResult>;
  back(): Promise<void>;
  retry(): void;
}

function withAnswer(answers: Answers, question: Question, option: string | number): Answers {
  const current = answers[question.id];
  let value: unknown = option;
  if (question.kind === "multiple" && typeof option === "string") {
    value = toggleOption(question, Array.isArray(current) ? current : [], option);
  }
  if (question.kind === "body" && typeof option === "string") {
    value = chooseBodyActivity(question, current, option);
  }
  return { ...answers, [question.id]: value };
}

const NO_INVALID_MEASURE = { heightCm: false, weightKg: false } as const;

function measureInvalidOf(question: Question, value: unknown): Readonly<Record<BodyMeasure, boolean>> {
  if (question.kind !== "body") return NO_INVALID_MEASURE;
  const answer = bodyAnswerOf(value);
  return {
    heightCm: !isBodyMeasureValid(question, "heightCm", answer.heightCm ?? null),
    weightKg: !isBodyMeasureValid(question, "weightKg", answer.weightKg ?? null),
  };
}

function activeShortcutOf(question: Question, value: unknown): string | null {
  if (question.kind !== "multiple") return null;
  return matchingShortcut(question, Array.isArray(value) ? value : []);
}

export function useQuestionnaire(): Questionnaire {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [isSaving, setIsSaving] = useState(false);
  const [saveErrorCode, setSaveErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  const load = useCallback(() => {
    setState({ status: "loading" });
    openDatabase()
      .then((db) => new AnswersRepository(db).getDraft())
      .then(
        (draft) => {
          const answers = draft ?? {};
          setState({ status: "ready", answers, cursor: resumeQuestion(answers) });
        },
        (error: unknown) => setState({ status: "error", errorCode: toErrorCode(error) }),
      );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const ready = state.status === "ready" ? state : null;
  const question = ready ? findQuestion(ready.cursor) : undefined;
  const step: QuestionnaireStep | null =
    ready && question
      ? {
          question,
          value: ready.answers[question.id],
          progress: questionProgress(ready.answers, question.id),
          canGoBack: previousQuestion(ready.answers, question.id) !== null,
          canContinue: isAnswerValid(question, ready.answers[question.id]),
          activeShortcut: activeShortcutOf(question, ready.answers[question.id]),
          measureInvalid: measureInvalidOf(question, ready.answers[question.id]),
        }
      : null;

  function choose(option: string | number): void {
    if (!ready || !question || savingRef.current) return;
    setSaveErrorCode(null);
    setState({ ...ready, answers: withAnswer(ready.answers, question, option) });
  }

  function chooseShortcut(shortcutId: string): void {
    if (!ready || question?.kind !== "multiple" || savingRef.current) return;
    setSaveErrorCode(null);
    setState({ ...ready, answers: { ...ready.answers, [question.id]: applyShortcut(question, shortcutId) } });
  }

  function setMeasure(field: BodyMeasure, value: number | null): void {
    if (!ready || question?.kind !== "body" || savingRef.current) return;
    setSaveErrorCode(null);
    const answer = setBodyMeasure(ready.answers[question.id], field, value);
    setState({ ...ready, answers: { ...ready.answers, [question.id]: answer } });
  }

  async function saveDraft(answers: Answers): Promise<boolean> {
    savingRef.current = true;
    setIsSaving(true);
    setSaveErrorCode(null);
    try {
      const db = await openDatabase();
      await new AnswersRepository(db).saveDraft(answers, new Date());
      // Changed answers can invalidate quests picked in review, so the edited plan starts over.
      useOnboardingSession.getState().setSelection(null);
      return true;
    } catch (error) {
      setSaveErrorCode(toErrorCode(error));
      return false;
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  async function next(): Promise<ContinueResult> {
    if (!ready || !step?.canContinue || savingRef.current) return "failed";
    if (!(await saveDraft(ready.answers))) return "failed";
    const following = nextQuestion(ready.answers, ready.cursor);
    if (!following) return "finished";
    setState({ ...ready, cursor: following });
    return "moved";
  }

  async function back(): Promise<void> {
    if (!ready || savingRef.current) return;
    const previous = previousQuestion(ready.answers, ready.cursor);
    if (!previous) return;
    if (await saveDraft(ready.answers)) setState({ ...ready, cursor: previous });
  }

  return {
    status: state.status,
    loadErrorCode: state.status === "error" ? state.errorCode : null,
    step,
    isSaving,
    saveErrorCode,
    choose,
    chooseShortcut,
    setMeasure,
    next,
    back,
    retry: load,
  };
}
