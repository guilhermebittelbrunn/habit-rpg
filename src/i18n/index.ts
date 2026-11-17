import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en";
import { DEFAULT_LANGUAGE } from "./languages";
import ptBR from "./pt-BR";

export const resources = {
  "pt-BR": { translation: ptBR },
  en: { translation: en },
} as const;

// Synchronous init on import, so the bootstrap error screen is already translated. Fast Refresh runs this module
// again on the same i18next instance; keeping its language stops the texts from jumping back to the default.
i18next.use(initReactI18next).init({
  resources,
  lng: i18next.isInitialized ? i18next.language : DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
  initAsync: false,
});

export default i18next;
export * from "./errors";
export * from "./languages";
