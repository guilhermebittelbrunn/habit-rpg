import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { DAILY_REMINDER_WEEKS, PROGRAM_DAYS, RESCUE_AFTER_MISSES } from "@/engine/constants";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

async function translator(lng: "pt-BR" | "en") {
  const instance = i18next.createInstance();
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng,
    interpolation: { escapeValue: false },
  });
  return instance.t;
}

const COUNTS = { days: PROGRAM_DAYS, weeks: DAILY_REMINDER_WEEKS, misses: RESCUE_AFTER_MISSES };

describe("textos das boas-vindas e da tela de lembretes", () => {
  it("as boas-vindas citam a duração do programa", async () => {
    expect((await translator("pt-BR"))("welcome.eyebrow", COUNTS)).toBe("Programa de 66 dias");
    expect((await translator("en"))("welcome.eyebrow", COUNTS)).toBe("66-day program");
  });

  it("o ponto 01 cita as semanas de lembrete diário de cada quest", async () => {
    expect((await translator("pt-BR"))("notifPermission.points.daily", COUNTS)).toContain(
      "só nas 3 primeiras semanas dela",
    );
    expect((await translator("en"))("notifPermission.points.daily", COUNTS)).toContain(
      "only in its first 3 weeks",
    );
  });

  it("o ponto 02 cita as faltas seguidas que disparam o resgate", async () => {
    expect((await translator("pt-BR"))("notifPermission.points.rescue", COUNTS)).toContain(
      "2 vezes seguidas",
    );
    expect((await translator("en"))("notifPermission.points.rescue", COUNTS)).toContain("2 times in a row");
  });

  it("sem dados do Apple Health, o corpo não manda para os Ajustes", async () => {
    expect((await translator("pt-BR"))("healthRead.noData.body")).not.toMatch(/ajustes/i);
    expect((await translator("en"))("healthRead.noData.body")).not.toMatch(/settings/i);
  });

  it("antes da versão nativa, a tela de saúde diz que a leitura chega nela e não cita dado simulado", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");
    expect(pt("healthRead.unavailable.title")).toContain("versão nativa");
    expect(enT("healthRead.unavailable.title")).toContain("native version");
    for (const key of ["healthRead.unavailable.title", "healthRead.unavailable.body"] as const) {
      expect(pt(key)).not.toMatch(/simulad|ajustes/i);
      expect(enT(key)).not.toMatch(/simulat|settings/i);
    }
  });
});

describe("seletor de idioma do questionário", () => {
  it("o rótulo de acessibilidade lê o nome do idioma atual", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");
    expect(pt("questionnaire.language.toggleA11y", { language: pt("settings.language.options.ptBR") })).toBe(
      "Idioma: Português (Brasil)",
    );
    expect(enT("questionnaire.language.toggleA11y", { language: enT("settings.language.options.en") })).toBe(
      "Language: English",
    );
  });

  it("as siglas são PT e EN nos dois dicionários", async () => {
    for (const lng of ["pt-BR", "en"] as const) {
      const t = await translator(lng);
      expect([t("questionnaire.language.short.ptBR"), t("questionnaire.language.short.en")]).toEqual([
        "PT",
        "EN",
      ]);
    }
  });
});

describe("dias da semana para praticar", () => {
  it("WA-R12: a S7 fala dos dias escolhidos nos dois idiomas", async () => {
    expect((await translator("pt-BR"))("onboarding.S7.title")).toBe(
      "Qual a sua confiança de cumprir o plano nos dias que você escolheu?",
    );
    expect((await translator("en"))("onboarding.S7.title")).toBe(
      "How confident are you that you'll follow the plan on the days you picked?",
    );
  });

  it("o rótulo de acessibilidade do atalho cita o atalho", async () => {
    expect((await translator("pt-BR"))("questionnaire.shortcutA11y", { shortcut: "Dias úteis" })).toBe(
      "Marcar Dias úteis",
    );
    expect((await translator("en"))("questionnaire.shortcutA11y", { shortcut: "Weekdays" })).toBe(
      "Select Weekdays",
    );
  });
});
