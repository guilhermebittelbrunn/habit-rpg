import { describe, expect, it } from "vitest";
import { withOpacity } from "../color";
import { colors } from "../tokens";

describe("cor de token com opacidade", () => {
  it("acrescenta o canal alfa em hexadecimal ao token", () => {
    expect(withOpacity(colors.background, 0.7)).toBe("#0C0A08B3");
    expect(withOpacity(colors.text, 0.12)).toBe("#EEE4D11F");
  });

  it("opacidade 0 e 1 viram 00 e FF", () => {
    expect(withOpacity(colors.background, 0)).toBe("#0C0A0800");
    expect(withOpacity(colors.background, 1)).toBe("#0C0A08FF");
  });

  it("opacidade fora de 0 a 1 fica no limite", () => {
    expect(withOpacity(colors.accent, -0.2)).toBe("#FC6A0000");
    expect(withOpacity(colors.accent, 1.5)).toBe("#FC6A00FF");
  });
});
