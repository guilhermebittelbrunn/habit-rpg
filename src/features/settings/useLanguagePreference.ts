import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { toErrorCode } from "@/features/app/toErrorCode";
import { requestReminderSync } from "@/features/reminders/syncReminders";
import i18n from "@/i18n";
import type { ErrorCode } from "@/i18n/errors";
import { type Language, SUPPORTED_LANGUAGES } from "@/i18n/languages";
import { usePreferences } from "@/state/preferences";

export interface LanguagePreference {
  language: Language;
  options: readonly Language[];
  isSaving: boolean;
  errorCode: ErrorCode | null;
  /** Resolves true when `language` is the current language afterwards; false on an error or a save in flight. */
  selectLanguage(language: Language): Promise<boolean>;
}

export function useLanguagePreference(): LanguagePreference {
  const language = usePreferences((state) => state.language);
  const setLanguage = usePreferences((state) => state.setLanguage);
  const [isSaving, setIsSaving] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  async function selectLanguage(next: Language): Promise<boolean> {
    if (savingRef.current) return false;
    if (next === usePreferences.getState().language) return true;
    savingRef.current = true;
    setIsSaving(true);
    setErrorCode(null);
    try {
      const db = await openDatabase();
      await new SettingsRepository(db).set(SETTINGS_KEYS.language, next, new Date());
      await i18n.changeLanguage(next);
      setLanguage(next);
      void requestReminderSync();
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
