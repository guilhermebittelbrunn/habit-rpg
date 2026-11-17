import type { i18n as I18n } from "i18next";
import { DEFAULT_LANGUAGE, isSupportedLanguage, type Language } from "@/i18n/languages";

export type LanguageChoiceOutcome = "unchanged" | "changed";

/** The language the texts are in; the badge and the "already chosen" check read only this. */
export function currentLanguage(i18n: Pick<I18n, "language">): Language {
  return isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE;
}

/** Saves first, so a failed save leaves the texts as they were. */
export async function applyLanguageChoice(
  next: Language,
  i18n: Pick<I18n, "language" | "changeLanguage">,
  save: (language: Language) => Promise<void>,
): Promise<LanguageChoiceOutcome> {
  if (next === currentLanguage(i18n)) return "unchanged";
  await save(next);
  await i18n.changeLanguage(next);
  return "changed";
}
