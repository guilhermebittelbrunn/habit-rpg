import { describe, expect, it } from "vitest";
import { barHeight } from "../meter";

const CHART = 96;
const MIN = 4;

describe("altura da barra de constância", () => {
  it("sem nada agendado, a coluna fica vazia", () => {
    expect(barHeight(null, CHART, MIN)).toBe(0);
  });

  it("0% mostra o traço mínimo", () => {
    expect(barHeight(0, CHART, MIN)).toBe(MIN);
  });

  it("50% ocupa metade do gráfico e 100% o gráfico inteiro", () => {
    expect(barHeight(0.5, CHART, MIN)).toBe(CHART / 2);
    expect(barHeight(1, CHART, MIN)).toBe(CHART);
  });

  it("parcela pequena nunca fica abaixo do traço de 0%", () => {
    expect(barHeight(0.01, CHART, MIN)).toBe(MIN);
  });

  it("valores fora de 0 a 1 ficam presos", () => {
    expect(barHeight(1.5, CHART, MIN)).toBe(CHART);
    expect(barHeight(-0.2, CHART, MIN)).toBe(MIN);
  });
});
