import i18next from "i18next";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ViceShadow } from "@/engine/types";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const i18n = vi.hoisted(() => ({ t: (key: string, _options?: object): string => key }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string, options?: object) => i18n.t(key, options) }),
}));

const { useShadowText } = await import("../useShadowText");

const instance = i18next.createInstance();

beforeAll(async () => {
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng: "pt-BR",
    fallbackLng: "pt-BR",
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  i18n.t = instance.t.bind(instance) as unknown as typeof i18n.t;
});

beforeEach(async () => {
  await instance.changeLanguage("pt-BR");
});

function shadow(overrides: Partial<ViceShadow> = {}): ViceShadow {
  return { questId: "no_alcohol", vice: "alcohol", stage: "strong", streak: 0, toNextStage: 7, ...overrides };
}

describe("textos da sombra", () => {
  it("o progresso diz quantas seguidas faltam para o próximo estágio, no singular e no plural", () => {
    const text = useShadowText();

    expect(text.progress(shadow())).toBe("Mais 7 seguidas para enfraquecê-la");
    expect(text.progress(shadow({ streak: 6, toNextStage: 1 }))).toBe("Mais 1 seguida para enfraquecê-la");
    expect(text.progress(shadow({ stage: "weak", streak: 7, toNextStage: 14 }))).toBe(
      "Mais 14 seguidas para deixá-la quase vencida",
    );
    expect(text.progress(shadow({ stage: "fading", streak: 21, toNextStage: null }))).toBe(
      "Ela some quando a quest virar hábito formado.",
    );
  });

  it("a linha da revisão usa o nome da sombra no meio da frase", () => {
    const text = useShadowText();
    const change = { questId: "no_alcohol", vice: "alcohol" } as const;

    expect(text.reviewLine({ ...change, from: "strong", to: "weak" })).toEqual({
      text: "A sombra do álcool enfraqueceu.",
      weaker: true,
    });
    expect(text.reviewLine({ ...change, from: "weak", to: "fading" }).text).toBe(
      "A sombra do álcool está quase vencida.",
    );
    expect(text.reviewLine({ ...change, from: "fading", to: "weak" })).toEqual({
      text: "A sombra do álcool voltou a crescer.",
      weaker: false,
    });
  });

  it("junk food e procrastinação explicam que a quest substitui o vício", () => {
    const text = useShadowText();

    expect(text.how("junk_food")).toContain(instance.t("quests.balanced_meal.name").toLowerCase());
    expect(text.how("procrastination")).toContain("bloco de foco");
  });

  it("em en os mesmos textos saem traduzidos", async () => {
    await instance.changeLanguage("en");
    const text = useShadowText();

    expect(text.name("social_media")).toBe("social media shadow");
    expect(text.stage(shadow({ stage: "weak" }))).toBe("Weakened");
    expect(text.progress(shadow({ streak: 6, toNextStage: 1 }))).toBe("1 more in a row to weaken it");
    expect(text.reviewLine({ questId: "no_smoking", vice: "smoking", from: "strong", to: "weak" }).text).toBe(
      "The smoking shadow weakened.",
    );
    expect(text.how("junk_food")).toContain(instance.t("quests.balanced_meal.name").toLowerCase());
  });
});
