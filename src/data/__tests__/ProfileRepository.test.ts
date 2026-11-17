import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import type { Answers, Profile } from "@/engine/types";
import { createMemoryAdapter } from "./memoryAdapter";

const NOW = new Date("2026-11-09T10:00:00.000Z");

const ANSWERS: Answers = {
  A1: "neutral",
  A2: ["career"],
  F1: ["organization"],
  V1: ["none"],
  S1: "good",
  S2: "no",
  S4: "healthy",
  S5: "very",
  S6: "need_structure",
  S7: 7,
  S8: "gradual",
  S9: "min_30",
  S10: "any",
  S11: ["breakfast"],
};

const PROFILE: Profile = {
  pillars: { body: 45, mind: 60, rest: 40, fuel: 55, drive: 35, connection: 60, purpose: 70 },
  focus: "drive",
  resetType: "challenger",
  day1Attributes: { CON: 50, FOC: 44, DIS: 44, STR: 46, WIS: 53 },
};

const BASELINE = { avgDailySteps: 4200, workoutsPerWeek: 1.5, avgSleepHours: null };

describe("ProfileRepository", () => {
  let db: DbAdapter;
  let answersRepo: AnswersRepository;
  let repo: ProfileRepository;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    answersRepo = new AnswersRepository(db);
    repo = new ProfileRepository(db);
  });

  it("devolve null quando não há perfil gravado", async () => {
    expect(await repo.getLatest()).toBeNull();
  });

  it("grava e lê de volta o perfil e o baseline usado no cálculo", async () => {
    const answersId = await answersRepo.save(ANSWERS, NOW);

    const id = await repo.save(
      { answersId, profile: PROFILE, baseline: BASELINE, healthSource: "appleHealth" },
      NOW,
    );

    expect(await repo.getLatest()).toEqual({
      id,
      answersId,
      profile: PROFILE,
      baseline: BASELINE,
      healthSource: "appleHealth",
      createdAt: "2026-11-09T10:00:00.000Z",
    });
  });

  it("grava cada pilar e atributo na própria coluna, sem trocar valores", async () => {
    const distinct: Profile = {
      pillars: { body: 11, mind: 22, rest: 33, fuel: 44, drive: 55, connection: 66, purpose: 77 },
      focus: "body",
      resetType: "rebuilder",
      day1Attributes: { CON: 41, FOC: 42, DIS: 43, STR: 47, WIS: 49 },
    };
    const baseline = { avgDailySteps: 3100, workoutsPerWeek: 2.5, avgSleepHours: 6.2 };
    const answersId = await answersRepo.save(ANSWERS, NOW);

    await repo.save({ answersId, profile: distinct, baseline, healthSource: "appleHealth" }, NOW);

    expect(await db.get("SELECT * FROM profiles")).toMatchObject({
      answers_id: answersId,
      pillar_body: 11,
      pillar_mind: 22,
      pillar_rest: 33,
      pillar_fuel: 44,
      pillar_drive: 55,
      pillar_connection: 66,
      pillar_purpose: 77,
      focus: "body",
      reset_type: "rebuilder",
      attribute_con: 41,
      attribute_foc: 42,
      attribute_dis: 43,
      attribute_str: 47,
      attribute_wis: 49,
      created_at: "2026-11-09T10:00:00.000Z",
    });
    expect((await repo.getLatest())?.profile).toEqual(distinct);
    expect((await repo.getLatest())?.baseline).toEqual(baseline);
  });

  it("grava o perfil sem baseline quando não houve leitura de saúde", async () => {
    const answersId = await answersRepo.save(ANSWERS, NOW);
    await repo.save({ answersId, profile: PROFILE, baseline: null, healthSource: null }, NOW);

    expect(await repo.getLatest()).toMatchObject({ baseline: null, healthSource: null });
  });

  it("grava a fonte da leitura junto do baseline", async () => {
    const answersId = await answersRepo.save(ANSWERS, NOW);
    await repo.save({ answersId, profile: PROFILE, baseline: BASELINE, healthSource: "simulated" }, NOW);

    const row = await db.get<{ baseline: string }>("SELECT baseline FROM profiles");
    expect(JSON.parse(row?.baseline ?? "null")).toEqual({ ...BASELINE, source: "simulated" });
    expect(await repo.getLatest()).toMatchObject({ baseline: BASELINE, healthSource: "simulated" });
  });

  it("baseline gravado antes da fonte existir é lido como simulado, sem a chave da fonte", async () => {
    const answersId = await answersRepo.save(ANSWERS, NOW);
    const id = await repo.save({ answersId, profile: PROFILE, baseline: null, healthSource: null }, NOW);
    await db.run("UPDATE profiles SET baseline = ? WHERE id = ?", [JSON.stringify(BASELINE), id]);

    const latest = await repo.getLatest();

    expect(latest?.baseline).toEqual(BASELINE);
    expect(latest?.healthSource).toBe("simulated");
  });

  it("fonte desconhecida no baseline gravado também é lida como simulada", async () => {
    const answersId = await answersRepo.save(ANSWERS, NOW);
    const id = await repo.save({ answersId, profile: PROFILE, baseline: null, healthSource: null }, NOW);
    await db.run("UPDATE profiles SET baseline = ? WHERE id = ?", [
      JSON.stringify({ ...BASELINE, source: "healthConnect" }),
      id,
    ]);

    expect(await repo.getLatest()).toMatchObject({ baseline: BASELINE, healthSource: "simulated" });
  });

  it("getLatest devolve o último perfil gravado", async () => {
    const answersId = await answersRepo.save(ANSWERS, NOW);
    await repo.save({ answersId, profile: PROFILE, baseline: null, healthSource: null }, NOW);
    const latestId = await repo.save(
      { answersId, profile: { ...PROFILE, focus: "rest" }, baseline: null, healthSource: null },
      new Date("2026-11-10T10:00:00.000Z"),
    );

    const latest = await repo.getLatest();

    expect(latest?.id).toBe(latestId);
    expect(latest?.profile.focus).toBe("rest");
  });

  it("lança DB_WRITE_FAILED quando answers_id não existe", async () => {
    await expect(
      repo.save({ answersId: 999, profile: PROFILE, baseline: null, healthSource: null }, NOW),
    ).rejects.toMatchObject({
      code: "DB_WRITE_FAILED",
    });
  });

  it("apagar as respostas apaga o perfil derivado delas", async () => {
    const answersId = await answersRepo.save(ANSWERS, NOW);
    await repo.save({ answersId, profile: PROFILE, baseline: null, healthSource: null }, NOW);

    await db.run("DELETE FROM answers WHERE id = ?", [answersId]);

    expect(await repo.getLatest()).toBeNull();
  });

  it("desfaz as respostas quando a gravação do perfil falha na mesma transação", async () => {
    await expect(
      db.transaction(async (tx) => {
        const answersId = await new AnswersRepository(tx).save(ANSWERS, NOW);
        await new ProfileRepository(tx).save(
          { answersId, profile: { ...PROFILE, focus: null as never }, baseline: null, healthSource: null },
          NOW,
        );
      }),
    ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });

    expect(await answersRepo.getLatest()).toBeNull();
    expect(await repo.getLatest()).toBeNull();
  });
});
