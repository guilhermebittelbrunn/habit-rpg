import { describe, expect, it } from "vitest";
import { RADAR_MAX_SIZE, SCREEN_GUTTER, space } from "@/ui/tokens";
import { radarSize } from "../radarSize";

describe("tamanho do radar no card", () => {
  it("desconta a margem da tela e o padding do card dos dois lados", () => {
    expect(radarSize(375)).toBe(375 - 2 * SCREEN_GUTTER - 2 * space[4]);
    expect(radarSize(390)).toBe(390 - 2 * SCREEN_GUTTER - 2 * space[4]);
  });

  it("para no teto do radar em telas largas", () => {
    expect(radarSize(1024)).toBe(RADAR_MAX_SIZE);
  });

  it("chega ao teto exatamente na largura que o comporta", () => {
    const widthAtCap = RADAR_MAX_SIZE + 2 * SCREEN_GUTTER + 2 * space[4];

    expect(radarSize(widthAtCap)).toBe(RADAR_MAX_SIZE);
    expect(radarSize(widthAtCap - 1)).toBe(RADAR_MAX_SIZE - 1);
  });
});
