import i18next from "i18next";
import { describe, expect, it } from "vitest";
import type { HealthSource } from "@/health";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const HEALTH_SOURCES = ["simulated", "appleHealth"] as const satisfies readonly HealthSource[];

async function translator(lng: "pt-BR" | "en") {
  const instance = i18next.createInstance();
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng,
    interpolation: { escapeValue: false },
  });
  return instance.t;
}

describe("textos dos Ajustes: fonte dos dados de saúde e diálogo do refazer", () => {
  it("o leitor de tela lê a fonte dos dados com o nome dela", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");
    const read = (t: typeof pt, source: HealthSource) =>
      t("settings.health.sourceA11y", { source: t(`settings.health.source.${source}`) });

    expect(read(pt, "simulated")).toBe("Fonte dos dados de saúde: Simulado");
    expect(read(enT, "simulated")).toBe("Health data source: Simulated");
    expect(read(pt, "appleHealth")).toBe("Fonte dos dados de saúde: Apple Health");
    expect(read(enT, "appleHealth")).toBe("Health data source: Apple Health");
  });

  it("cada fonte dos dados tem um nome próprio nos dois idiomas", async () => {
    for (const lng of ["pt-BR", "en"] as const) {
      const t = await translator(lng);
      const names = HEALTH_SOURCES.map((source) => t(`settings.health.source.${source}`));
      expect(new Set(names).size).toBe(HEALTH_SOURCES.length);
    }
  });

  it("os três parágrafos do diálogo do refazer são diferentes entre si", async () => {
    for (const lng of ["pt-BR", "en"] as const) {
      const t = await translator(lng);
      const paragraphs = [
        t("settings.redo.confirm.changes"),
        t("settings.redo.confirm.keeps"),
        t("settings.redo.confirm.untilPlan"),
      ];
      expect(new Set(paragraphs).size).toBe(3);
    }
  });

  it("o diálogo do refazer não promete que a lista de hábitos formados fica", async () => {
    expect((await translator("pt-BR"))("settings.redo.confirm.keeps")).not.toMatch(/hábito/i);
    expect((await translator("en"))("settings.redo.confirm.keeps")).not.toMatch(/habit/i);
    expect((await translator("pt-BR"))("settings.redo.confirm.changes")).toContain(
      "hábitos formados recomeçam",
    );
    expect((await translator("en"))("settings.redo.confirm.changes")).toContain(
      "formed-habit list start over",
    );
  });
});
