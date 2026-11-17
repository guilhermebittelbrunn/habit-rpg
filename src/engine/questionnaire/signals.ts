import { AREA_WEIGHTS_BY_RANK, DAILY_MINUTES_BY_OPTION, WEEKDAY_NUMBER } from "../constants";
import { EngineError } from "../errors";
import type { Answers, BodyAnswer, QuestionId, QuestionnaireSignals } from "../types";
import { NONE_OPTION, type NoneOption, PREFER_NOT_OPTION, type RecentActivity, type Vice } from "./options";
import { findQuestion } from "./questions";
import { validateAnswers } from "./validate";
import { pruneHiddenAnswers } from "./visibility";

/** 1-based position of the option in the question's list: the "level 1–n" signal of ordinal questions. */
export function scaleLevel(question: QuestionId, option: string): number {
  const definition = findQuestion(question);
  const index = definition && definition.kind !== "scale" ? definition.options.indexOf(option) : -1;
  if (index === -1) throw new EngineError("INVALID_ANSWERS", { question, reason: "unknown_option" });
  return index + 1;
}

function required<T>(value: T | undefined, question: QuestionId): T {
  if (value === undefined) throw new EngineError("INVALID_ANSWERS", { question, reason: "missing" });
  return value;
}

function withoutNone<T extends string>(selected: readonly (T | NoneOption)[] | undefined): T[] {
  return (selected ?? []).filter((option): option is T => option !== NONE_OPTION);
}

function activityOf(body: BodyAnswer): RecentActivity | null {
  return body.activity === undefined || body.activity === PREFER_NOT_OPTION ? null : body.activity;
}

/** Vices marked in D1 or V1, without validating the other answers; empty when A2 is missing. */
export function answeredVices(answers: Answers): Vice[] {
  if (answers.A2 === undefined) return [];
  return answers.A2.includes("discipline") ? [...(answers.D1 ?? [])] : withoutNone(answers.V1);
}

export function deriveSignals(rawAnswers: Answers): QuestionnaireSignals {
  const answers = pruneHiddenAnswers(rawAnswers);
  validateAnswers(answers);

  const areas = required(answers.A2, "A2");
  const vices = areas.includes("discipline") ? [...required(answers.D1, "D1")] : withoutNone(answers.V1);
  const body = required(answers.B8, "B8");

  return {
    lifeState: required(answers.A1, "A1"),
    areas: areas.map((area, rank) => ({ area, weight: AREA_WEIGHTS_BY_RANK[rank] ?? 0 })),
    healthGoals: answers.B1 ?? [],
    trainingDays: answers.B2 ?? null,
    obstacle: answers.B3 ?? null,
    restrictions: withoutNone(answers.B4),
    equipment: [...withoutNone(answers.B5), ...withoutNone(answers.B6)],
    modalities: withoutNone(answers.B7),
    recentActivity: activityOf(body),
    heightCm: body.heightCm ?? null,
    weightKg: body.weightKg ?? null,
    mindIssues: answers.C1 ?? [],
    coping: answers.C2 ?? [],
    vices,
    relapseTrigger: answers.D2 ?? null,
    crisisPhase: answers.E1 ?? null,
    crisisNeed: answers.E2 ?? null,
    workFocuses: answers.F1 ?? [],
    socialFocus: answers.G1 ?? null,
    purposeFocuses: answers.H1 ?? [],
    sleepQuality: required(answers.S1, "S1"),
    sleepHelp: required(answers.S2, "S2"),
    wakeTarget: answers.S3 ?? null,
    diet: required(answers.S4, "S4"),
    rhythm: required(answers.S5, "S5"),
    discipline: required(answers.S6, "S6"),
    confidence: required(answers.S7, "S7"),
    challenge: required(answers.S8, "S8"),
    dailyMinutes: DAILY_MINUTES_BY_OPTION[required(answers.S9, "S9")],
    preferredTime: required(answers.S10, "S10"),
    anchors: required(answers.S11, "S11"),
    availableWeekdays: required(answers.S12, "S12")
      .map((day) => WEEKDAY_NUMBER[day])
      .sort((a, b) => a - b),
  };
}
