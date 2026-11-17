import { EngineError } from "../errors";
import type { BodyAnswer, BodyMeasure } from "../types";
import type { BodyQuestion, MultipleQuestion, OptionShortcut } from "./questions";

/**
 * A tap on a multiple-choice option. The result keeps tap order, which ranks the areas in A2, the vices in D1 and
 * V1 and the area answers. The exclusive option ("none", or "nothing" in C2) clears the others and leaves when
 * another option is marked; past the limit, the tap is ignored.
 */
export function toggleOption(
  question: MultipleQuestion,
  selected: readonly string[],
  option: string,
): string[] {
  if (!question.options.includes(option)) {
    throw new EngineError("INVALID_ANSWERS", { question: question.id, reason: "unknown_option" });
  }
  if (selected.includes(option)) return selected.filter((item) => item !== option);
  if (option === question.exclusiveOption) return [option];
  const rest = selected.filter((item) => item !== question.exclusiveOption);
  if (question.maxSelections !== undefined && rest.length >= question.maxSelections) return [...selected];
  return [...rest, option];
}

function shortcutOf(question: MultipleQuestion, shortcutId: string): OptionShortcut {
  const shortcut = question.shortcuts?.find((candidate) => candidate.id === shortcutId);
  if (!shortcut) {
    throw new EngineError("INVALID_ANSWERS", { question: question.id, reason: "unknown_option" });
  }
  return shortcut;
}

/** The shortcut's options, in the question's order. They replace the selection instead of adding to it. */
export function applyShortcut(question: MultipleQuestion, shortcutId: string): string[] {
  const { options } = shortcutOf(question, shortcutId);
  return question.options.filter((option) => options.includes(option));
}

/** The shortcut whose options are exactly the selection, in any order; null when none matches. */
export function matchingShortcut(question: MultipleQuestion, selected: readonly string[]): string | null {
  const chosen = new Set(selected);
  const match = question.shortcuts?.find(
    ({ options }) => options.length === chosen.size && options.every((option) => chosen.has(option)),
  );
  return match?.id ?? null;
}

/** The B8 answer as stored, or an empty one when nothing was answered yet. */
export function bodyAnswerOf(current: unknown): BodyAnswer {
  return typeof current === "object" && current !== null && !Array.isArray(current)
    ? { ...(current as BodyAnswer) }
    : {};
}

/** A tap on a B8 activity: it replaces the activity and keeps the height and weight already typed. */
export function chooseBodyActivity(question: BodyQuestion, current: unknown, activity: string): BodyAnswer {
  if (!question.options.includes(activity)) {
    throw new EngineError("INVALID_ANSWERS", { question: question.id, reason: "unknown_option" });
  }
  return { ...bodyAnswerOf(current), activity: activity as BodyAnswer["activity"] };
}

/** An empty field removes the measure, so the answer never stores a blank. */
export function setBodyMeasure(current: unknown, field: BodyMeasure, value: number | null): BodyAnswer {
  const next = bodyAnswerOf(current);
  if (value === null) delete next[field];
  else next[field] = value;
  return next;
}
