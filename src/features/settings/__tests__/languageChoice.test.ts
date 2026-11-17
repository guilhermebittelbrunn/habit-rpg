import i18next, { type i18n as I18n } from "i18next";
import { beforeEach, describe, expect, it } from "vitest";
import { createMemoryAdapter } from "@/data/__tests__/memoryAdapter";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { DataError } from "@/data/errors";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import en from "@/i18n/en";
import type { Language } from "@/i18n/languages";
import ptBR from "@/i18n/pt-BR";
import { applyLanguageChoice, currentLanguage } from "../languageChoice";

const NOW = new Date("2026-11-17T09:00:00.000Z");
const LABEL_KEY = "settings.language.label";

const initOptions = {
  resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
  fallbackLng: "pt-BR",
  interpolation: { escapeValue: false },
  initAsync: false,
} as const;

async function createI18n(lng: Language): Promise<I18n> {
  const instance = i18next.createInstance();
  await instance.init({ ...initOptions, lng });
  return instance;
}

describe("languageChoice", () => {
  let db: DbAdapter;
  let settings: SettingsRepository;
  let saves: Language[];

  async function save(language: Language): Promise<void> {
    saves.push(language);
    await settings.set(SETTINGS_KEYS.language, language, NOW);
  }

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    settings = new SettingsRepository(db);
    saves = [];
  });

  describe("currentLanguage", () => {
    it("é o idioma em que os textos estão", async () => {
      expect(currentLanguage(await createI18n("en"))).toBe("en");
      expect(currentLanguage(await createI18n("pt-BR"))).toBe("pt-BR");
    });

    it("idioma fora da lista vira o padrão", () => {
      expect(currentLanguage({ language: "cimode" })).toBe("pt-BR");
    });
  });

  describe("applyLanguageChoice", () => {
    it("trocar grava o idioma e muda o texto", async () => {
      const i18n = await createI18n("pt-BR");

      const outcome = await applyLanguageChoice("en", i18n, save);

      expect(outcome).toBe("changed");
      expect(await settings.get(SETTINGS_KEYS.language)).toBe("en");
      expect(i18n.t(LABEL_KEY)).toBe("Language");
      expect(currentLanguage(i18n)).toBe("en");
    });

    it("escolher o idioma que já está na tela não grava", async () => {
      const i18n = await createI18n("en");

      const outcome = await applyLanguageChoice("en", i18n, save);

      expect(outcome).toBe("unchanged");
      expect(saves).toEqual([]);
      expect(await settings.get(SETTINGS_KEYS.language)).toBeNull();
    });

    it("texto de volta ao padrão com en gravado: o idioma atual é o do texto e escolher en troca de fato", async () => {
      const i18n = await createI18n("pt-BR");
      await applyLanguageChoice("en", i18n, save);
      // What Fast Refresh does when it runs the i18n module again with the old init.
      await i18n.init({ ...initOptions, lng: "pt-BR" });
      expect(await settings.get(SETTINGS_KEYS.language)).toBe("en");
      expect(i18n.t(LABEL_KEY)).toBe("Idioma");

      expect(currentLanguage(i18n)).toBe("pt-BR");
      const outcome = await applyLanguageChoice("en", i18n, save);

      expect(outcome).toBe("changed");
      expect(i18n.t(LABEL_KEY)).toBe("Language");
      expect(currentLanguage(i18n)).toBe("en");
    });

    it("falha ao gravar propaga o erro e o texto fica no idioma anterior", async () => {
      const i18n = await createI18n("pt-BR");
      const failure = new DataError("DB_WRITE_FAILED");

      await expect(
        applyLanguageChoice("en", i18n, async () => {
          throw failure;
        }),
      ).rejects.toBe(failure);

      expect(i18n.t(LABEL_KEY)).toBe("Idioma");
      expect(currentLanguage(i18n)).toBe("pt-BR");
    });

    it("trocar o idioma não mexe no rascunho do questionário", async () => {
      const answers = new AnswersRepository(db);
      await answers.saveDraft({ A1: "sad" }, NOW);
      const draftBefore = await answers.getDraft();
      const i18n = await createI18n("pt-BR");

      await applyLanguageChoice("en", i18n, save);

      expect(draftBefore).not.toBeNull();
      expect(await answers.getDraft()).toEqual(draftBefore);
    });
  });
});
