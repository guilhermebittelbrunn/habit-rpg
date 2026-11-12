import { describe, expect, it } from "vitest";
import { centeredOffset } from "../centeredOffset";

describe("rolagem até a opção marcada no seletor de início", () => {
  it("centraliza uma opção do fim da fileira na janela", () => {
    expect(centeredOffset(1252, 80, 390)).toBe(1097);
  });

  it("não rola quando a opção marcada já está no começo", () => {
    expect(centeredOffset(0, 80, 390)).toBe(0);
    expect(centeredOffset(100, 80, 390)).toBe(0);
  });
});
