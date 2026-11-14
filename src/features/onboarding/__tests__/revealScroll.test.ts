import { describe, expect, it } from "vitest";
import { type RevealInput, revealScroll } from "../revealScroll";

const MARGIN = 16;

/** At 375 × 667 the scroll area ends at y 598, above the pinned footer; where it starts cancels out. */
const VIEWPORT_TOP = 47;
const VIEWPORT_BOTTOM = 598;

/** A picker seen on screen, converted to the coordinates of the scroll content. */
function onScreen(screenTop: number, height: number, scrollOffset: number): RevealInput {
  return {
    top: screenTop - VIEWPORT_TOP + scrollOffset,
    height,
    scrollOffset,
    viewportHeight: VIEWPORT_BOTTOM - VIEWPORT_TOP,
    margin: MARGIN,
  };
}

describe("rolagem até o seletor aberto num card do plano", () => {
  it("não rola quando o fundo do seletor mais a margem cabe na área", () => {
    expect(revealScroll(onScreen(400, 44, 250))).toEqual({ kind: "stay" });
  });

  it("rola o mínimo para o fundo do seletor ficar a uma margem do fim da área", () => {
    const step = revealScroll(onScreen(668, 44, 257));

    expect(step).toEqual({ kind: "scroll", y: 387 });
  });

  it("depois de rolar, o fundo do seletor fica uma margem acima do fim da área", () => {
    const input = onScreen(668, 44, 257);
    const step = revealScroll(input);
    if (step.kind !== "scroll") throw new Error("expected a scroll");

    const bottomOnScreen = input.top + input.height - step.y + VIEWPORT_TOP;
    expect(bottomOnScreen).toBe(VIEWPORT_BOTTOM - MARGIN);
  });

  it("seletor com o fundo exatamente na margem não rola", () => {
    expect(revealScroll(onScreen(VIEWPORT_BOTTOM - MARGIN - 44, 44, 300))).toEqual({ kind: "stay" });
  });

  it("nunca rola para cima, nem com o seletor acima da área", () => {
    expect(revealScroll(onScreen(-200, 44, 900))).toEqual({ kind: "stay" });
  });

  it.each([
    ["topo NaN", { top: Number.NaN }],
    ["rolagem infinita", { scrollOffset: Number.POSITIVE_INFINITY }],
    ["área de altura 0", { viewportHeight: 0 }],
    ["seletor de altura 0", { height: 0 }],
  ] as const)("medida inválida (%s) devolve sem medida", (_case, broken) => {
    expect(revealScroll({ ...onScreen(668, 44, 257), ...broken })).toEqual({ kind: "unmeasured" });
  });
});
