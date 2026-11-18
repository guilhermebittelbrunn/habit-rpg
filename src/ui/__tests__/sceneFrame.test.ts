import { describe, expect, it } from "vitest";
import { coverFrame, coverHeight } from "../sceneFrame";

const SCENE_RATIO = 3 / 2;
const CENTER = { x: 0.5, y: 0.5 };

describe("recorte da cena pelo ponto de foco", () => {
  it("caixa mais larga que 3:2 escala pela largura e desloca o topo pelo foco", () => {
    const frame = coverFrame({ width: 358, height: 156 }, SCENE_RATIO, { x: 0.5, y: 0.3 });

    expect(frame?.width).toBe(358);
    expect(frame?.height).toBeCloseTo(238.667, 3);
    expect(frame?.left).toBeCloseTo(0, 10);
    expect(frame?.top).toBeCloseTo(-24.8, 3);
  });

  it("caixa mais alta que 3:2 escala pela altura e desloca a esquerda pelo foco", () => {
    const frame = coverFrame({ width: 390, height: 300 }, SCENE_RATIO, { x: 0.72, y: 0.3 });

    expect(frame?.width).toBe(450);
    expect(frame?.height).toBe(300);
    expect(frame?.left).toBeCloseTo(-43.2, 3);
    expect(frame?.top).toBeCloseTo(0, 10);
  });

  it("a imagem sempre cobre a caixa inteira", () => {
    for (const box of [
      { width: 343, height: 156 },
      { width: 343, height: 260 },
      { width: 120, height: 400 },
    ]) {
      const frame = coverFrame(box, SCENE_RATIO, CENTER);
      expect(frame).not.toBeNull();
      if (!frame) continue;
      expect(frame.left).toBeLessThanOrEqual(0);
      expect(frame.top).toBeLessThanOrEqual(0);
      expect(frame.left + frame.width).toBeGreaterThanOrEqual(box.width - 1e-9);
      expect(frame.top + frame.height).toBeGreaterThanOrEqual(box.height - 1e-9);
      expect(frame.width / frame.height).toBeCloseTo(SCENE_RATIO, 10);
    }
  });

  it("foco 0 encosta na borda de cima e foco 1 na de baixo", () => {
    const box = { width: 358, height: 156 };
    const top = coverFrame(box, SCENE_RATIO, { x: 0.5, y: 0 });
    const bottom = coverFrame(box, SCENE_RATIO, { x: 0.5, y: 1 });

    expect(top?.top).toBeCloseTo(0, 10);
    expect(bottom ? bottom.top + bottom.height : null).toBeCloseTo(156, 10);
  });

  it("foco 0 encosta na borda da esquerda e foco 1 na da direita", () => {
    const box = { width: 390, height: 300 };
    const left = coverFrame(box, SCENE_RATIO, { x: 0, y: 0.5 });
    const right = coverFrame(box, SCENE_RATIO, { x: 1, y: 0.5 });

    expect(left?.left).toBeCloseTo(0, 10);
    expect(right ? right.left + right.width : null).toBeCloseTo(390, 10);
  });

  describe("arte 9:16 na tela inteira", () => {
    const PORTRAIT_RATIO = 9 / 16;
    const TOP_FOCUS = { x: 0.5, y: 0.3 };

    it("a 390 × 844 perde uns 42 pt de cada lado e mantém o topo", () => {
      const frame = coverFrame({ width: 390, height: 844 }, PORTRAIT_RATIO, TOP_FOCUS);

      expect(frame?.width).toBeCloseTo(474.75, 3);
      expect(frame?.height).toBe(844);
      expect(frame?.left).toBeCloseTo(-42.375, 3);
      expect(frame?.top).toBeCloseTo(0, 10);
    });

    it("a 375 × 667 quase não corta", () => {
      const frame = coverFrame({ width: 375, height: 667 }, PORTRAIT_RATIO, TOP_FOCUS);

      expect(frame?.width).toBeCloseTo(375.1875, 4);
      expect(frame?.height).toBe(667);
      expect(frame?.left).toBeCloseTo(-0.09375, 5);
      expect(frame?.top).toBeCloseTo(0, 10);
    });

    it("tratada como 3:2, a mesma tela fica com um quadro mais de três vezes mais largo", () => {
      const frame = coverFrame({ width: 390, height: 844 }, SCENE_RATIO, TOP_FOCUS);

      expect(frame?.width).toBe(1266);
      expect(frame?.left).toBe(-438);
    });
  });

  it("caixa sem largura ou sem altura não tem recorte", () => {
    expect(coverFrame({ width: 0, height: 156 }, SCENE_RATIO, CENTER)).toBeNull();
    expect(coverFrame({ width: 358, height: 0 }, SCENE_RATIO, CENTER)).toBeNull();
  });
});

describe("altura da capa de capítulo", () => {
  const LANDSCAPE = 580 / 340;
  const PORTRAIT = 470 / 580;

  it("capa que cabe fica inteira, na própria proporção", () => {
    expect(coverHeight(358, LANDSCAPE, 290)).toBeCloseTo(209.862, 3);
  });

  it("capa mais alta que o espaço para no limite de altura", () => {
    expect(coverHeight(343, PORTRAIT, 240)).toBe(240);
  });

  it("sem largura, sem proporção ou sem espaço, a capa não tem altura", () => {
    expect(coverHeight(0, LANDSCAPE, 240)).toBe(0);
    expect(coverHeight(358, 0, 240)).toBe(0);
    expect(coverHeight(358, LANDSCAPE, -10)).toBe(0);
  });
});
