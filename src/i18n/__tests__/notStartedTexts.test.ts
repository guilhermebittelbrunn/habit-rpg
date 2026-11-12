import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { PROGRAM_DAYS } from "@/engine/constants";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const SHORT_DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

async function translator(lng: "pt-BR" | "en") {
  const instance = i18next.createInstance();
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng,
    interpolation: { escapeValue: false },
  });
  return instance.t;
}

function body(t: Awaited<ReturnType<typeof translator>>) {
  const format = (date: Date) => t("today.nav.date", { date, formatParams: { date: SHORT_DATE } });
  return t("today.notStarted.body", {
    start: format(new Date(2026, 10, 22)),
    day: PROGRAM_DAYS,
    end: format(new Date(2027, 0, 26)),
  });
}

describe("aviso da Hoje antes do Dia 1", () => {
  it("a data do Dia 66 com mês abreviado não termina a frase com ponto duplo", async () => {
    const pt = body(await translator("pt-BR"));
    const enText = body(await translator("en"));

    expect(pt).toContain("26 de jan.");
    expect(pt).not.toContain("..");
    expect(enText).not.toContain("..");
    expect(enText).toContain("Day 66");
  });
});
