import { create } from "zustand";
import { DEFAULT_LANGUAGE, type Language } from "@/i18n/languages";

interface PreferencesState {
  language: Language;
  setLanguage(language: Language): void;
}

export const usePreferences = create<PreferencesState>()((set) => ({
  language: DEFAULT_LANGUAGE,
  setLanguage: (language) => set({ language }),
}));
