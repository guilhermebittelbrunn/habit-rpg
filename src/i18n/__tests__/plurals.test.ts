import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { PROGRAM_DAYS, RESCUE_AFTER_MISSES, STREAK_FORGIVE_AFTER } from "@/engine/constants";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const STREAK_KEYS = ["today.header.streakA11y", "today.quest.streak", "profile.streak.value"] as const;
const SCHEDULED_KEY = "settings.reminders.status.scheduled";
const BACKUP_KEYS = [
  "settings.backup.summary.completions",
  "settings.backup.summary.cycles",
  "today.backupReminder.since",
] as const;

async function translator(lng: "pt-BR" | "en") {
  const instance = i18next.createInstance();
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng,
    interpolation: { escapeValue: false },
  });
  return (
    key: (typeof STREAK_KEYS)[number] | typeof SCHEDULED_KEY | (typeof BACKUP_KEYS)[number],
    count: number,
  ) => instance.t(key, { count });
}

describe("plural das sequências", () => {
  it("pt-BR usa o plural para 0 e o singular só para 1", async () => {
    const t = await translator("pt-BR");

    expect(STREAK_KEYS.map((key) => [t(key, 0), t(key, 1), t(key, 2)])).toEqual([
      ["Sequência de 0 dias", "Sequência de 1 dia", "Sequência de 2 dias"],
      ["0 seguidas", "1 seguida", "2 seguidas"],
      ["0 dias", "1 dia", "2 dias"],
    ]);
  });

  it("en usa o plural para 0", async () => {
    const t = await translator("en");

    expect(STREAK_KEYS.map((key) => [t(key, 0), t(key, 1), t(key, 2)])).toEqual([
      ["0-day streak", "1-day streak", "2-day streak"],
      ["0 in a row", "1 in a row", "2 in a row"],
      ["0 days", "1 day", "2 days"],
    ]);
  });
});

describe("plural dos lembretes agendados", () => {
  it("0, 1 e N têm texto próprio nos dois idiomas", async () => {
    const pt = await translator("pt-BR");
    const en = await translator("en");

    expect([0, 1, 37].map((count) => pt(SCHEDULED_KEY, count))).toEqual([
      "Lembretes ativos. Nenhum agendado agora.",
      "Lembretes ativos: 1 agendado.",
      "Lembretes ativos: 37 agendados.",
    ]);
    expect([0, 1, 37].map((count) => en(SCHEDULED_KEY, count))).toEqual([
      "Reminders on. None scheduled right now.",
      "Reminders on: 1 scheduled.",
      "Reminders on: 37 scheduled.",
    ]);
  });
});

describe("plural dos avisos de resgate e de pular", () => {
  async function noticeTranslator(lng: "pt-BR" | "en") {
    const instance = i18next.createInstance();
    await instance.init({
      resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
      lng,
      interpolation: { escapeValue: false },
    });
    return (key: "today.rescue.body" | "today.skipSheet.rule" | "notifications.rescue.body", count: number) =>
      instance.t(key, { count, minimal: "1 copo" });
  }

  it("a notificação de resgate concorda com o número de faltas seguidas", async () => {
    const pt = await noticeTranslator("pt-BR");
    const enT = await noticeTranslator("en");

    expect([1, RESCUE_AFTER_MISSES].map((count) => pt("notifications.rescue.body", count))).toEqual([
      "1 falta seguida. Hoje a versão mínima já basta: 1 copo.",
      "2 faltas seguidas. Hoje a versão mínima já basta: 1 copo.",
    ]);
    expect([1, RESCUE_AFTER_MISSES].map((count) => enT("notifications.rescue.body", count))).toEqual([
      "1 miss in a row. Today the minimal version is enough: 1 copo.",
      "2 misses in a row. Today the minimal version is enough: 1 copo.",
    ]);
  });

  it("o resgate concorda com o número de faltas seguidas", async () => {
    const pt = await noticeTranslator("pt-BR");
    const enT = await noticeTranslator("en");

    expect([1, RESCUE_AFTER_MISSES].map((count) => pt("today.rescue.body", count))).toEqual([
      "1 falta seguida. Hoje a versão mínima já basta: 1 copo.",
      "2 faltas seguidas. Hoje a versão mínima já basta: 1 copo.",
    ]);
    expect([1, RESCUE_AFTER_MISSES].map((count) => enT("today.rescue.body", count))).toEqual([
      "1 miss in a row. Today the minimal version is enough: 1 copo.",
      "2 misses in a row. Today the minimal version is enough: 1 copo.",
    ]);
  });

  it("a regra da falta isolada concorda com o número de vezes seguidas", async () => {
    const pt = await noticeTranslator("pt-BR");
    const enT = await noticeTranslator("en");

    expect([1, STREAK_FORGIVE_AFTER].map((count) => pt("today.skipSheet.rule", count))).toEqual([
      "Uma falta isolada, depois de 1 vez seguida, não zera o streak da quest.",
      "Uma falta isolada, depois de 3 vezes seguidas, não zera o streak da quest.",
    ]);
    expect(enT("today.skipSheet.rule", STREAK_FORGIVE_AFTER)).toBe(
      "A single miss after 3 in a row doesn't reset the quest's streak.",
    );
  });
});

describe("plural do backup", () => {
  it("conclusões, ciclos e dias desde o último backup têm 0, 1 e N nos dois idiomas", async () => {
    const pt = await translator("pt-BR");
    const en = await translator("en");

    expect(BACKUP_KEYS.map((key) => [0, 1, 8].map((count) => pt(key, count)))).toEqual([
      ["Nenhuma conclusão", "1 conclusão", "8 conclusões"],
      ["Nenhum ciclo", "1 ciclo", "8 ciclos"],
      ["Último backup há 0 dia.", "Último backup há 1 dia.", "Último backup há 8 dias."],
    ]);
    expect(BACKUP_KEYS.map((key) => [0, 1, 8].map((count) => en(key, count)))).toEqual([
      ["No completions", "1 completion", "8 completions"],
      ["No cycles", "1 cycle", "8 cycles"],
      ["Last backup 0 days ago.", "Last backup 1 day ago.", "Last backup 8 days ago."],
    ]);
  });
});

describe("plural da abertura", () => {
  it("a duração do programa concorda com o número de dias nos dois idiomas", async () => {
    const translate = async (lng: "pt-BR" | "en") => {
      const instance = i18next.createInstance();
      await instance.init({
        resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
        lng,
        interpolation: { escapeValue: false },
      });
      return (count: number) => instance.t("boot.programDays", { count });
    };
    const pt = await translate("pt-BR");
    const enT = await translate("en");

    expect([1, PROGRAM_DAYS].map(pt)).toEqual(["1 dia", "66 dias"]);
    expect([1, PROGRAM_DAYS].map(enT)).toEqual(["1 day", "66 days"]);
  });
});
