import { afterEach, describe, expect, it, vi } from "vitest";

const LABEL_KEY = "settings.language.label";

async function loadI18nModule() {
  return (await import("@/i18n")).default;
}

describe("src/i18n/index.ts executado de novo", () => {
  afterEach(async () => {
    await (await loadI18nModule()).changeLanguage("pt-BR");
  });

  it("começa no idioma padrão", async () => {
    vi.resetModules();
    const i18n = await loadI18nModule();

    expect(i18n.language).toBe("pt-BR");
    expect(i18n.t(LABEL_KEY)).toBe("Idioma");
  });

  it("mantém o idioma em uso e a mesma instância", async () => {
    const first = await loadI18nModule();
    await first.changeLanguage("en");

    vi.resetModules();
    const second = await loadI18nModule();

    expect(second).toBe(first);
    expect(second.language).toBe("en");
    expect(second.t(LABEL_KEY)).toBe("Language");
  });

  it("depois de executado de novo, o texto continua trocando nos dois sentidos", async () => {
    const first = await loadI18nModule();
    await first.changeLanguage("en");
    vi.resetModules();
    const i18n = await loadI18nModule();

    await i18n.changeLanguage("pt-BR");
    expect(i18n.t(LABEL_KEY)).toBe("Idioma");
    await i18n.changeLanguage("en");
    expect(i18n.t(LABEL_KEY)).toBe("Language");
  });
});
