import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { openDatabase } from "@/data/openDatabase";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { toErrorCode } from "@/features/app/toErrorCode";
import { requestReminderSync } from "@/features/reminders/syncReminders";
import type { ErrorCode } from "@/i18n/errors";
import { type Language, SUPPORTED_LANGUAGES } from "@/i18n/languages";
import { applyLanguageChoice, currentLanguage } from "./languageChoice";

export interface LanguagePreference {
  language: Language;
  options: readonly Language[];
  isSaving: boolean;
  errorCode: ErrorCode | null;
  /** Resolves true when `language` is the current language afterwards; false on an error or a save in flight. */
  selectLanguage(language: Language): Promise<boolean>;
}

export function useLanguagePreference(): LanguagePreference {
  const { i18n } = useTranslation();
  const language = currentLanguage(i18n);
  const [isSaving, setIsSaving] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  async function selectLanguage(next: Language): Promise<boolean> {
    if (savingRef.current) return false;
    if (next === currentLanguage(i18n)) return true;
    savingRef.current = true;
    setIsSaving(true);
    setErrorCode(null);
    try {
      const outcome = await applyLanguageChoice(next, i18n, async (language) =>
        new SettingsRepository(await openDatabase()).set(SETTINGS_KEYS.language, language, new Date()),
      );
      if (outcome === "changed") void requestReminderSync();
      return true;
    } catch (error) {
      setErrorCode(toErrorCode(error));
      return false;
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  return { language, options: SUPPORTED_LANGUAGES, isSaving, errorCode, selectLanguage };
}
