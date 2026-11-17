import { describe, expect, it } from "vitest";
import { digitsFor, formatDecimal, parseDecimal, parseWholeNumber, sanitizeDecimalText } from "../numberText";

describe("leitura do campo numérico", () => {
  it("mantém só os dígitos", () => {
    expect(parseWholeNumber("1a7b0")).toBe(170);
    expect(parseWholeNumber("70 kg")).toBe(70);
    expect(parseWholeNumber("1.75")).toBe(175);
  });

  it("campo vazio ou sem dígito é null", () => {
    expect(parseWholeNumber("")).toBeNull();
    expect(parseWholeNumber("abc")).toBeNull();
  });

  it("zero à esquerda não muda o número", () => {
    expect(parseWholeNumber("080")).toBe(80);
  });

  it("o tamanho máximo é o número de dígitos do maior valor aceito", () => {
    expect(digitsFor(250)).toBe(3);
    expect(digitsFor(300)).toBe(3);
    expect(digitsFor(99)).toBe(2);
  });
});

describe("campo numérico com casas decimais", () => {
  it("lê vírgula e ponto como separador", () => {
    expect(parseDecimal("4,5")).toBe(4.5);
    expect(parseDecimal("4.5")).toBe(4.5);
    expect(parseDecimal(",5")).toBe(0.5);
  });

  it("separador no fim lê o inteiro", () => {
    expect(parseDecimal("4,")).toBe(4);
  });

  it("vazio ou só o separador é null", () => {
    expect(parseDecimal(",")).toBeNull();
    expect(parseDecimal("")).toBeNull();
  });

  it("mantém os dígitos e o primeiro separador", () => {
    expect(sanitizeDecimalText("a4,5,5b", 1)).toBe("4,5");
    expect(sanitizeDecimalText("2.3.5", 2)).toBe("2.35");
    expect(sanitizeDecimalText("1 0 km", 2)).toBe("10");
  });

  it("corta as casas além do limite", () => {
    expect(sanitizeDecimalText("4,55", 1)).toBe("4,5");
    expect(sanitizeDecimalText("2,355", 2)).toBe("2,35");
    expect(sanitizeDecimalText("12,", 1)).toBe("12,");
  });

  it("sem casas decimais, o separador não entra", () => {
    expect(sanitizeDecimalText("4,5", 0)).toBe("45");
  });

  it("mostra o valor com o separador do idioma, sem zeros à direita", () => {
    expect(formatDecimal(4.5, ",")).toBe("4,5");
    expect(formatDecimal(4.5, ".")).toBe("4.5");
    expect(formatDecimal(2, ",")).toBe("2");
    expect(formatDecimal(0.1 + 0.2, ",")).toBe("0,3");
  });
});
