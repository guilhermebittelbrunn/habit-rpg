import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { AmountRepository } from "@/data/repositories/AmountRepository";
import { type CompleteQuestInput, CompletionRepository } from "@/data/repositories/CompletionRepository";
import { SessionRepository } from "@/data/repositories/SessionRepository";
import { SkipRepository } from "@/data/repositories/SkipRepository";
import type { LocalDate, SessionEntry, XpEntry } from "@/engine/types";
import { completionXp } from "@/engine/xp";
import { createMemoryAdapter } from "./memoryAdapter";
import { countRows, seedProgram } from "./programSeed";

const NOW = new Date("2026-11-09T20:00:00.000Z");
const DAY = "2026-11-09";
const FULL_DAY: XpEntry = {
  kind: "full_day",
  amount: 25,
  date: DAY,
  questId: null,
  weekNumber: null,
  streakDays: null,
};

const NEXT_DAY = "2026-11-10";

function fullDayOn(date: LocalDate): XpEntry {
  return { ...FULL_DAY, date };
}

function milestoneOn(date: LocalDate): XpEntry {
  return { kind: "streak_milestone", amount: 50, date, questId: null, weekNumber: null, streakDays: 7 };
}

describe("CompletionRepository", () => {
  let db: DbAdapter;
  let repo: CompletionRepository;
  let programId: number;

  const completeInput = (overrides: Partial<CompleteQuestInput> = {}): CompleteQuestInput => ({
    programId,
    questId: "water",
    date: DAY,
    minimal: false,
    questXp: completionXp({
      questId: overrides.questId ?? "water",
      date: overrides.date ?? DAY,
      minimal: false,
      minimalPhase: false,
      priorCompletions: 0,
    }),
    dayXp: [],
    ...overrides,
  });

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    programId = await seedProgram(db);
    repo = new CompletionRepository(db);
  });

  it("grava a conclusão e o XP dela numa transação", async () => {
    const { completionId, created } = await repo.complete(completeInput(), NOW);

    expect(created).toBe(true);
    expect(await repo.listBetween(programId, DAY, DAY)).toEqual([
      {
        id: completionId,
        programId,
        questId: "water",
        date: DAY,
        minimal: false,
        createdAt: "2026-11-09T20:00:00.000Z",
      },
    ]);
    expect(await db.all("SELECT kind, amount, quest_id, completion_id FROM xp_ledger ORDER BY id")).toEqual([
      { kind: "quest", amount: 25, quest_id: "water", completion_id: completionId },
      { kind: "start_bonus", amount: 10, quest_id: "water", completion_id: completionId },
    ]);
  });

  it("lê de volta a conclusão mínima como booleano", async () => {
    await repo.complete(completeInput({ minimal: true }), NOW);

    expect((await repo.listBetween(programId, DAY, DAY))[0]?.minimal).toBe(true);
  });

  it("toque repetido não duplica a conclusão nem o XP", async () => {
    const first = await repo.complete(completeInput(), NOW);
    const second = await repo.complete(completeInput({ dayXp: [FULL_DAY] }), NOW);

    expect(second).toEqual({ completionId: first.completionId, created: false });
    expect(await countRows(db, "completions")).toBe(1);
    expect(await countRows(db, "xp_ledger")).toBe(2);
  });

  it("grava o bônus do dia uma vez só, mesmo com várias conclusões no dia", async () => {
    await repo.complete(completeInput({ dayXp: [FULL_DAY] }), NOW);
    await repo.complete(completeInput({ questId: "reading", dayXp: [FULL_DAY] }), NOW);

    expect(await db.all("SELECT kind FROM xp_ledger WHERE kind = 'full_day'")).toEqual([
      { kind: "full_day" },
    ]);
  });

  it("o índice parcial recusa um segundo bônus de dia completo no mesmo dia", async () => {
    const insert = () =>
      db.run(
        `INSERT INTO xp_ledger (program_id, kind, amount, date, created_at)
          VALUES (?, 'full_day', 25, ?, ?)`,
        [programId, DAY, NOW.toISOString()],
      );
    await insert();

    await expect(insert()).rejects.toThrow();
  });

  it("desfazer apaga a conclusão e o XP dela e regrava o XP do dia", async () => {
    await repo.complete(completeInput({ dayXp: [FULL_DAY] }), NOW);

    const undone = await repo.undo({ programId, questId: "water", date: DAY, dayXp: [] }, NOW);

    expect(undone).toBe(true);
    expect(await countRows(db, "completions")).toBe(0);
    expect(await countRows(db, "xp_ledger")).toBe(0);
  });

  it("desfazer uma conclusão mantém o XP das outras do mesmo dia", async () => {
    await repo.complete(completeInput(), NOW);
    await repo.complete(completeInput({ questId: "reading", dayXp: [FULL_DAY] }), NOW);

    await repo.undo({ programId, questId: "reading", date: DAY, dayXp: [] }, NOW);

    expect(await db.all("SELECT kind, quest_id FROM xp_ledger ORDER BY id")).toEqual([
      { kind: "quest", quest_id: "water" },
      { kind: "start_bonus", quest_id: "water" },
    ]);
  });

  it("desfazer o que não foi feito devolve false e não mexe no XP do dia", async () => {
    await repo.complete(completeInput({ dayXp: [FULL_DAY] }), NOW);

    expect(await repo.undo({ programId, questId: "reading", date: DAY, dayXp: [] }, NOW)).toBe(false);
    expect(await countRows(db, "xp_ledger")).toBe(3);
  });

  it("falha no XP desfaz a conclusão e lança DB_WRITE_FAILED", async () => {
    const [questEntry] = completeInput().questXp;
    if (!questEntry) throw new Error("no quest XP");

    await expect(
      repo.complete(completeInput({ questXp: [questEntry, questEntry] }), NOW),
    ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
    expect(await countRows(db, "completions")).toBe(0);
    expect(await countRows(db, "xp_ledger")).toBe(0);
  });

  it("countBefore conta as conclusões anteriores da quest em todos os programas", async () => {
    const otherProgram = await seedProgram(db, "2026-09-01");
    await repo.complete(completeInput({ programId: otherProgram, date: "2026-09-01" }), NOW);
    await repo.complete(completeInput({ date: "2026-11-08" }), NOW);
    await repo.complete(completeInput(), NOW);
    await repo.complete(completeInput({ questId: "reading", date: "2026-11-08" }), NOW);

    expect(await repo.countBefore("water", DAY)).toBe(2);
    expect(await repo.countBefore("water", "2026-11-10")).toBe(3);
  });

  it("listEarlierInProfile devolve as conclusões dos programas anteriores do mesmo perfil", async () => {
    const otherProfile = await seedProgram(db, "2026-09-01");
    const nextCycle = await db.run(
      `INSERT INTO programs (profile_id, start_date, end_date, dose_level, created_at)
        SELECT profile_id, '2027-01-14', '2027-03-20', dose_level, created_at FROM programs WHERE id = ?`,
      [programId],
    );
    const nextProgram = nextCycle.lastInsertRowId;
    await repo.complete(completeInput({ date: "2026-11-11" }), NOW);
    await repo.complete(completeInput({ questId: "reading", date: "2026-11-10" }), NOW);
    await repo.complete(completeInput({ programId: otherProfile, date: "2026-09-01" }), NOW);
    await repo.complete(completeInput({ programId: nextProgram, date: "2027-01-14" }), NOW);

    const earlier = await repo.listEarlierInProfile(nextProgram);

    expect(earlier.map(({ programId: id, questId, date }) => ({ id, questId, date }))).toEqual([
      { id: programId, questId: "reading", date: "2026-11-10" },
      { id: programId, questId: "water", date: "2026-11-11" },
    ]);
    expect(await repo.listEarlierInProfile(programId)).toEqual([]);
  });

  it("listBetween devolve as conclusões do programa no intervalo, em ordem de data", async () => {
    await repo.complete(completeInput({ date: "2026-11-11" }), NOW);
    await repo.complete(completeInput({ date: "2026-11-09" }), NOW);
    await repo.complete(completeInput({ date: "2026-11-20" }), NOW);

    const dates = (await repo.listBetween(programId, "2026-11-09", "2026-11-15")).map(({ date }) => date);

    expect(dates).toEqual(["2026-11-09", "2026-11-11"]);
  });
  it("concluir apaga o pulo da mesma quest e dia", async () => {
    const skips = new SkipRepository(db);
    await skips.skip({ programId, questId: "water", date: DAY, reason: "no_time" }, NOW);
    await skips.skip({ programId, questId: "reading", date: DAY, reason: null }, NOW);

    await repo.complete(completeInput(), NOW);

    expect(await db.all("SELECT quest_id FROM skips")).toEqual([{ quest_id: "reading" }]);
  });

  it("laterDays regrava o bônus de hoje na mesma transação", async () => {
    await repo.complete(completeInput({ date: NEXT_DAY, dayXp: [fullDayOn(NEXT_DAY)] }), NOW);

    await repo.complete(
      completeInput({
        dayXp: [fullDayOn(DAY), milestoneOn(DAY)],
        laterDays: [{ date: NEXT_DAY, entries: [] }],
      }),
      NOW,
    );

    expect(
      await db.all("SELECT kind, date FROM xp_ledger WHERE completion_id IS NULL ORDER BY date, kind"),
    ).toEqual([
      { kind: "full_day", date: DAY },
      { kind: "streak_milestone", date: DAY },
    ]);
  });

  it("o marco pode passar de hoje para ontem sem esbarrar no índice de uma vez só", async () => {
    await repo.complete(
      completeInput({ date: NEXT_DAY, dayXp: [fullDayOn(NEXT_DAY), milestoneOn(NEXT_DAY)] }),
      NOW,
    );

    await repo.complete(
      completeInput({
        dayXp: [milestoneOn(DAY)],
        laterDays: [{ date: NEXT_DAY, entries: [fullDayOn(NEXT_DAY)] }],
      }),
      NOW,
    );

    expect(
      await db.all("SELECT kind, date FROM xp_ledger WHERE completion_id IS NULL ORDER BY date, kind"),
    ).toEqual([
      { kind: "streak_milestone", date: DAY },
      { kind: "full_day", date: NEXT_DAY },
    ]);
  });

  it("desfazer com laterDays regrava os dias seguintes", async () => {
    await repo.complete(completeInput({ dayXp: [milestoneOn(DAY)] }), NOW);
    await repo.complete(completeInput({ date: NEXT_DAY, dayXp: [fullDayOn(NEXT_DAY)] }), NOW);

    await repo.undo(
      {
        programId,
        questId: "water",
        date: DAY,
        dayXp: [],
        laterDays: [{ date: NEXT_DAY, entries: [milestoneOn(NEXT_DAY)] }],
      },
      NOW,
    );

    expect(await db.all("SELECT kind, date FROM xp_ledger WHERE completion_id IS NULL")).toEqual([
      { kind: "streak_milestone", date: NEXT_DAY },
    ]);
  });

  const waterXpOn = (date: LocalDate, priorCompletions: number) =>
    completionXp({ questId: "water", date, minimal: false, minimalPhase: false, priorCompletions });

  const completionXpByDay = () =>
    db.all(
      `SELECT c.date, x.kind, x.amount FROM xp_ledger x JOIN completions c ON c.id = x.completion_id
        ORDER BY c.date, x.kind`,
    );

  it("laterQuestXp regrava o XP da conclusão seguinte da mesma quest", async () => {
    await repo.complete(completeInput({ date: NEXT_DAY, questXp: waterXpOn(NEXT_DAY, 20) }), NOW);

    await repo.complete(
      completeInput({
        questXp: waterXpOn(DAY, 20),
        laterQuestXp: [{ date: NEXT_DAY, entries: waterXpOn(NEXT_DAY, 21) }],
      }),
      NOW,
    );

    expect(await completionXpByDay()).toEqual([
      { date: DAY, kind: "quest", amount: 25 },
      { date: DAY, kind: "start_bonus", amount: 10 },
      { date: NEXT_DAY, kind: "quest", amount: 25 },
    ]);
  });

  it("desfazer com laterQuestXp devolve o bônus de início à conclusão seguinte", async () => {
    await repo.complete(completeInput({ questXp: waterXpOn(DAY, 20) }), NOW);
    await repo.complete(completeInput({ date: NEXT_DAY, questXp: waterXpOn(NEXT_DAY, 21) }), NOW);

    await repo.undo(
      {
        programId,
        questId: "water",
        date: DAY,
        dayXp: [],
        laterQuestXp: [{ date: NEXT_DAY, entries: waterXpOn(NEXT_DAY, 20) }],
      },
      NOW,
    );

    expect(await completionXpByDay()).toEqual([
      { date: NEXT_DAY, kind: "quest", amount: 25 },
      { date: NEXT_DAY, kind: "start_bonus", amount: 10 },
    ]);
  });

  it("concluir tudo, desfazer uma e concluir de novo deixa um full_day no dia", async () => {
    await repo.complete(completeInput(), NOW);
    await repo.complete(completeInput({ questId: "reading", dayXp: [FULL_DAY] }), NOW);
    await repo.undo({ programId, questId: "reading", date: DAY, dayXp: [] }, NOW);
    await repo.complete(completeInput({ questId: "reading", dayXp: [FULL_DAY] }), NOW);

    expect(await db.get("SELECT COUNT(*) AS total FROM xp_ledger WHERE kind = 'full_day'")).toEqual({
      total: 1,
    });
    expect(await countRows(db, "completions")).toBe(2);
  });

  it("falha no laterDays desfaz a conclusão, o XP e a remoção do pulo", async () => {
    await new SkipRepository(db).skip({ programId, questId: "water", date: DAY, reason: null }, NOW);

    await expect(
      repo.complete(
        completeInput({
          dayXp: [FULL_DAY],
          laterDays: [{ date: NEXT_DAY, entries: [milestoneOn(NEXT_DAY), milestoneOn(NEXT_DAY)] }],
        }),
        NOW,
      ),
    ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
    expect(await countRows(db, "completions")).toBe(0);
    expect(await countRows(db, "xp_ledger")).toBe(0);
    expect(await countRows(db, "skips")).toBe(1);
  });

  describe("quantidade do dia", () => {
    const amountOf = async () => (await new AmountRepository(db).listOn(programId, DAY))[0]?.amount ?? null;

    it("concluir com amount grava conclusão, XP e quantidade na mesma transação", async () => {
      const { created } = await repo.complete(completeInput({ amount: 2 }), NOW);

      expect(created).toBe(true);
      expect(await countRows(db, "completions")).toBe(1);
      expect(await countRows(db, "xp_ledger")).toBe(2);
      expect(await amountOf()).toBe(2);
    });

    it("concluir sem amount não cria quantidade", async () => {
      await repo.complete(completeInput(), NOW);

      expect(await countRows(db, "quest_amounts")).toBe(0);
    });

    it("desfazer com amount apaga a conclusão e grava o total que sobrou", async () => {
      await repo.complete(completeInput({ amount: 2 }), NOW);

      expect(await repo.undo({ programId, questId: "water", date: DAY, dayXp: [], amount: 1.75 }, NOW)).toBe(
        true,
      );
      expect(await countRows(db, "completions")).toBe(0);
      expect(await countRows(db, "xp_ledger")).toBe(0);
      expect(await amountOf()).toBe(1.75);
    });

    it("segundo toque na mesma quest e dia ainda grava o total", async () => {
      await repo.complete(completeInput({ amount: 2 }), NOW);
      const { created } = await repo.complete(completeInput({ amount: 2.25 }), NOW);

      expect(created).toBe(false);
      expect(await countRows(db, "xp_ledger")).toBe(2);
      expect(await amountOf()).toBe(2.25);
    });

    it("falha no XP desfaz a conclusão e a quantidade", async () => {
      const [questEntry] = completeInput().questXp;
      if (!questEntry) throw new Error("no quest XP");

      await expect(
        repo.complete(completeInput({ questXp: [questEntry, questEntry], amount: 2 }), NOW),
      ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
      expect(await countRows(db, "completions")).toBe(0);
      expect(await countRows(db, "xp_ledger")).toBe(0);
      expect(await countRows(db, "quest_amounts")).toBe(0);
    });

    it("falha no desfazer mantém a conclusão, o XP e o total anterior", async () => {
      await repo.complete(completeInput({ amount: 2 }), NOW);

      await expect(
        repo.undo(
          {
            programId,
            questId: "water",
            date: DAY,
            dayXp: [FULL_DAY],
            laterDays: [{ date: NEXT_DAY, entries: [milestoneOn(NEXT_DAY), milestoneOn(NEXT_DAY)] }],
            amount: 1.75,
          },
          NOW,
        ),
      ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
      expect(await countRows(db, "completions")).toBe(1);
      expect(await countRows(db, "xp_ledger")).toBe(2);
      expect(await amountOf()).toBe(2);
    });
  });

  describe("registro da sessão do dia", () => {
    const TWO_KM: SessionEntry = { kind: "distance", distanceKm: 2 };
    const SHORT: SessionEntry = { kind: "time_speed", minutes: 5, speedKmh: 4.5 };
    const treadmill = (overrides: Partial<CompleteQuestInput> = {}) =>
      completeInput({
        questId: "treadmill",
        questXp: completionXp({
          questId: "treadmill",
          date: DAY,
          minimal: false,
          minimalPhase: false,
          priorCompletions: 0,
        }),
        ...overrides,
      });
    const sessionOf = async () => (await new SessionRepository(db).listOn(programId, DAY))[0]?.entry ?? null;

    it("complete com sessão grava o registro na mesma transação", async () => {
      const { created } = await repo.complete(treadmill({ session: TWO_KM }), NOW);

      expect(created).toBe(true);
      expect(await countRows(db, "completions")).toBe(1);
      expect(await sessionOf()).toEqual(TWO_KM);
    });

    it("segundo toque com sessão troca o registro e não duplica a conclusão", async () => {
      await repo.complete(treadmill({ session: TWO_KM }), NOW);
      const longer: SessionEntry = { kind: "time_speed", minutes: 30, speedKmh: 6 };
      const { created } = await repo.complete(treadmill({ session: longer }), NOW);

      expect(created).toBe(false);
      expect(await countRows(db, "completions")).toBe(1);
      expect(await countRows(db, "quest_sessions")).toBe(1);
      expect(await sessionOf()).toEqual(longer);
    });

    it("undo com sessão grava o registro abaixo da meta e apaga a conclusão", async () => {
      await repo.complete(treadmill({ session: TWO_KM }), NOW);

      expect(
        await repo.undo({ programId, questId: "treadmill", date: DAY, dayXp: [], session: SHORT }, NOW),
      ).toBe(true);
      expect(await countRows(db, "completions")).toBe(0);
      expect(await countRows(db, "xp_ledger")).toBe(0);
      expect(await sessionOf()).toEqual(SHORT);
    });

    it("SL-R10: undo sem sessão apaga o registro do dia", async () => {
      await repo.complete(treadmill({ session: TWO_KM }), NOW);

      expect(await repo.undo({ programId, questId: "treadmill", date: DAY, dayXp: [] }, NOW)).toBe(true);
      expect(await countRows(db, "completions")).toBe(0);
      expect(await countRows(db, "quest_sessions")).toBe(0);
    });

    it("SL-R10: undo de outra quest não apaga o registro da esteira", async () => {
      await repo.complete(treadmill({ session: TWO_KM }), NOW);
      await repo.complete(completeInput(), NOW);

      await repo.undo({ programId, questId: "water", date: DAY, dayXp: [] }, NOW);

      expect(await sessionOf()).toEqual(TWO_KM);
    });

    it("complete sem sessão não toca o registro parcial", async () => {
      await new SessionRepository(db).set({ programId, questId: "treadmill", date: DAY, entry: SHORT }, NOW);

      await repo.complete(treadmill(), NOW);

      expect(await countRows(db, "completions")).toBe(1);
      expect(await sessionOf()).toEqual(SHORT);
    });

    it("falha no XP desfaz a conclusão e o registro", async () => {
      const [questEntry] = treadmill().questXp;
      if (!questEntry) throw new Error("no quest XP");

      await expect(
        repo.complete(treadmill({ questXp: [questEntry, questEntry], session: TWO_KM }), NOW),
      ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
      expect(await countRows(db, "completions")).toBe(0);
      expect(await countRows(db, "quest_sessions")).toBe(0);
    });
  });
});
