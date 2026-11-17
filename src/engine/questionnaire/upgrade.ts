import { EngineError } from "../errors";
import type { Answers, QuestionId } from "../types";
import {
  FITNESS_LEVELS_V1,
  NONE_OPTION,
  PREFER_NOT_OPTION,
  TRAINING_DAYS,
  type TrainingDays,
  WEEKDAYS,
} from "./options";
import { QUESTIONNAIRE_VERSION } from "./questions";

/** Converts a stored payload of one questionnaire version into the next one. */
export type AnswersUpgrade = (answers: Readonly<Record<string, unknown>>) => Record<string, unknown>;

const BECAME_MULTIPLE_IN_V2: readonly QuestionId[] = ["B1", "C1", "C2", "D1", "F1", "H1"];

function wrapSingleAnswers(
  answers: Readonly<Record<string, unknown>>,
  ids: readonly QuestionId[],
): Record<string, unknown> {
  const upgraded: Record<string, unknown> = { ...answers };
  for (const id of ids) {
    const value = upgraded[id];
    if (typeof value === "string") upgraded[id] = [value];
  }
  return upgraded;
}

/** Version 1 asked B2 as a fitness level; version 2 asks for days a week, matched by position. */
function trainingDaysFromFitnessLevel(answers: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const levels: readonly unknown[] = FITNESS_LEVELS_V1;
  const index = levels.indexOf(answers.B2);
  const days = TRAINING_DAYS[index];
  return days === undefined ? { ...answers } : { ...answers, B2: days };
}

const v1ToV2: AnswersUpgrade = (answers) =>
  trainingDaysFromFitnessLevel(wrapSingleAnswers(answers, BECAME_MULTIPLE_IN_V2));

// Version 2 asked B2 only with the health area. No exercise days is what a missing B2 counted as, so an old
// program keeps the same training frequency in its weekly reviews.
const B2_FOR_UNANSWERED_V2: TrainingDays = "days_0";

const v2ToV3: AnswersUpgrade = (answers) =>
  answers.B2 === undefined ? { ...answers, B2: B2_FOR_UNANSWERED_V2 } : { ...answers };

// Version 3 did not ask for the practice days; a missing answer counts as every day of the week.
const v3ToV4: AnswersUpgrade = (answers) =>
  answers.S12 === undefined ? { ...answers, S12: [...WEEKDAYS] } : { ...answers };

// Version 4 asked B5 only with the health area and mixed home equipment with places. Version 5 splits it into B5
// (home) and B6 (outside); an answer hidden in version 4 never counted, so it does not count now either.
const KEPT_AT_HOME: readonly unknown[] = ["bike"];
const MOVED_TO_ACCESS: readonly unknown[] = ["gym", "pool"];

function noneIfEmpty(options: readonly unknown[]): unknown[] {
  return options.length > 0 ? [...options] : [NONE_OPTION];
}

const v4ToV5: AnswersUpgrade = (answers) => {
  const areas: readonly unknown[] = Array.isArray(answers.A2) ? answers.A2 : [];
  const previous: readonly unknown[] =
    areas.includes("health") && Array.isArray(answers.B5) ? answers.B5 : [];
  return {
    ...answers,
    B5: noneIfEmpty(previous.filter((item) => KEPT_AT_HOME.includes(item))),
    B6: noneIfEmpty(previous.filter((item) => MOVED_TO_ACCESS.includes(item))),
    // No modality and no activity level: neither changes the score nor any goal of an old program.
    B7: answers.B7 ?? [NONE_OPTION],
    B8: answers.B8 ?? { activity: PREFER_NOT_OPTION },
  };
};

/** Step n turns version n into n + 1. */
export const ANSWERS_UPGRADES: Readonly<Record<number, AnswersUpgrade>> = {
  1: v1ToV2,
  2: v2ToV3,
  3: v3ToV4,
  4: v4ToV5,
};

/**
 * Brings answers stored by an older questionnaire up to `QUESTIONNAIRE_VERSION`. It does not validate:
 * `deriveSignals` does. A version with no step up throws.
 */
export function upgradeAnswers(
  answers: Answers | Readonly<Record<string, unknown>>,
  fromVersion: number,
): Answers {
  if (!Number.isInteger(fromVersion) || fromVersion > QUESTIONNAIRE_VERSION) {
    throw new EngineError("INVALID_ANSWERS", { reason: "unknown_version" });
  }
  let upgraded: Record<string, unknown> = { ...answers };
  for (let version = fromVersion; version < QUESTIONNAIRE_VERSION; version += 1) {
    const step = ANSWERS_UPGRADES[version];
    if (!step) throw new EngineError("INVALID_ANSWERS", { reason: "unknown_version" });
    upgraded = step(upgraded);
  }
  return upgraded as Answers;
}
