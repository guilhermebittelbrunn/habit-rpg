import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { contractOptions, keptContract, needsContract, reachedMilestones } from "@/engine/xp";
import { programInfoBuilder } from "./fixtures/builders";

const PROGRAM = programInfoBuilder();

function day(dayNumber: number) {
  return addDays(PROGRAM.startDate, dayNumber - 1);
}

describe("opções do contrato (MS-R1)", () => {
  it("oferece os contratos de 7, 14, 30 e 50 dias com bônus de 50, 100, 200 e 300 XP, em ordem", () => {
    expect(contractOptions()).toEqual([
      { days: 7, xp: 50 },
      { days: 14, xp: 100 },
      { days: 30, xp: 200 },
      { days: 50, xp: 300 },
    ]);
  });
});

describe("quando pedir o contrato (MS-R2)", () => {
  it("pede o contrato a um programa sem contrato no Dia 1", () => {
    expect(needsContract(PROGRAM, day(1))).toBe(true);
  });

  it("pede antes do Dia 1", () => {
    expect(needsContract(PROGRAM, day(-2))).toBe(true);
  });

  it("não pede quando já há contrato", () => {
    expect(needsContract({ ...PROGRAM, streakContract: 14 }, day(10))).toBe(false);
  });

  it("pede no próprio Dia 66", () => {
    expect(needsContract(PROGRAM, PROGRAM.endDate)).toBe(true);
  });

  it("não pede depois do Dia 66", () => {
    expect(needsContract(PROGRAM, addDays(PROGRAM.endDate, 1))).toBe(false);
  });

  it("recusa hoje fora do formato", () => {
    expect(() => needsContract(PROGRAM, "11/11/2026")).toThrow(
      expect.objectContaining({ code: "INVALID_PROGRESS_INPUT" }),
    );
  });
});

describe("marcos atingidos", () => {
  it("lista 7 e 14 com streak 14", () => {
    expect(reachedMilestones(14)).toEqual([7, 14]);
  });

  it("não lista nada abaixo de 7", () => {
    expect(reachedMilestones(6)).toEqual([]);
  });

  it("lista todos a partir de 50", () => {
    expect(reachedMilestones(66)).toEqual([7, 14, 30, 50]);
  });
});

describe("contrato cumprido (AM-R1)", () => {
  const milestone = (streakDays: number) => ({ kind: "streak_milestone" as const, streakDays });
  const fullDay = { kind: "full_day" as const, streakDays: null };

  it("programa sem contrato não tem contrato cumprido, mesmo com um bônus de marco no livro", () => {
    expect(keptContract(programInfoBuilder(), [milestone(14)])).toBeNull();
  });

  it("contrato de 14 sem o bônus do marco ainda não foi cumprido", () => {
    expect(keptContract(programInfoBuilder({ streakContract: 14 }), [fullDay])).toBeNull();
  });

  it("contrato de 14 com o bônus do marco de 14 no livro está cumprido", () => {
    expect(keptContract(programInfoBuilder({ streakContract: 14 }), [fullDay, milestone(14)])).toBe(14);
  });

  it("um bônus de marco de outro número não cumpre o contrato", () => {
    expect(keptContract(programInfoBuilder({ streakContract: 14 }), [milestone(7)])).toBeNull();
  });

  it("desfazer o dia que pagou o bônus deixa o livro sem ele e o contrato volta a não cumprido", () => {
    expect(keptContract(programInfoBuilder({ streakContract: 14 }), [])).toBeNull();
  });
});
