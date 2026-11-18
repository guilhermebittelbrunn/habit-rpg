import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { COMPANION_STAGES, type CompanionStage } from "@/engine/types";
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

function a11y(t: Awaited<ReturnType<typeof translator>>, stage: CompanionStage): string {
  return t("profile.companion.a11y", { name: t("companion.name"), stage: t(`companion.stage.${stage}`) });
}

describe("companheiro no Perfil", () => {
  it("em pt-BR, o card lê nome e estágio numa frase só", async () => {
    const t = await translator("pt-BR");

    expect(t("profile.companion.label")).toBe("Companheiro");
    expect(t("companion.name")).toBe("Brasa");
    expect(a11y(t, "kit")).toBe("Companheiro Brasa. Filhote de raposa.");
    expect(a11y(t, "young")).toBe("Companheiro Brasa. Raposa jovem.");
    expect(a11y(t, "adult")).toBe("Companheiro Brasa. Raposa adulta.");
  });

  it("em en, o card lê nome e estágio numa frase só", async () => {
    const t = await translator("en");

    expect(t("profile.companion.label")).toBe("Companion");
    expect(t("companion.name")).toBe("Brasa");
    expect(a11y(t, "kit")).toBe("Companion Brasa. Fox kit.");
    expect(a11y(t, "young")).toBe("Companion Brasa. Young fox.");
    expect(a11y(t, "adult")).toBe("Companion Brasa. Adult fox.");
  });

  it.each(["pt-BR", "en"] as const)(
    "cada estágio tem um texto próprio, diferente dos outros (%s)",
    async (lng) => {
      const t = await translator(lng);
      const texts = COMPANION_STAGES.map((stage) => t(`companion.stage.${stage}`));

      expect(new Set(texts).size).toBe(COMPANION_STAGES.length);
      for (const text of texts) expect(text).not.toMatch(/^companion\./);
    },
  );
});
