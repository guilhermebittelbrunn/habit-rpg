import { describe, expect, it } from "vitest";
import { RESET_TYPES } from "@/engine/types";
import { CLASS_PORTRAIT_CROP, classPortrait } from "../classArt";
import { EXTRA_ART, EXTRA_ART_NAMES } from "../scenes";

describe("retrato da classe", () => {
  it("cada um dos 8 tipos de reset tem retrato no registro", () => {
    const missing = RESET_TYPES.filter((type) => classPortrait(type) === null);

    expect(RESET_TYPES).toHaveLength(8);
    expect(missing, "tipo de reset sem retrato ligado em EXTRA_ART").toEqual([]);
  });

  it("o retrato de cada tipo de reset é a arte de mesmo nome", () => {
    const extraNames: readonly string[] = EXTRA_ART_NAMES;

    expect(RESET_TYPES.filter((type) => !extraNames.includes(type))).toEqual([]);
    for (const type of RESET_TYPES) {
      expect(classPortrait(type)).toBe(EXTRA_ART[type]);
    }
  });

  it("classe sem arte fica sem retrato", () => {
    const fake = { uri: "starter.webp" };

    expect(classPortrait("starter", {})).toBeNull();
    expect(classPortrait("starter", { starter: null })).toBeNull();
    expect(classPortrait("starter", { starter: fake })).toBe(fake);
    expect(classPortrait("fighter", { starter: fake })).toBeNull();
  });

  it("o recorte do retrato fica dentro da imagem", () => {
    const { x, y, size } = CLASS_PORTRAIT_CROP;

    expect(size).toBeGreaterThan(0);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(x + size).toBeLessThanOrEqual(1);
    expect(y + size).toBeLessThanOrEqual(1);
  });
});
