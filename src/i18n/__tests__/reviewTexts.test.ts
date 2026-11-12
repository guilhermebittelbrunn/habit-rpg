import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { ASK_MAX_RATE, ASK_WEEKS, SWAP_MAX_LIKING, SWAP_WEEKS } from "@/engine/constants";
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

const ASK_LIMITS = { percent: Math.round(ASK_MAX_RATE * 100), weeks: ASK_WEEKS };
const SWAP_LIMITS = { max: SWAP_MAX_LIKING, weeks: SWAP_WEEKS };

describe("textos das decisões da revisão", () => {
  it("a decisão por taxa cita 25% e 2 semanas, na linha e na folha", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");

    expect(pt("review.decisions.low_rate", { quest: "Meditar", ...ASK_LIMITS })).toBe(
      "Meditar ficou abaixo de 25% por 2 semanas.",
    );
    expect(enT("review.decisions.low_rate", { quest: "Meditate", ...ASK_LIMITS })).toBe(
      "Meditate stayed below 25% for 2 weeks.",
    );
    expect(pt("review.decisionSheet.eyebrow.low_rate", ASK_LIMITS)).toBe("Abaixo de 25% por 2 semanas");
    expect(enT("review.decisionSheet.eyebrow.low_rate", ASK_LIMITS)).toBe("Below 25% for 2 weeks");
  });

  it("a decisão por gosto cita a nota 2 e 2 semanas, na linha e na folha", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");

    expect(pt("review.decisions.low_liking", { quest: "Ler", ...SWAP_LIMITS })).toBe(
      "Ler teve nota de gosto 2 ou menos por 2 semanas.",
    );
    expect(enT("review.decisions.low_liking", { quest: "Read", ...SWAP_LIMITS })).toBe(
      "Read got a liking of 2 or less for 2 weeks.",
    );
    expect(pt("review.decisionSheet.eyebrow.low_liking", SWAP_LIMITS)).toBe("Gosto 2 ou menos por 2 semanas");
    expect(enT("review.decisionSheet.eyebrow.low_liking", SWAP_LIMITS)).toBe("Liking 2 or less for 2 weeks");
  });

  it("o rótulo do bloco de decisões usa o singular só para 1", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");

    expect([1, 2].map((count) => pt("review.decisions.label", { count }))).toEqual([
      "1 decisão",
      "2 decisões",
    ]);
    expect([1, 2].map((count) => enT("review.decisions.label", { count }))).toEqual([
      "1 decision",
      "2 decisions",
    ]);
  });
});

describe("o que subiu na revisão", () => {
  const SATURDAY = new Date(2026, 10, 21);
  const weekdayOf = (t: Awaited<ReturnType<typeof translator>>) =>
    t("review.raised.weekday", { date: SATURDAY, formatParams: { date: { weekday: "long" } } });

  it("dia novo, meta nova e os dois, com o dia da semana no idioma ativo", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");

    expect(pt("review.raised.day", { weekday: weekdayOf(pt) })).toBe("Um dia a mais: sábado");
    expect(enT("review.raised.day", { weekday: weekdayOf(enT) })).toBe("One more day: Saturday");
    expect(pt("review.raised.goal")).toBe("Meta nova");
    expect(enT("review.raised.goal")).toBe("New goal");
    expect(pt("review.raised.both", { weekday: weekdayOf(pt) })).toBe("Um dia a mais (sábado) e meta nova");
    expect(enT("review.raised.both", { weekday: weekdayOf(enT) })).toBe(
      "One more day (Saturday) and a new goal",
    );
  });
});

describe("dias da semana 1 no plano", () => {
  it("a fileira é lida com a quest, a frequência e os dias, no singular só para 1", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");

    expect(pt("ifThen.daysA11y", { quest: "Flexões", count: 1, days: "segunda-feira" })).toBe(
      "Flexões, 1 vez por semana: segunda-feira",
    );
    expect(pt("ifThen.daysA11y", { quest: "Flexões", count: 2, days: "segunda-feira, quinta-feira" })).toBe(
      "Flexões, 2 vezes por semana: segunda-feira, quinta-feira",
    );
    expect(enT("ifThen.daysA11y", { quest: "Push-ups", count: 2, days: "Monday, Thursday" })).toBe(
      "Push-ups, 2 times a week: Monday, Thursday",
    );
  });
});
