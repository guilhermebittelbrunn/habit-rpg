import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { type CompleteOnboardingInput, OnboardingRepository } from "@/data/repositories/OnboardingRepository";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { composePlan, type PlannerInput, questAlternatives, selectQuests, swapQuest } from "@/engine/planner";
import { buildProfile } from "@/engine/profile";
import { deriveSignals, pruneHiddenAnswers } from "@/engine/questionnaire";
import type { Answers, Plan, QuestId } from "@/engine/types";
import { createMemoryAdapter } from "./memoryAdapter";

const NOW = new Date("2026-11-09T10:00:00.000Z");

const DRAFT: Answers = {
  A1: "neutral",
  A2: ["career"],
  B1: ["gain_strength"],
  F1: ["concentration"],
  V1: ["none"],
  B2: "days_2_3",
  B5: ["none"],
  B6: ["none"],
  B7: ["none"],
  B8: { activity: "prefer_not" },
  S1: "good",
  S2: "no",
  S4: "healthy",
  S5: "very",
  S6: "need_structure",
  S7: 7,
  S8: "gradual",
  S9: "min_30",
  S10: "morning",
  S11: ["wake_up", "breakfast"],
  S12: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
};

const BASELINE = { avgDailySteps: 7412, workoutsPerWeek: 1.6, avgSleepHours: 7.2 };

function onboardingInput(): { input: CompleteOnboardingInput; swappedOut: QuestId; swappedIn: QuestId } {
  const signals = deriveSignals(DRAFT);
  const profile = buildProfile({ signals, baseline: BASELINE, healthSource: "appleHealth" });
  const planner: PlannerInput = {
    signals,
    profile,
    baseline: BASELINE,
    healthSource: "appleHealth",
    medianWakeTime: "06:45",
    startDate: "2026-11-09",
  };
  const suggested = selectQuests(planner);
  const swappedOut = suggested.find((item) => item.step === "focus")?.questId;
  if (!swappedOut) throw new Error("expected a focus quest in the suggestion");
  const [swappedIn] = questAlternatives(planner, suggested, swappedOut);
  if (!swappedIn) throw new Error(`expected an alternative for ${swappedOut}`);
  const plan = composePlan(planner, swapQuest(planner, suggested, swappedOut, swappedIn));
  return {
    input: {
      answers: pruneHiddenAnswers(DRAFT),
      profile,
      baseline: BASELINE,
      healthSource: "appleHealth",
      plan,
    },
    swappedOut,
    swappedIn,
  };
}

describe("OnboardingRepository", () => {
  let db: DbAdapter;
  let answers: AnswersRepository;
  let repo: OnboardingRepository;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    answers = new AnswersRepository(db);
    repo = new OnboardingRepository(db);
    await answers.saveDraft(DRAFT, new Date("2026-11-09T09:55:00.000Z"));
  });

  it("grava as respostas podadas, o perfil, o programa, as quests e a semana 1 e apaga o rascunho", async () => {
    const { input } = onboardingInput();

    const { programId } = await repo.complete(input, NOW);

    const stored = await answers.getLatest();
    expect(stored?.answers).toEqual(input.answers);
    expect(stored?.answers.B1).toBeUndefined();
    expect(await answers.getDraft()).toBeNull();
    expect(await db.get("SELECT COUNT(*) AS total FROM answers")).toEqual({ total: 1 });

    const profile = await new ProfileRepository(db).getLatest();
    expect(profile).toMatchObject({
      answersId: stored?.id,
      profile: input.profile,
      baseline: BASELINE,
      healthSource: "appleHealth",
    });

    const programs = new ProgramRepository(db);
    expect(await programs.getLatest()).toMatchObject({
      id: programId,
      profileId: profile?.id,
      startDate: input.plan.startDate,
      endDate: input.plan.endDate,
      doseLevel: input.plan.doseLevel,
    });
    expect((await programs.getQuestStates(programId)).map((state) => state.questId)).toEqual(
      input.plan.quests.map((quest) => quest.questId),
    );
    expect((await programs.getWeek(programId, 1))?.items).toHaveLength(input.plan.quests.length);
  });

  it("a quest trocada na revisão é gravada no programa com origem no plano", async () => {
    const { input, swappedOut, swappedIn } = onboardingInput();

    const { programId } = await repo.complete(input, NOW);

    const states = await new ProgramRepository(db).getQuestStates(programId);
    expect(states.map((state) => state.questId)).toContain(swappedIn);
    expect(states.map((state) => state.questId)).not.toContain(swappedOut);
    expect(states.find((state) => state.questId === swappedIn)?.origin).toBe("plan");
  });

  it("confirmar com programa existente cria outro e mantém o anterior", async () => {
    const { input } = onboardingInput();
    const { programId: firstId } = await repo.complete(input, NOW);
    await db.run(
      "INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (?, ?, ?, 0, ?)",
      [firstId, input.plan.quests[0]?.questId ?? "water", input.plan.startDate, NOW.toISOString()],
    );
    await db.run(
      "INSERT INTO xp_ledger (program_id, kind, amount, date, created_at) VALUES (?, 'full_day', 25, ?, ?)",
      [firstId, input.plan.startDate, NOW.toISOString()],
    );
    await answers.saveDraft({}, NOW);
    const later = new Date("2026-12-01T10:00:00.000Z");

    const { programId: secondId } = await repo.complete(
      { ...input, plan: { ...input.plan, startDate: "2026-12-01", endDate: "2027-02-04" } },
      later,
    );

    const programs = new ProgramRepository(db);
    expect(secondId).not.toBe(firstId);
    expect((await programs.getLatest())?.id).toBe(secondId);
    expect(await programs.getFirstStartDate()).toBe(input.plan.startDate);
    expect(await programs.getQuestStates(firstId)).toHaveLength(input.plan.quests.length);
    expect(await db.get("SELECT COUNT(*) AS total FROM completions WHERE program_id = ?", [firstId])).toEqual(
      {
        total: 1,
      },
    );
    expect(await new XpRepository(db).total()).toBe(25);
    expect(await answers.getDraft()).toBeNull();
    expect(await db.get("SELECT COUNT(*) AS total FROM answers WHERE is_draft = 0")).toEqual({ total: 2 });
  });

  it("com quest repetida no plano a transação desfaz tudo e o rascunho continua", async () => {
    const { input } = onboardingInput();
    const [first] = input.plan.quests;
    if (!first) throw new Error("expected a quest in the plan");
    const broken: Plan = { ...input.plan, quests: [...input.plan.quests, first] };

    await expect(repo.complete({ ...input, plan: broken }, NOW)).rejects.toMatchObject({
      code: "DB_WRITE_FAILED",
    });

    expect(await answers.getDraft()).toEqual(DRAFT);
    expect(await answers.getLatest()).toBeNull();
    for (const table of ["profiles", "programs", "quests_state", "plan_weeks"]) {
      expect(await db.get(`SELECT COUNT(*) AS total FROM ${table}`)).toEqual({ total: 0 });
    }
  });
});
