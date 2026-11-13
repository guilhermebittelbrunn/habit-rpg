import i18next from "i18next";
import { describe, expect, it } from "vitest";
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

describe('pergunta "você já faz isso?" no plano', () => {
  it("o botão em pt-BR diz ainda não, 1 dia, N dias e N dias ou mais", async () => {
    const t = await translator("pt-BR");

    expect(t("ifThen.currentDays.button", { count: 0 })).toBe("Já faço isso: ainda não");
    expect(t("ifThen.currentDays.button", { count: 1 })).toBe("Já faço isso: 1 dia por semana");
    expect(t("ifThen.currentDays.button", { count: 2 })).toBe("Já faço isso: 2 dias por semana");
    expect(t("ifThen.currentDays.buttonAtLeast", { days: 4 })).toBe("Já faço isso: 4 dias ou mais");
  });

  it("o botão em en diz not yet, 1 day, N days e N days or more", async () => {
    const t = await translator("en");

    expect(t("ifThen.currentDays.button", { count: 0 })).toBe("Already doing it: not yet");
    expect(t("ifThen.currentDays.button", { count: 1 })).toBe("Already doing it: 1 day a week");
    expect(t("ifThen.currentDays.button", { count: 2 })).toBe("Already doing it: 2 days a week");
    expect(t("ifThen.currentDays.buttonAtLeast", { days: 4 })).toBe("Already doing it: 4 days or more");
  });

  it.each(["pt-BR", "en"] as const)("os chips mostram o número e o último com + (%s)", async (lng) => {
    const t = await translator(lng);

    expect(t("ifThen.currentDays.option", { days: 0 })).toBe("0");
    expect(t("ifThen.currentDays.optionAtLeast", { days: 3 })).toBe("3+");
  });

  it("o leitor de tela lê o chip com a quest e o plural certo nos dois idiomas", async () => {
    const pt = await translator("pt-BR");
    const enT = await translator("en");

    expect(pt("ifThen.currentDays.optionA11y", { quest: "Meditar", count: 0 })).toBe(
      "Meditar: ainda não faço",
    );
    expect(pt("ifThen.currentDays.optionA11y", { quest: "Meditar", count: 1 })).toBe(
      "Meditar: 1 dia por semana",
    );
    expect(pt("ifThen.currentDays.optionA11y", { quest: "Meditar", count: 5 })).toBe(
      "Meditar: 5 dias por semana",
    );
    expect(enT("ifThen.currentDays.optionA11y", { quest: "Meditate", count: 0 })).toBe("Meditate: not yet");
    expect(enT("ifThen.currentDays.optionA11y", { quest: "Meditate", count: 1 })).toBe(
      "Meditate: 1 day a week",
    );
    expect(enT("ifThen.currentDays.optionAtLeastA11y", { quest: "Run", days: 3 })).toBe(
      "Run: 3 days a week or more",
    );
  });
});
