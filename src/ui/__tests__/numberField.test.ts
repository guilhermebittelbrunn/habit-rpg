import { describe, expect, it } from "vitest";
import { digitsFor, parseWholeNumber } from "../numberText";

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
