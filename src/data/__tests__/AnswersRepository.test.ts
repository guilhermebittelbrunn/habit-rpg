import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { QUESTIONNAIRE_VERSION } from "@/engine/questionnaire";
import type { Answers } from "@/engine/types";
import { createMemoryAdapter } from "./memoryAdapter";

const ANSWERS: Answers = {
  A1: "improving",
  A2: ["health", "discipline"],
  B1: "gain_strength",
  B2: "sometimes",
  B3: "no_time",
  B4: ["back"],
  B5: ["gym"],
  D1: "smoking",
  D2: "stress",
  S1: "ok",
  S2: "wake_earlier",
  S3: "between_6_7",
  S4: "inconsistent",
  S5: "mostly",
  S6: "need_structure",
  S7: 6,
  S8: "gradual",
  S9: "min_45",
  S10: "morning",
  S11: ["wake_up", "lunch", "bedtime"],
};

describe("AnswersRepository", () => {
  let db: DbAdapter;
  let repo: AnswersRepository;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    repo = new AnswersRepository(db);
  });

  it("devolve null quando não há respostas gravadas", async () => {
    expect(await repo.getLatest()).toBeNull();
  });

  it("grava e lê de volta as mesmas respostas com a versão do questionário e o instante recebido", async () => {
    const id = await repo.save(ANSWERS, new Date("2026-11-09T10:00:00.000Z"));

    expect(await repo.getLatest()).toEqual({
      id,
      questionnaireVersion: QUESTIONNAIRE_VERSION,
      answers: ANSWERS,
      createdAt: "2026-11-09T10:00:00.000Z",
    });
  });

  it("getLatest devolve o último conjunto gravado", async () => {
    await repo.save(ANSWERS, new Date("2026-11-09T10:00:00.000Z"));
    const secondId = await repo.save({ ...ANSWERS, A1: "satisfied" }, new Date("2026-12-01T08:00:00.000Z"));

    const latest = await repo.getLatest();

    expect(latest?.id).toBe(secondId);
    expect(latest?.answers.A1).toBe("satisfied");
  });

  it("lança DB_WRITE_FAILED quando a gravação falha", async () => {
    await db.exec("DROP TABLE profiles");
    await db.exec("DROP TABLE answers");

    await expect(repo.save(ANSWERS, new Date("2026-11-09T10:00:00.000Z"))).rejects.toMatchObject({
      code: "DB_WRITE_FAILED",
    });
  });
});
