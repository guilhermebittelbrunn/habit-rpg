import { EngineError } from "../errors";
import type { MultipleQuestion, OptionShortcut } from "./questions";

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
