import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { buildPlan } from "@/engine/planner";
import { nextCycle } from "@/engine/progression";
import type { Answers, NextCycle, Plan, Profile } from "@/engine/types";
import { createMemoryAdapter } from "./memoryAdapter";

const NOW = new Date("2026-11-09T10:00:00.000Z");
const NEXT_NOW = new Date("2027-01-14T12:00:00.000Z");
const NEXT_START = "2027-01-14";

const ANSWERS: Answers = {
  A1: "neutral",
  A2: ["career"],
  F1: ["organization"],
  V1: ["alcohol"],
  S1: "good",
  S2: "wake_earlier",
  S3: "between_6_7",
  S4: "healthy",
  S5: "very",
  S6: "high_performance",
  S7: 10,
  S8: "max",
  S9: "min_60_plus",
  S10: "morning",
  S11: ["wake_up", "breakfast", "dinner"],
};

const PROFILE: Profile = {
  pillars: { body: 60, mind: 60, rest: 60, fuel: 60, drive: 45, connection: 60, purpose: 60 },
  focus: "drive",
  resetType: "challenger",
  day1Attributes: { CON: 50, FOC: 46, DIS: 48, STR: 50, WIS: 50 },
};

const PLAN: Plan = buildPlan({
  signals: {
    lifeState: "neutral",
    areas: [{ area: "career", weight: 3 }],
    healthGoals: [],
    trainingDays: null,
    obstacle: null,
    restrictions: [],
    equipment: [],
    modalities: [],
    recentActivity: null,
    heightCm: null,
    weightKg: null,
    mindIssues: [],
    coping: [],
    vices: ["alcohol"],
    relapseTrigger: "stress",
    crisisPhase: null,
    crisisNeed: null,
    workFocuses: ["organization"],
    socialFocus: null,
    purposeFocuses: [],
    sleepQuality: "good",
    sleepHelp: "wake_earlier",
    wakeTarget: "between_6_7",
    diet: "healthy",
    rhythm: "very",
    discipline: "high_performance",
    confidence: 10,
    challenge: "max",
    dailyMinutes: 60,
    preferredTime: "morning",
    anchors: ["wake_up", "breakfast", "dinner"],
    availableWeekdays: [0, 1, 2, 3, 4, 5, 6],
  },
  profile: PROFILE,
  baseline: null,
  healthSource: "appleHealth",
  medianWakeTime: "07:30",
  startDate: "2026-11-09",
});

describe("ProgramRepository", () => {
  let db: DbAdapter;
  let repo: ProgramRepository;
  let profileId: number;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    const answersId = await new AnswersRepository(db).save(ANSWERS, NOW);
    profileId = await new ProfileRepository(db).save(
      { answersId, profile: PROFILE, baseline: null, healthSource: null },
      NOW,
    );
    repo = new ProgramRepository(db);
  });

  it("o plano de referência tem abstinência com substituto, quest sim/não e horário de sono", () => {
    expect(PLAN.quests.map((quest) => quest.questId)).toEqual(
      expect.arrayContaining(["no_alcohol", "environment", "wake_on_time"]),
    );
  });

  it("devolve null quando não há programa gravado", async () => {
    expect(await repo.getLatest()).toBeNull();
  });

  it("grava o programa, uma linha por quest e a semana 1", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);

    expect(await repo.getLatest()).toEqual({
      id,
      profileId,
      startDate: "2026-11-09",
      endDate: "2027-01-13",
      doseLevel: PLAN.doseLevel,
      streakContract: null,
      commitmentSignedAt: null,
      phaseShown: null,
      createdAt: "2026-11-09T10:00:00.000Z",
    });
    expect(await db.get("SELECT COUNT(*) AS total FROM quests_state")).toEqual({ total: PLAN.quests.length });
    expect(await db.get("SELECT COUNT(*) AS total FROM plan_weeks")).toEqual({ total: 1 });
  });

  it("lê de volta a âncora, a faixa da meta, o substituto e o início de cada quest", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);

    const states = await repo.getQuestStates(id);

    expect(
      states.map(({ questId, anchor, goal, substitute, startDate }) => ({
        questId,
        anchor,
        goal,
        substitute,
        startDate,
      })),
    ).toEqual(
      PLAN.quests.map(({ questId, anchor, goal, substitute }) => ({
        questId,
        anchor,
        goal,
        substitute,
        startDate: "2026-11-09",
      })),
    );
    expect(states.find((state) => state.questId === "no_alcohol")?.substitute).toBe("guided_breathing");
    expect(states.find((state) => state.questId === "water")?.substitute).toBeNull();
    expect(states.find((state) => state.questId === "wake_on_time")?.goal).toEqual({
      kind: "wake_time",
      start: 450,
      target: 420,
    });
  });

  it("grava na semana 1 a meta inicial, a frequência, os dias e se a quest é flexível", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);

    const week = await repo.getWeek(id, 1);

    expect(week).toMatchObject({ programId: id, weekNumber: 1, startDate: "2026-11-09" });
    expect(week?.items).toEqual(
      PLAN.quests.map((quest) => ({
        questId: quest.questId,
        goal: quest.goal.kind === "yes_no" ? null : quest.goal.start,
        frequency: quest.frequency,
        days: quest.days,
        flexible: quest.flexible,
        rampSteps: 0,
      })),
    );
    expect(week?.items.find((item) => item.questId === "environment")?.goal).toBeNull();
    expect(week?.items.find((item) => item.questId === "wake_on_time")?.goal).toBe(450);
  });

  it("toda quest do plano começa ativa, sem data de status e com origem no plano", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);

    const states = await repo.getQuestStates(id);

    expect(states.map(({ status, statusSince, origin }) => ({ status, statusSince, origin }))).toEqual(
      PLAN.quests.map(() => ({ status: "active", statusSince: null, origin: "plan" })),
    );
  });

  it("getWeeks devolve as semanas do programa em ordem", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);
    await db.run(
      "INSERT INTO plan_weeks (program_id, week_number, start_date, items, created_at) VALUES (?, ?, ?, ?, ?)",
      [id, 3, "2026-11-23", "[]", NOW.toISOString()],
    );
    await db.run(
      "INSERT INTO plan_weeks (program_id, week_number, start_date, items, created_at) VALUES (?, ?, ?, ?, ?)",
      [id, 2, "2026-11-16", "[]", NOW.toISOString()],
    );

    const weeks = await repo.getWeeks(id);

    expect(weeks.map(({ weekNumber, startDate }) => ({ weekNumber, startDate }))).toEqual([
      { weekNumber: 1, startDate: "2026-11-09" },
      { weekNumber: 2, startDate: "2026-11-16" },
      { weekNumber: 3, startDate: "2026-11-23" },
    ]);
    expect(weeks[0]?.items.every((item) => item.rampSteps === 0)).toBe(true);
  });

  it("item gravado sem rampSteps volta com rampSteps 0", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);
    const legacyItem = {
      questId: "water",
      goal: 2,
      frequency: 7,
      days: [0, 1, 2, 3, 4, 5, 6],
      flexible: false,
    };
    await db.run(
      "INSERT INTO plan_weeks (program_id, week_number, start_date, items, created_at) VALUES (?, ?, ?, ?, ?)",
      [id, 2, "2026-11-16", JSON.stringify([legacyItem]), NOW.toISOString()],
    );

    expect((await repo.getWeek(id, 2))?.items).toEqual([{ ...legacyItem, rampSteps: 0 }]);
  });

  it("setStreakContract grava o contrato de streak do programa", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);

    await repo.setStreakContract(id, 14);

    expect((await repo.getLatest())?.streakContract).toBe(14);
  });

  it("signContract grava o contrato e o instante da assinatura juntos", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);

    await repo.signContract(id, 30, new Date("2026-11-09T10:05:00.000Z"));

    expect(await repo.getLatest()).toMatchObject({
      streakContract: 30,
      commitmentSignedAt: "2026-11-09T10:05:00.000Z",
    });
  });

  it("signContract só mexe no programa indicado", async () => {
    const first = await repo.create({ profileId, plan: PLAN }, NOW);
    await repo.create({ profileId, plan: PLAN }, NOW);

    await repo.signContract(first, 7, NOW);

    expect(await repo.getLatest()).toMatchObject({ streakContract: null, commitmentSignedAt: null });
  });

  it("signContract que falha vira DB_WRITE_FAILED", async () => {
    const broken = new ProgramRepository({
      ...db,
      run: async () => {
        throw new Error("disk full");
      },
    });

    await expect(broken.signContract(1, 7, NOW)).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
  });

  it("programa novo nasce com phase_shown nulo", async () => {
    await repo.create({ profileId, plan: PLAN }, NOW);
    const latestId = await repo.create({ profileId, plan: PLAN }, NOW);

    expect(await repo.getLatest()).toMatchObject({ id: latestId, phaseShown: null });
  });

  it("markPhaseShown grava a tela de fase e getLatest lê de volta", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);

    await repo.markPhaseShown(id, "building");
    expect((await repo.getLatest())?.phaseShown).toBe("building");

    await repo.markPhaseShown(id, "after");
    expect((await repo.getLatest())?.phaseShown).toBe("after");
  });

  it("markPhaseShown só mexe no programa indicado", async () => {
    const first = await repo.create({ profileId, plan: PLAN }, NOW);
    await repo.create({ profileId, plan: PLAN }, NOW);

    await repo.markPhaseShown(first, "consolidation");

    expect((await repo.getLatest())?.phaseShown).toBeNull();
  });

  it("phase_shown fora da lista é lido como null", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);
    await db.run("UPDATE programs SET phase_shown = 'foundation' WHERE id = ?", [id]);

    expect((await repo.getLatest())?.phaseShown).toBeNull();
  });

  it("markPhaseShown que falha vira DB_WRITE_FAILED", async () => {
    const broken = new ProgramRepository({
      ...db,
      run: async () => {
        throw new Error("disk full");
      },
    });

    await expect(broken.markPhaseShown(1, "building")).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
  });

  it("devolve null para uma semana que ainda não foi gravada", async () => {
    const id = await repo.create({ profileId, plan: PLAN }, NOW);
    expect(await repo.getWeek(id, 2)).toBeNull();
  });

  it("getLatest devolve o último programa gravado", async () => {
    await repo.create({ profileId, plan: PLAN }, NOW);
    const latestId = await repo.create(
      { profileId, plan: { ...PLAN, startDate: "2026-11-16", endDate: "2027-01-20" } },
      new Date("2026-11-16T10:00:00.000Z"),
    );

    expect((await repo.getLatest())?.id).toBe(latestId);
    expect((await repo.getLatest())?.startDate).toBe("2026-11-16");
  });

  it("getFirstStartDate devolve o Dia 1 do primeiro programa do aparelho", async () => {
    expect(await repo.getFirstStartDate()).toBeNull();

    await repo.create({ profileId, plan: PLAN }, NOW);
    await repo.create(
      { profileId, plan: { ...PLAN, startDate: "2026-11-16", endDate: "2027-01-20" } },
      new Date("2026-11-16T10:00:00.000Z"),
    );

    expect(await repo.getFirstStartDate()).toBe(PLAN.startDate);
  });

  it("lança DB_WRITE_FAILED quando profile_id não existe e não grava nada", async () => {
    await expect(repo.create({ profileId: 999, plan: PLAN }, NOW)).rejects.toMatchObject({
      code: "DB_WRITE_FAILED",
    });
    expect(await db.get("SELECT COUNT(*) AS total FROM quests_state")).toEqual({ total: 0 });
  });

  it("quest repetida no plano falha na UNIQUE e desfaz o programa inteiro", async () => {
    const [first] = PLAN.quests;
    if (!first) throw new Error("reference plan is empty");
    const duplicated: Plan = { ...PLAN, quests: [...PLAN.quests, first] };

    await expect(repo.create({ profileId, plan: duplicated }, NOW)).rejects.toMatchObject({
      code: "DB_WRITE_FAILED",
    });

    expect(await repo.getLatest()).toBeNull();
    expect(await db.get("SELECT COUNT(*) AS total FROM quests_state")).toEqual({ total: 0 });
    expect(await db.get("SELECT COUNT(*) AS total FROM plan_weeks")).toEqual({ total: 0 });
  });

  it("apagar o perfil apaga o programa, os estados das quests e as semanas", async () => {
    await repo.create({ profileId, plan: PLAN }, NOW);

    await db.run("DELETE FROM profiles WHERE id = ?", [profileId]);

    expect(await repo.getLatest()).toBeNull();
    expect(await db.get("SELECT COUNT(*) AS total FROM quests_state")).toEqual({ total: 0 });
    expect(await db.get("SELECT COUNT(*) AS total FROM plan_weeks")).toEqual({ total: 0 });
  });
  describe("ciclo seguinte", () => {
    async function cycleAfter(programId: number): Promise<NextCycle> {
      const [program, quests, weeks] = await Promise.all([
        repo.getLatest(),
        repo.getQuestStates(programId),
        repo.getWeeks(programId),
      ]);
      if (!program) throw new Error("no program");
      return nextCycle({ program, quests, weeks, startDate: NEXT_START });
    }

    it("grava o programa do mesmo perfil, as quests que seguem e a semana 1", async () => {
      const fromProgramId = await repo.create({ profileId, plan: PLAN }, NOW);
      await repo.signContract(fromProgramId, 14, NOW);
      await repo.markPhaseShown(fromProgramId, "after");
      const cycle = await cycleAfter(fromProgramId);

      const result = await repo.createNextCycle({ fromProgramId, cycle }, NEXT_NOW);

      expect(result).toEqual({ programId: fromProgramId + 1, created: true });
      expect(await repo.getLatest()).toEqual({
        id: result.programId,
        profileId,
        startDate: NEXT_START,
        endDate: "2027-03-20",
        doseLevel: PLAN.doseLevel,
        streakContract: null,
        commitmentSignedAt: null,
        phaseShown: null,
        createdAt: NEXT_NOW.toISOString(),
      });
      const states = await repo.getQuestStates(result.programId);
      expect(states.map(({ id: _id, programId: _programId, ...quest }) => quest)).toEqual(cycle.quests);
      expect(states.every((state) => state.startDate === PLAN.startDate && state.origin === "plan")).toBe(
        true,
      );
      expect(
        (await repo.getWeeks(result.programId)).map(({ weekNumber, startDate, items }) => ({
          weekNumber,
          startDate,
          items,
        })),
      ).toEqual([cycle.week]);
    });

    it("não mexe no programa que acabou", async () => {
      const fromProgramId = await repo.create({ profileId, plan: PLAN }, NOW);
      const before = await repo.getQuestStates(fromProgramId);
      const weeksBefore = await repo.getWeeks(fromProgramId);

      await repo.createNextCycle({ fromProgramId, cycle: await cycleAfter(fromProgramId) }, NEXT_NOW);

      expect(await repo.getQuestStates(fromProgramId)).toEqual(before);
      expect(await repo.getWeeks(fromProgramId)).toEqual(weeksBefore);
    });

    it("segunda chamada para o mesmo programa não grava outro ciclo", async () => {
      const fromProgramId = await repo.create({ profileId, plan: PLAN }, NOW);
      const cycle = await cycleAfter(fromProgramId);
      const first = await repo.createNextCycle({ fromProgramId, cycle }, NEXT_NOW);

      const second = await repo.createNextCycle({ fromProgramId, cycle }, NEXT_NOW);

      expect(second).toEqual({ programId: first.programId, created: false });
      expect(await db.get("SELECT COUNT(*) AS total FROM programs")).toEqual({ total: 2 });
      expect(await db.get("SELECT COUNT(*) AS total FROM plan_weeks")).toEqual({ total: 2 });
    });

    it("falha no meio desfaz o ciclo inteiro e lança DB_WRITE_FAILED", async () => {
      const fromProgramId = await repo.create({ profileId, plan: PLAN }, NOW);
      const cycle = await cycleAfter(fromProgramId);
      await db.exec(
        "CREATE TRIGGER nc_fail BEFORE INSERT ON plan_weeks BEGIN SELECT RAISE(ABORT, 'simulated'); END;",
      );

      await expect(repo.createNextCycle({ fromProgramId, cycle }, NEXT_NOW)).rejects.toMatchObject({
        code: "DB_WRITE_FAILED",
      });

      expect(await db.get("SELECT COUNT(*) AS total FROM programs")).toEqual({ total: 1 });
      expect(await db.get("SELECT COUNT(*) AS total FROM quests_state")).toEqual({
        total: PLAN.quests.length,
      });
    });

    it("sem programa gravado lança DB_WRITE_FAILED", async () => {
      const fromProgramId = await repo.create({ profileId, plan: PLAN }, NOW);
      const cycle = await cycleAfter(fromProgramId);
      await db.run("DELETE FROM programs");

      await expect(repo.createNextCycle({ fromProgramId, cycle }, NEXT_NOW)).rejects.toMatchObject({
        code: "DB_WRITE_FAILED",
      });
    });

    it("getGraduatedQuests junta as graduadas de todos os programas", async () => {
      const first = await repo.create({ profileId, plan: PLAN }, NOW);
      const [graduated, ...rest] = PLAN.quests;
      if (!graduated || !rest[0]) throw new Error("reference plan is too short");
      await db.run(
        "UPDATE quests_state SET status = 'graduated', status_since = '2026-12-20' WHERE program_id = ? AND quest_id = ?",
        [first, graduated.questId],
      );
      const { programId: second } = await repo.createNextCycle(
        { fromProgramId: first, cycle: await cycleAfter(first) },
        NEXT_NOW,
      );
      await db.run(
        "UPDATE quests_state SET status = 'graduated', status_since = '2027-02-10' WHERE program_id = ? AND quest_id = ?",
        [second, rest[0].questId],
      );

      const formed = await repo.getGraduatedQuests();

      expect(
        formed.map(({ programId, questId, statusSince }) => ({ programId, questId, statusSince })),
      ).toEqual([
        { programId: first, questId: graduated.questId, statusSince: "2026-12-20" },
        { programId: second, questId: rest[0].questId, statusSince: "2027-02-10" },
      ]);
    });
  });
});
