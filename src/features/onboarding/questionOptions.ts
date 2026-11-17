import type { TFunction } from "i18next";
import { bodyAnswerOf, type Question } from "@/engine/questionnaire";
import type { ChoiceOption } from "@/ui/components/ChoiceList";

/**
 * Option labels of a question. The engine's option lists are plain strings, so the key is built here; the
 * engine-keys test checks that every option of every question has a label in the dictionary.
 */
export function questionOptions(t: TFunction, question: Question): ChoiceOption[] {
  if (question.kind === "scale") return [];
  return question.options.map((option) => ({
    value: option,
    label: t(`onboarding.${question.id}.options.${option}` as never),
  }));
}

/** Shortcut labels of a multiple-choice question; empty when it has none. */
export function questionShortcuts(t: TFunction, question: Question): ChoiceOption[] {
  if (question.kind !== "multiple") return [];
  return (question.shortcuts ?? []).map(({ id }) => ({
    value: id,
    label: t(`onboarding.${question.id}.shortcuts.${id}` as never),
  }));
}

/** Hint under the title: how many answers and whether their order counts. Null for single choice and scale. */
export function questionHint(t: TFunction, question: Question): string | null {
  if (question.kind !== "multiple") return null;
  if (!question.ordered) return t("questionnaire.multipleHint");
  if (question.maxSelections === undefined) return t("questionnaire.hints.ordered");
  return t("questionnaire.hints.orderedUpTo", { max: question.maxSelections });
}

/** Options shown as selected: the list of a multiple choice, the one answer of a single choice or of B8's activity. */
export function selectedOptions(question: Question, value: unknown): string[] {
  if (question.kind === "body") {
    const { activity } = bodyAnswerOf(value);
    return activity === undefined ? [] : [activity];
  }
  if (Array.isArray(value)) return value;
  return typeof value === "string" ? [value] : [];
}
