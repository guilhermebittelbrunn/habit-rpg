import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { STREAK_CONTRACTS } from "@/engine/types";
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

describe("contrato cumprido no Perfil", () => {
  it("em pt-BR, o destaque e a frase do leitor de tela levam os dias do contrato", async () => {
    const t = await translator("pt-BR");

    expect(t("profile.contract.label")).toBe("Contrato cumprido");
    expect(t("profile.contract.value", { days: 14 })).toBe("14 dias seguidos");
    expect(t("profile.contract.a11y", { days: 14 })).toBe("Contrato de 14 dias seguidos cumprido");
  });

  it("em en, o destaque e a frase do leitor de tela levam os dias do contrato", async () => {
    const t = await translator("en");

    expect(t("profile.contract.label")).toBe("Contract kept");
    expect(t("profile.contract.value", { days: 14 })).toBe("14 days in a row");
    expect(t("profile.contract.a11y", { days: 14 })).toBe("14-day streak contract kept");
  });

  it.each(["pt-BR", "en"] as const)("cada contrato aparece com o seu número (%s)", async (lng) => {
    const t = await translator(lng);

    for (const days of STREAK_CONTRACTS) {
      expect(t("profile.contract.value", { days })).toContain(String(days));
      expect(t("profile.contract.a11y", { days })).toContain(String(days));
    }
  });
});
