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

  describe("rascunho", () => {
    const PARTIAL: Answers = { A1: "sad", A2: ["health"], B1: "lose_weight" };

    it("getDraft devolve null sem rascunho", async () => {
      expect(await repo.getDraft()).toBeNull();
    });

    it("saveDraft grava o rascunho e getDraft devolve as respostas", async () => {
      await repo.saveDraft(PARTIAL, new Date("2026-11-09T10:00:00.000Z"));

      expect(await repo.getDraft()).toEqual(PARTIAL);
    });

    it("saveDraft regrava a mesma linha em vez de criar outra", async () => {
      await repo.saveDraft(PARTIAL, new Date("2026-11-09T10:00:00.000Z"));
      await repo.saveDraft({ ...PARTIAL, B2: "beginner" }, new Date("2026-11-09T10:01:00.000Z"));

      expect(await db.get("SELECT COUNT(*) AS total FROM answers WHERE is_draft = 1")).toEqual({ total: 1 });
      expect(await repo.getDraft()).toEqual({ ...PARTIAL, B2: "beginner" });
    });

    it("guarda até as respostas de perguntas que ficaram ocultas", async () => {
      const hiddenB1: Answers = { ...PARTIAL, A2: ["mental"] };

      await repo.saveDraft(hiddenB1, new Date("2026-11-09T10:00:00.000Z"));

      expect((await repo.getDraft())?.B1).toBe("lose_weight");
    });

    it("getDraft devolve null quando o rascunho é de outra versão do questionário", async () => {
      await db.run(
        "INSERT INTO answers (questionnaire_version, payload, created_at, is_draft) VALUES (?, ?, ?, 1)",
        [QUESTIONNAIRE_VERSION + 1, JSON.stringify(PARTIAL), "2026-11-09T10:00:00.000Z"],
      );

      expect(await repo.getDraft()).toBeNull();
    });

    it("getLatest ignora o rascunho", async () => {
      const finalId = await repo.save(ANSWERS, new Date("2026-11-09T09:00:00.000Z"));
      await repo.saveDraft(PARTIAL, new Date("2026-11-09T10:00:00.000Z"));

      expect((await repo.getLatest())?.id).toBe(finalId);
    });

    it("getLatest devolve null quando só existe o rascunho", async () => {
      await repo.saveDraft(PARTIAL, new Date("2026-11-09T10:00:00.000Z"));

      expect(await repo.getLatest()).toBeNull();
    });

    it("deleteDraft apaga o rascunho e mantém as respostas finais", async () => {
      await repo.save(ANSWERS, new Date("2026-11-09T09:00:00.000Z"));
      await repo.saveDraft(PARTIAL, new Date("2026-11-09T10:00:00.000Z"));

      await repo.deleteDraft();

      expect(await repo.getDraft()).toBeNull();
      expect((await repo.getLatest())?.answers).toEqual(ANSWERS);
    });

    it("saveDraft lança DB_WRITE_FAILED quando a gravação falha", async () => {
      await db.exec("DROP TABLE profiles");
      await db.exec("DROP TABLE answers");

      await expect(repo.saveDraft(PARTIAL, new Date("2026-11-09T10:00:00.000Z"))).rejects.toMatchObject({
        code: "DB_WRITE_FAILED",
      });
    });
  });
});
