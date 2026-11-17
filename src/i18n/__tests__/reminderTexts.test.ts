import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { QUEST_CATALOG } from "@/engine/catalog";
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

const PUSH_UPS_DAILY: ReminderItem = { ...WATER_DAILY, questId: "push_ups" };

const PHONE_DAILY: ReminderItem = {
  ...WATER_DAILY,
  questId: "phone_out_of_bedroom",
  anchor: "bedtime",
  minutes: 1320,
  minimal: false,
};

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

    expect(request).toMatchObject({
      title: "Beber água",
      body: "Depois de acordar, eu vou beber um copo de água.",
    });
  });

  it("lembrete diário nas semanas 1 a 3 traz a versão mínima na frase", async () => {
    const [pt] = buildReminderRequests([PUSH_UPS_DAILY], await translator("pt-BR"));
    const [enRequest] = buildReminderRequests([PUSH_UPS_DAILY], await translator("en"));

    expect(pt).toMatchObject({ title: "Flexões", body: "Depois de acordar, eu vou fazer 1 flexão." });
    expect(enRequest).toMatchObject({ title: "Push-ups", body: "After I wake up, I will do 1 push-up." });
  });

  it("lembrete diário de quest sem versão mínima no catálogo fica com a ação", async () => {
    const [request] = buildReminderRequests([PHONE_DAILY], await translator("pt-BR"));

    expect(request?.body).toBe("Ao deitar, eu vou deixar o celular fora do quarto.");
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
      body: "2 faltas seguidas. Hoje a versão mínima já basta: Um copo de água.",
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
      ["Drink water", "After I wake up, I will drink one glass of water."],
      ["Wake up on time", "After breakfast, I will get up at 08:00."],
      [
        "Drink water: just the minimum today",
        "2 misses in a row. Today the minimal version is enough: One glass of water.",
      ],
    ]);
  });

  it("toda quest com versão mínima no catálogo tem a ação mínima nos dois idiomas, e só elas", () => {
    const withMinimal = QUEST_CATALOG.filter((quest) => quest.minimalVersion !== null).map(
      (quest) => quest.id,
    );
    const withMinimalAction = (dictionary: typeof ptBR) =>
      Object.entries(dictionary.quests)
        .filter(([, texts]) => typeof (texts as { minimalAction?: unknown }).minimalAction === "string")
        .map(([id]) => id)
        .sort();

    expect(withMinimal).toHaveLength(22);
    expect(withMinimalAction(ptBR)).toEqual([...withMinimal].sort());
    expect(withMinimalAction(en)).toEqual([...withMinimal].sort());
  });
});
