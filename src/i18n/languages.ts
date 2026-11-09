export const SUPPORTED_LANGUAGES = ["pt-BR", "en"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = "pt-BR";

export const LANGUAGE_FLAGS: Record<Language, string> = { "pt-BR": "🇧🇷", en: "🇺🇸" };

export const LANGUAGE_OPTION_KEYS: Record<Language, "ptBR" | "en"> = { "pt-BR": "ptBR", en: "en" };

export function isSupportedLanguage(value: string | null): value is Language {
  return value !== null && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

export function resolveInitialLanguage(
  saved: string | null,
  deviceLanguageTags: readonly string[],
): Language {
  if (isSupportedLanguage(saved)) return saved;
  const firstDeviceTag = deviceLanguageTags[0]?.toLowerCase() ?? "";
  if (firstDeviceTag === "en" || firstDeviceTag.startsWith("en-")) return "en";
  return DEFAULT_LANGUAGE;
}
