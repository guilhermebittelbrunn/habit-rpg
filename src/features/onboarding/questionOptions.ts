import type { TFunction } from "i18next";
import type { Question } from "@/engine/questionnaire";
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
