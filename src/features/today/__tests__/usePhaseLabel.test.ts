import i18next from "i18next";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const i18n = vi.hoisted(() => ({ t: (key: string, _options?: object): string => key }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string, options?: object) => i18n.t(key, options) }),
}));

const { usePhaseLabel } = await import("../usePhaseLabel");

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

describe("rótulo da fase na abertura da Hoje", () => {
  it("o Dia 1 abre a fase 1, Fundação", () => {
    expect(usePhaseLabel(1)).toBe("Fase 1 · Fundação · Dias 1 a 21");
  });

  it("o Dia 21 ainda é a Fundação", () => {
    expect(usePhaseLabel(21)).toBe("Fase 1 · Fundação · Dias 1 a 21");
  });

  it("o Dia 22 abre a fase 2, Construção", () => {
    expect(usePhaseLabel(22)).toBe("Fase 2 · Construção · Dias 22 a 44");
  });

  it("o Dia 45 abre a fase 3, Consolidação, que termina no Dia 66", () => {
    expect(usePhaseLabel(45)).toBe("Fase 3 · Consolidação · Dias 45 a 66");
    expect(usePhaseLabel(66)).toBe("Fase 3 · Consolidação · Dias 45 a 66");
  });

  it("fora do programa não há rótulo", () => {
    expect(usePhaseLabel(67)).toBeNull();
    expect(usePhaseLabel(0)).toBeNull();
  });

  it("enquanto o dia carrega não há rótulo", () => {
    expect(usePhaseLabel(null)).toBeNull();
  });
});

describe("rótulo da fase em inglês", () => {
  beforeAll(async () => {
    await instance.changeLanguage("en");
  });

  afterAll(async () => {
    await instance.changeLanguage("pt-BR");
  });

  it("segue o dicionário en", () => {
    expect(usePhaseLabel(22)).toBe("Phase 2 · Building · Days 22 to 44");
  });
});
