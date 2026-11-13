import i18next from "i18next";
import { describe, expect, it } from "vitest";
import type { ReminderItem } from "@/engine/types";
import { buildReminderRequests } from "@/features/reminders/reminderRequests";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const DATE = "2026-11-10";

const WATER_DAILY: ReminderItem = {
  kind: "daily",
  questId: "water",
  anchor: "wake_up",
  date: DATE,
  minutes: 420,
  clock: null,
  minimal: true,
};

const WAKE_DAILY: ReminderItem = {
  kind: "daily",
  questId: "wake_on_time",
  anchor: "breakfast",
  date: DATE,
  minutes: 450,
  clock: 480,
  minimal: false,
};

const WATER_RESCUE: ReminderItem = { ...WATER_DAILY, kind: "rescue", date: "2026-11-12" };

async function translator(lng: "pt-BR" | "en") {
  const instance = i18next.createInstance();
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng,
    interpolation: { escapeValue: false },
  });
  return instance.t;
}

describe("textos das notificações de lembrete", () => {
  it("lembrete diário leva o nome da quest no título e a frase se-então no corpo", async () => {
    const [request] = buildReminderRequests([WATER_DAILY], await translator("pt-BR"));

    expect(request).toMatchObject({ title: "Beber água", body: "Depois de acordar, eu vou beber água." });
  });

  it("lembrete de quest de sono traz o horário da semana na frase", async () => {
    const [request] = buildReminderRequests([WAKE_DAILY], await translator("pt-BR"));

    expect(request).toMatchObject({
      title: "Acordar no horário",
      body: "Depois do café da manhã, eu vou levantar às 08:00.",
    });
  });

  it("resgate pede só a versão mínima e cita as 2 faltas seguidas", async () => {
    const [request] = buildReminderRequests([WATER_RESCUE], await translator("pt-BR"));

    expect(request).toMatchObject({
      title: "Beber água: só o mínimo hoje",
      body: "Ficou 2 vezes seguidas sem fazer. Hoje basta isto: Um copo de água.",
    });
  });

  it("identificador junta tipo, quest e dia, e o disparo cai no horário local da âncora", async () => {
    const requests = buildReminderRequests(
      [WATER_DAILY, WAKE_DAILY, WATER_RESCUE],
      await translator("pt-BR"),
    );

    expect(requests.map((request) => request.identifier)).toEqual([
      "daily:water:2026-11-10",
      "daily:wake_on_time:2026-11-10",
      "rescue:water:2026-11-12",
    ]);
    expect(requests.map((request) => request.fireAt.getTime())).toEqual([
      new Date(2026, 10, 10, 7, 0).getTime(),
      new Date(2026, 10, 10, 7, 30).getTime(),
      new Date(2026, 10, 12, 7, 0).getTime(),
    ]);
  });

  it("em inglês, os mesmos lembretes saem traduzidos", async () => {
    const requests = buildReminderRequests([WATER_DAILY, WAKE_DAILY, WATER_RESCUE], await translator("en"));

    expect(requests.map(({ title, body }) => [title, body])).toEqual([
      ["Drink water", "After I wake up, I will drink water."],
      ["Wake up on time", "After breakfast, I will get up at 08:00."],
      [
        "Drink water: just the minimum today",
        "Missed 2 times in a row. Today this is enough: One glass of water.",
      ],
    ]);
  });
});
