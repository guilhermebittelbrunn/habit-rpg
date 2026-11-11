import { describe, expect, it } from "vitest";
import { space, WELCOME_FIGURE_MAX_HEIGHT, WELCOME_FIGURE_MIN_HEIGHT } from "@/ui/tokens";
import { EXTRA_ART, questScene } from "../../illustrations/scenes";
import { WELCOME_FIGURE_CROP, welcomeFigure, welcomeFigureHeight, welcomeSky } from "../welcomeArt";

describe("personagem das boas-vindas", () => {
  it("cabe no espaço livre com uma margem em cima", () => {
    expect(welcomeFigureHeight(400)).toBe(400 - space[4]);
  });

  it("não passa da altura máxima numa tela alta", () => {
    expect(welcomeFigureHeight(900)).toBe(WELCOME_FIGURE_MAX_HEIGHT);
  });

  it("some quando ficaria menor que a altura mínima", () => {
    expect(welcomeFigureHeight(WELCOME_FIGURE_MIN_HEIGHT + space[4])).toBe(WELCOME_FIGURE_MIN_HEIGHT);
    expect(welcomeFigureHeight(WELCOME_FIGURE_MIN_HEIGHT + space[4] - 1)).toBe(0);
    expect(welcomeFigureHeight(0)).toBe(0);
  });

  it("o recorte tem a proporção 160:500 do protótipo e fica dentro da folha", () => {
    const { x, y, width, height } = WELCOME_FIGURE_CROP;
    expect(width / height).toBeCloseTo(160 / 500);
    for (const value of [x, y, width, height]) {
      expect(value).toBeGreaterThanOrEqual(-1);
      expect(value).toBeLessThanOrEqual(1);
    }
    expect(y + height).toBeLessThanOrEqual(1);
  });

  it("usa a folha do personagem e o céu da luz da manhã", () => {
    expect(welcomeFigure()).toBe(EXTRA_ART.character_sheet);
    expect(welcomeSky()).toBe(questScene("morning_sunlight"));
  });
});
