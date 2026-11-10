import { getLocales } from "expo-localization";
import type { DbAdapter } from "@/data/adapter";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import i18n from "@/i18n";
import { type Language, resolveInitialLanguage } from "@/i18n/languages";
import { usePreferences } from "@/state/preferences";

/** The saved language, or the device's when none is saved, applied to the texts and to the preferences. */
export async function applyStoredLanguage(db: DbAdapter): Promise<Language> {
  const deviceTags = getLocales().map((locale) => locale.languageTag);
  const saved = await new SettingsRepository(db).get(SETTINGS_KEYS.language);
  const language = resolveInitialLanguage(saved, deviceTags);
  if (language !== i18n.language) await i18n.changeLanguage(language);
  usePreferences.getState().setLanguage(language);
  return language;
}
