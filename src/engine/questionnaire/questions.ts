import {
  CONFIDENCE_MAX,
  CONFIDENCE_MIN,
  HEIGHT_CM_MAX,
  HEIGHT_CM_MIN,
  MAX_AREA_FOCUS_ANSWERS,
  MAX_AREAS,
  WEIGHT_KG_MAX,
  WEIGHT_KG_MIN,
} from "../constants";
import type { QuestionId } from "../types";
import {
  ANCHORS,
  AREAS,
  type Area,
  CHALLENGE_LEVELS,
  COPING,
  CRISIS_NEEDS,
  CRISIS_PHASES,
  DAILY_MINUTES_OPTIONS,
  DIETS,
  DISCIPLINE_LEVELS,
  HEALTH_GOALS,
  HOME_EQUIPMENT,
  LIFE_STATES,
  MIND_ISSUES,
  MODALITIES,
  NO_COPING,
  NONE_OPTION,
  type NoneOption,
  OBSTACLES,
  OUTDOOR_ACCESS,
  PREFER_NOT_OPTION,
  PREFERRED_TIMES,
  PURPOSE_FOCUSES,
  RECENT_ACTIVITIES,
  RELAPSE_TRIGGERS,
  RESTRICTIONS,
  RHYTHMS,
  SLEEP_HELP,
  SLEEP_QUALITIES,
  type SleepHelp,
  SOCIAL_FOCUSES,
  TRAINING_DAYS,
  VICES,
  WAKE_TARGETS,
  WEEKDAY_SHORTCUTS,
  WEEKDAYS,
  WORK_FOCUSES,
} from "./options";

export const QUESTIONNAIRE_VERSION = 5;

export type QuestionBlock =
  | "opening"
  | "health"
  | "mental"
  | "discipline"
  | "crisis"
  | "work"
  | "relationships"
  | "purpose"
  | "vices"
  | "base";

export type VisibilityRule =
  | { kind: "areaSelected"; anyOf: readonly Area[] }
  | { kind: "areaNotSelected"; area: Area }
  | { kind: "answerIsNot"; question: "S2"; option: SleepHelp };

interface QuestionBase {
  id: QuestionId;
  block: QuestionBlock;
  /** Absent means the question is always shown. */
  visibleWhen?: VisibilityRule;
}

/** A preset that replaces the whole selection of a multiple-choice question. */
export interface OptionShortcut {
  id: string;
  options: readonly string[];
}

export type SingleQuestion = QuestionBase & { kind: "single"; options: readonly string[] };
export type MultipleQuestion = QuestionBase & {
  kind: "multiple";
  options: readonly string[];
  minSelections: number;
  maxSelections?: number;
  ordered?: boolean;
  exclusiveOption?: NoneOption | typeof NO_COPING;
  shortcuts?: readonly OptionShortcut[];
};
export type ScaleQuestion = QuestionBase & { kind: "scale"; min: number; max: number };
export interface MeasureRange {
  min: number;
  max: number;
}
/** One activity option plus optional whole-number height and weight. */
export type BodyQuestion = QuestionBase & {
  kind: "body";
  /** Activity options; the last one is "prefer not to say". */
  options: readonly string[];
  height: MeasureRange;
  weight: MeasureRange;
};
export type Question = SingleQuestion | MultipleQuestion | ScaleQuestion | BodyQuestion;

const healthArea: VisibilityRule = { kind: "areaSelected", anyOf: ["health"] };
const mentalArea: VisibilityRule = { kind: "areaSelected", anyOf: ["mental"] };
const disciplineArea: VisibilityRule = { kind: "areaSelected", anyOf: ["discipline"] };
const crisisArea: VisibilityRule = { kind: "areaSelected", anyOf: ["crisis"] };

const areaFocus = {
  kind: "multiple",
  minSelections: 1,
  maxSelections: MAX_AREA_FOCUS_ANSWERS,
  ordered: true,
} as const;

// Conditional blocks follow the flowchart order (A, B…H, V1, then the base block from B2), not the order the areas
// were picked.
export const QUESTIONS: readonly Question[] = [
  { id: "A1", block: "opening", kind: "single", options: LIFE_STATES },
  {
    id: "A2",
    block: "opening",
    kind: "multiple",
    options: AREAS,
    minSelections: 1,
    maxSelections: MAX_AREAS,
    ordered: true,
  },
  { id: "B1", block: "health", ...areaFocus, options: HEALTH_GOALS, visibleWhen: healthArea },
  { id: "B3", block: "health", kind: "single", options: OBSTACLES, visibleWhen: healthArea },
  {
    id: "B4",
    block: "health",
    kind: "multiple",
    options: [...RESTRICTIONS, NONE_OPTION],
    minSelections: 1,
    exclusiveOption: NONE_OPTION,
    visibleWhen: healthArea,
  },
  { id: "C1", block: "mental", ...areaFocus, options: MIND_ISSUES, visibleWhen: mentalArea },
  {
    id: "C2",
    block: "mental",
    kind: "multiple",
    options: COPING,
    minSelections: 1,
    exclusiveOption: NO_COPING,
    visibleWhen: mentalArea,
  },
  {
    id: "D1",
    block: "discipline",
    kind: "multiple",
    options: VICES,
    minSelections: 1,
    ordered: true,
    visibleWhen: disciplineArea,
  },
  { id: "D2", block: "discipline", kind: "single", options: RELAPSE_TRIGGERS, visibleWhen: disciplineArea },
  { id: "E1", block: "crisis", kind: "single", options: CRISIS_PHASES, visibleWhen: crisisArea },
  { id: "E2", block: "crisis", kind: "single", options: CRISIS_NEEDS, visibleWhen: crisisArea },
  {
    id: "F1",
    block: "work",
    ...areaFocus,
    options: WORK_FOCUSES,
    visibleWhen: { kind: "areaSelected", anyOf: ["career", "study"] },
  },
  {
    id: "G1",
    block: "relationships",
    kind: "single",
    options: SOCIAL_FOCUSES,
    visibleWhen: { kind: "areaSelected", anyOf: ["relationships"] },
  },
  {
    id: "H1",
    block: "purpose",
    ...areaFocus,
    options: PURPOSE_FOCUSES,
    visibleWhen: { kind: "areaSelected", anyOf: ["purpose"] },
  },
  {
    id: "V1",
    block: "vices",
    kind: "multiple",
    options: [...VICES, NONE_OPTION],
    minSelections: 1,
    exclusiveOption: NONE_OPTION,
    visibleWhen: { kind: "areaNotSelected", area: "discipline" },
  },
  { id: "B2", block: "base", kind: "single", options: TRAINING_DAYS },
  {
    id: "B5",
    block: "base",
    kind: "multiple",
    options: [...HOME_EQUIPMENT, NONE_OPTION],
    minSelections: 1,
    exclusiveOption: NONE_OPTION,
  },
  {
    id: "B6",
    block: "base",
    kind: "multiple",
    options: [...OUTDOOR_ACCESS, NONE_OPTION],
    minSelections: 1,
    exclusiveOption: NONE_OPTION,
  },
  {
    id: "B7",
    block: "base",
    kind: "multiple",
    options: [...MODALITIES, NONE_OPTION],
    minSelections: 1,
    exclusiveOption: NONE_OPTION,
  },
  {
    id: "B8",
    block: "base",
    kind: "body",
    options: [...RECENT_ACTIVITIES, PREFER_NOT_OPTION],
    height: { min: HEIGHT_CM_MIN, max: HEIGHT_CM_MAX },
    weight: { min: WEIGHT_KG_MIN, max: WEIGHT_KG_MAX },
  },
  { id: "S1", block: "base", kind: "single", options: SLEEP_QUALITIES },
  { id: "S2", block: "base", kind: "single", options: SLEEP_HELP },
  {
    id: "S3",
    block: "base",
    kind: "single",
    options: WAKE_TARGETS,
    visibleWhen: { kind: "answerIsNot", question: "S2", option: "no" },
  },
  { id: "S4", block: "base", kind: "single", options: DIETS },
  { id: "S5", block: "base", kind: "single", options: RHYTHMS },
  {
    id: "S12",
    block: "base",
    kind: "multiple",
    options: WEEKDAYS,
    minSelections: 1,
    shortcuts: WEEKDAY_SHORTCUTS,
  },
  { id: "S6", block: "base", kind: "single", options: DISCIPLINE_LEVELS },
  { id: "S7", block: "base", kind: "scale", min: CONFIDENCE_MIN, max: CONFIDENCE_MAX },
  { id: "S8", block: "base", kind: "single", options: CHALLENGE_LEVELS },
  { id: "S9", block: "base", kind: "single", options: DAILY_MINUTES_OPTIONS },
  { id: "S10", block: "base", kind: "single", options: PREFERRED_TIMES },
  { id: "S11", block: "base", kind: "multiple", options: ANCHORS, minSelections: 1 },
];

export function findQuestion(id: QuestionId): Question | undefined {
  return QUESTIONS.find((question) => question.id === id);
}
