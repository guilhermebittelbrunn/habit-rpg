import { describe, expect, it } from "vitest";
import { coverFrame } from "../sceneFrame";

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

  it("caixa sem largura ou sem altura não tem recorte", () => {
    expect(coverFrame({ width: 0, height: 156 }, SCENE_RATIO, CENTER)).toBeNull();
    expect(coverFrame({ width: 358, height: 0 }, SCENE_RATIO, CENTER)).toBeNull();
  });
});
