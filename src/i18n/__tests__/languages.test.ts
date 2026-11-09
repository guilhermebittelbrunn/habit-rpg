import { describe, expect, it } from "vitest";
import { isSupportedLanguage, resolveInitialLanguage } from "@/i18n/languages";

describe("resolveInitialLanguage", () => {
  it("usa o idioma salvo antes do idioma do aparelho", () => {
    expect(resolveInitialLanguage("pt-BR", ["en-US"])).toBe("pt-BR");
    expect(resolveInitialLanguage("en", ["pt-BR"])).toBe("en");
  });

  it("ignora um idioma salvo inválido", () => {
    expect(resolveInitialLanguage("fr", ["en-US"])).toBe("en");
  });

  it("abre em en quando o aparelho está em inglês", () => {
    expect(resolveInitialLanguage(null, ["en-US"])).toBe("en");
    expect(resolveInitialLanguage(null, ["en"])).toBe("en");
  });

  it("abre em pt-BR para qualquer outro idioma do aparelho", () => {
    expect(resolveInitialLanguage(null, ["pt-PT"])).toBe("pt-BR");
    expect(resolveInitialLanguage(null, ["es-ES", "en-US"])).toBe("pt-BR");
  });

  it("abre em pt-BR sem idioma do aparelho", () => {
    expect(resolveInitialLanguage(null, [])).toBe("pt-BR");
  });
});

describe("isSupportedLanguage", () => {
  it("aceita só os idiomas suportados", () => {
    expect(isSupportedLanguage("pt-BR")).toBe(true);
    expect(isSupportedLanguage("en")).toBe(true);
    expect(isSupportedLanguage("pt")).toBe(false);
    expect(isSupportedLanguage(null)).toBe(false);
  });
});
