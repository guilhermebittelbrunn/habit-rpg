import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { BUILDING_LAST_DAY, FOUNDATION_LAST_DAY, PROGRAM_DAYS } from "@/engine/constants";
import {
  journeyView,
  type PhaseScreenInput,
  phaseChangeCelebration,
  phaseScreenDue,
  phaseTimeline,
  programPhases,
} from "@/engine/progression";
import type { LocalDate } from "@/engine/types";
import { programInfoBuilder } from "./fixtures/builders";

const PROGRAM = programInfoBuilder();

function day(dayNumber: number): LocalDate {
  return addDays(PROGRAM.startDate, dayNumber - 1);
}

function due(dayNumber: number, overrides: Partial<PhaseScreenInput> = {}) {
  return phaseScreenDue({
    program: PROGRAM,
    today: day(dayNumber),
    shown: null,
    reviewPending: false,
    ...overrides,
  });
}

describe("tela da troca de fase (MP-R1)", () => {
  it("abre a construção no Dia 22 e a consolidação no Dia 45", () => {
    expect(due(FOUNDATION_LAST_DAY + 1)).toBe("building");
    expect(due(BUILDING_LAST_DAY + 1, { shown: "building" })).toBe("consolidation");
  });

  it("o Dia 21 e o Dia 44 ainda não abrem a fase seguinte", () => {
    expect(due(FOUNDATION_LAST_DAY)).toBeNull();
    expect(due(BUILDING_LAST_DAY, { shown: "building" })).toBeNull();
  });

  it("abre a construção na primeira abertura depois do Dia 22, se ainda não foi vista", () => {
    expect(due(30)).toBe("building");
  });

  it("a fase não espera a revisão da semana (MP-D7)", () => {
    expect(due(FOUNDATION_LAST_DAY + 1, { reviewPending: true })).toBe("building");
  });
});

describe("fundação sem tela (MP-R2)", () => {
  it("não abre nada na fundação nem antes do Dia 1", () => {
    expect(due(1)).toBeNull();
    expect(due(10)).toBeNull();
    expect(due(0)).toBeNull();
    expect(due(-5)).toBeNull();
  });
});

describe("uma vez por programa (MP-R3)", () => {
  it("tela já vista não volta", () => {
    expect(due(23, { shown: "building" })).toBeNull();
    expect(due(50, { shown: "consolidation" })).toBeNull();
    expect(due(PROGRAM_DAYS + 3, { shown: "after" })).toBeNull();
  });

  it("uma marca posterior também cobre a fase anterior", () => {
    expect(due(30, { shown: "consolidation" })).toBeNull();
  });
});

describe("fases puladas não acumulam (MP-R4)", () => {
  it("primeira abertura no Dia 50 mostra só a consolidação", () => {
    expect(due(50)).toBe("consolidation");
  });

  it("depois do Dia 66 mostra só o fim do ciclo", () => {
    expect(due(PROGRAM_DAYS + 1)).toBe("after");
    expect(due(PROGRAM_DAYS + 1, { shown: "building" })).toBe("after");
  });
});

describe("fim do ciclo (MP-R5)", () => {
  it("Dia 66 ainda não abre o fim do ciclo", () => {
    expect(due(PROGRAM_DAYS, { shown: "consolidation" })).toBeNull();
  });

  it("fim do ciclo espera a revisão da semana 10", () => {
    expect(due(PROGRAM_DAYS + 1, { shown: "consolidation", reviewPending: true })).toBeNull();
    expect(due(PROGRAM_DAYS + 1, { shown: "consolidation", reviewPending: false })).toBe("after");
  });

  it("vale para qualquer abertura depois do Dia 66", () => {
    expect(due(PROGRAM_DAYS + 40, { shown: "consolidation" })).toBe("after");
  });
});

describe("linha das fases (MP-R7)", () => {
  it("as três fases têm 21, 23 e 22 dias e cobrem os 66 dias", () => {
    const spans = programPhases();

    expect(spans.map((span) => [span.phase, span.firstDay, span.lastDay, span.days])).toEqual([
      ["foundation", 1, 21, 21],
      ["building", 22, 44, 23],
      ["consolidation", 45, 66, 22],
    ]);
    expect(spans.reduce((sum, span) => sum + span.days, 0)).toBe(PROGRAM_DAYS);
  });

  it("linha das fases no Dia 22, no Dia 44 e no Dia 66", () => {
    const view = (dayNumber: number) =>
      phaseTimeline(dayNumber).map((segment) => [segment.status, segment.daysIn]);

    expect(view(22)).toEqual([
      ["done", 21],
      ["current", 1],
      ["next", 0],
    ]);
    expect(view(44)).toEqual([
      ["done", 21],
      ["current", 23],
      ["next", 0],
    ]);
    expect(view(66)).toEqual([
      ["done", 21],
      ["done", 23],
      ["current", 22],
    ]);
  });

  it("depois do Dia 66 as três estão cheias", () => {
    expect(phaseTimeline(70).every((segment) => segment.status === "done")).toBe(true);
  });
});

describe("dados da tela da fase", () => {
  it("a construção é a fase 2 de 3, com o dia em que a tela abriu", () => {
    expect(phaseChangeCelebration(PROGRAM, day(24), "building")).toMatchObject({
      phase: "building",
      dayNumber: 24,
      phaseNumber: 2,
      phaseCount: 3,
    });
  });

  it("a consolidação é a fase 3 de 3, com a linha do dia", () => {
    const celebration = phaseChangeCelebration(PROGRAM, day(45), "consolidation");

    expect(celebration).toMatchObject({ phaseNumber: 3, dayNumber: 45 });
    expect(celebration.timeline).toEqual(phaseTimeline(45));
  });
});

describe("mapa da jornada (JM-R1 a JM-R4)", () => {
  const focusOf = (dayNumber: number) => {
    const { focus } = journeyView(dayNumber);
    return focus && [focus.phase, focus.daysIn, focus.days];
  };
  const statuses = (dayNumber: number) => journeyView(dayNumber).regions.map((region) => region.status);

  it("Dia 1 está no dia 1 de 21 da fundação (JM-R1)", () => {
    expect(focusOf(1)).toEqual(["foundation", 1, 21]);
    expect(statuses(1)).toEqual(["current", "next", "next"]);
  });

  it("Dia 30 está no dia 9 de 23 da construção (JM-R1)", () => {
    expect(focusOf(30)).toEqual(["building", 9, 23]);
    expect(statuses(30)).toEqual(["done", "current", "next"]);
  });

  it("Dia 50: fundação e construção concluídas, consolidação em foco com 6 de 22 (JM-R2)", () => {
    const view = journeyView(50);

    expect(statuses(50)).toEqual(["done", "done", "current"]);
    expect(focusOf(50)).toEqual(["consolidation", 6, 22]);
    expect(view.finished).toBe(false);
  });

  it("Dia 21 e Dia 22 trocam o foco da fundação para a construção (JM-R2)", () => {
    expect(focusOf(FOUNDATION_LAST_DAY)).toEqual(["foundation", 21, 21]);
    expect(focusOf(FOUNDATION_LAST_DAY + 1)).toEqual(["building", 1, 23]);
    expect(focusOf(BUILDING_LAST_DAY + 1)).toEqual(["consolidation", 1, 22]);
  });

  it("Dia 66 mantém a consolidação em foco sem concluir; Dia 67 conclui a jornada (JM-R3)", () => {
    expect(focusOf(PROGRAM_DAYS)).toEqual(["consolidation", 22, 22]);
    expect(journeyView(PROGRAM_DAYS).finished).toBe(false);

    const after = journeyView(PROGRAM_DAYS + 1);
    expect(focusOf(PROGRAM_DAYS + 1)).toEqual(["consolidation", 22, 22]);
    expect(after.finished).toBe(true);
    expect(statuses(PROGRAM_DAYS + 1)).toEqual(["done", "done", "done"]);
  });

  it("Dia 0 e Dia −3 não têm região em foco (JM-R4)", () => {
    for (const dayNumber of [0, -3]) {
      const view = journeyView(dayNumber);
      expect(view.focus).toBeNull();
      expect(view.finished).toBe(false);
      expect(statuses(dayNumber)).toEqual(["next", "next", "next"]);
    }
  });

  it("a mesma entrada dá a mesma jornada", () => {
    expect(journeyView(30)).toEqual(journeyView(30));
  });
});

describe("determinismo e entrada inválida", () => {
  it("a mesma entrada dá a mesma tela", () => {
    expect(due(50)).toBe(due(50));
    expect(phaseChangeCelebration(PROGRAM, day(22), "building")).toEqual(
      phaseChangeCelebration(PROGRAM, day(22), "building"),
    );
  });

  it("recusa hoje fora do formato", () => {
    expect(() =>
      phaseScreenDue({ program: PROGRAM, today: "22/11/2026", shown: null, reviewPending: false }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_PROGRESS_INPUT", details: { field: "date" } }));
  });

  it("recusa a data 2026-02-30 na tela da fase", () => {
    expect(() => phaseChangeCelebration(PROGRAM, "2026-02-30", "building")).toThrowError(
      expect.objectContaining({ code: "INVALID_PROGRESS_INPUT" }),
    );
  });
});
