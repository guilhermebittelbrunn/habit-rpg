import i18next from "i18next";
import { describe, expect, it } from "vitest";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const SOURCE_NAMES = ["none", "appleHealth"] as const;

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
    const read = (t: typeof pt, source: (typeof SOURCE_NAMES)[number]) =>
      t("settings.health.sourceA11y", { source: t(`settings.health.source.${source}`) });

    expect(read(pt, "none")).toBe("Fonte dos dados de saúde: Nenhuma por enquanto");
    expect(read(enT, "none")).toBe("Health data source: None yet");
    expect(read(pt, "appleHealth")).toBe("Fonte dos dados de saúde: Apple Health");
    expect(read(enT, "appleHealth")).toBe("Health data source: Apple Health");
  });

  it("cada fonte dos dados tem um nome próprio nos dois idiomas", async () => {
    for (const lng of ["pt-BR", "en"] as const) {
      const t = await translator(lng);
      const names = SOURCE_NAMES.map((source) => t(`settings.health.source.${source}`));
      expect(new Set(names).size).toBe(SOURCE_NAMES.length);
    }
  });

  it("o card da fonte diz que nenhum dado de saúde é usado nesta versão", async () => {
    expect((await translator("pt-BR"))("settings.health.notConnectedHint")).toContain(
      "saem só das suas respostas",
    );
    expect((await translator("en"))("settings.health.notConnectedHint")).toContain(
      "come from your answers alone",
    );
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
