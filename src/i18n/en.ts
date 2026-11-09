import type { Dictionary } from "./pt-BR";

const en: Dictionary = {
  common: {
    appName: "Habit RPG",
    loading: "Loading…",
    retry: "Try again",
    back: "Back",
  },
  tabs: {
    today: "Today",
    insight: "Insight",
    profile: "Profile",
  },
  today: {
    title: "Today",
    empty: "Your quests for the day show up here after the questionnaire.",
  },
  insight: {
    title: "Insight",
    empty: "Your pillars and attributes show up here once the program starts.",
  },
  profile: {
    title: "Profile",
    empty: "Your level and formed habits show up here.",
    openSettings: "Settings",
  },
  settings: {
    title: "Settings",
    language: {
      label: "Language",
      hint: "Changes every text in the app.",
      options: {
        ptBR: "Português (Brasil)",
        en: "English",
      },
      a11ySelect: "Change language to {{language}}",
    },
  },
  errors: {
    DB_OPEN_FAILED: "Couldn't open the app data.",
    DB_MIGRATION_FAILED: "Couldn't update the app data.",
    DB_WRITE_FAILED: "Couldn't save. Try again.",
    UNKNOWN: "Something went wrong.",
  },
};

export default en;
