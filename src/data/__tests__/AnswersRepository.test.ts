import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { deriveSignals, QUESTIONNAIRE_VERSION } from "@/engine/questionnaire";
import type { Answers } from "@/engine/types";
import { createMemoryAdapter } from "./memoryAdapter";

const ANSWERS: Answers = {
  A1: "improving",
  A2: ["health", "discipline"],
  B1: ["gain_strength"],
  B2: "days_2_3",
  B3: "no_time",
  B4: ["back"],
  B5: ["bike"],
  B6: ["gym"],
  B7: ["weights"],
  B8: { activity: "some_training" },
  D1: ["smoking"],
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

const { B5: _b5, B6: _b6, B7: _b7, B8: _b8, ...UNCHANGED_SINCE_V4 } = ANSWERS;
/** The same answers as versions 1 to 4 stored them: B5 mixed home equipment and places, and B6 to B8 did not exist. */
const V4_ANSWERS = { ...UNCHANGED_SINCE_V4, B5: ["gym"] };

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

  describe("respostas gravadas na versão 1", () => {
    const V1_PAYLOAD = {
      ...V4_ANSWERS,
      A2: ["health", "discipline", "mental"],
      B1: "gain_strength",
      B2: "beginner",
      C1: "anxiety",
      C2: "substances",
      D1: "smoking",
    };

    async function insertV1(): Promise<void> {
      await db.run("INSERT INTO answers (questionnaire_version, payload, created_at) VALUES (?, ?, ?)", [
        1,
        JSON.stringify(V1_PAYLOAD),
        "2026-10-01T10:00:00.000Z",
      ]);
    }

    it("getLatest lê a linha da versão 1 com as respostas em lista", async () => {
      await insertV1();
      const latest = await repo.getLatest();

      expect(latest?.questionnaireVersion).toBe(1);
      expect(latest?.answers).toMatchObject({
        B1: ["gain_strength"],
        C1: ["anxiety"],
        C2: ["substances"],
        D1: ["smoking"],
      });
    });

    it("getLatest lê o B2 Iniciante da versão 1 como a faixa sem dias de treino", async () => {
      await insertV1();
      const latest = await repo.getLatest();

      expect(latest?.answers.B2).toBe("days_0");
    });

    it("a linha da versão 1 lida passa por deriveSignals", async () => {
      await insertV1();
      const latest = await repo.getLatest();
      if (!latest) throw new Error("no answers");

      expect(deriveSignals(latest.answers).vices).toEqual(["smoking"]);
    });

    it("a leitura não reescreve a linha gravada", async () => {
      await insertV1();
      await repo.getLatest();

      expect(await db.get("SELECT questionnaire_version, payload FROM answers")).toEqual({
        questionnaire_version: 1,
        payload: JSON.stringify(V1_PAYLOAD),
      });
    });
  });

  describe("respostas gravadas na versão 2", () => {
    const { B1, B2, B3, B4, B5, ...withoutHealth } = V4_ANSWERS;
    const V2_PAYLOAD = {
      ...withoutHealth,
      A2: ["mental", "discipline"],
      C1: ["anxiety"],
      C2: ["phone"],
    };

    async function insertV2(): Promise<void> {
      await db.run("INSERT INTO answers (questionnaire_version, payload, created_at) VALUES (?, ?, ?)", [
        2,
        JSON.stringify(V2_PAYLOAD),
        "2026-11-01T10:00:00.000Z",
      ]);
    }

    it("getLatest lê a linha da versão 2 sem Saúde com B2 Nenhum, e ela passa por deriveSignals", async () => {
      await insertV2();
      const latest = await repo.getLatest();
      if (!latest) throw new Error("no answers");

      expect(latest.questionnaireVersion).toBe(2);
      expect(latest.answers.B2).toBe("days_0");
      expect(deriveSignals(latest.answers).trainingDays).toBe("days_0");
    });

    it("a leitura da versão 2 não reescreve a linha gravada", async () => {
      await insertV2();
      await repo.getLatest();

      expect(await db.get("SELECT questionnaire_version, payload FROM answers")).toEqual({
        questionnaire_version: 2,
        payload: JSON.stringify(V2_PAYLOAD),
      });
    });
  });

  describe("respostas gravadas na versão 3", () => {
    const V3_PAYLOAD = V4_ANSWERS;

    async function insertV3(isDraft: 0 | 1 = 0): Promise<void> {
      await db.run(
        "INSERT INTO answers (questionnaire_version, payload, created_at, is_draft) VALUES (?, ?, ?, ?)",
        [3, JSON.stringify(V3_PAYLOAD), "2026-11-01T10:00:00.000Z", isDraft],
      );
    }

    it("WA-R9: getLatest lê a linha da versão 3 com os 7 dias", async () => {
      await insertV3();
      const latest = await repo.getLatest();
      if (!latest) throw new Error("no answers");

      expect(latest.questionnaireVersion).toBe(3);
      expect(latest.answers.S12).toEqual(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
      expect(deriveSignals(latest.answers).availableWeekdays).toEqual([0, 1, 2, 3, 4, 5, 6]);
    });

    it("WA-R9: a leitura da versão 3 não reescreve a linha gravada", async () => {
      await insertV3();
      await repo.getLatest();

      expect(await db.get("SELECT questionnaire_version, payload FROM answers")).toEqual({
        questionnaire_version: 3,
        payload: JSON.stringify(V3_PAYLOAD),
      });
    });

    it("WA-R9: getDraft descarta o rascunho da versão 3, e o próximo saveDraft regrava na versão atual", async () => {
      await insertV3(1);

      expect(await repo.getDraft()).toBeNull();

      await repo.saveDraft({ A1: "sad" }, new Date("2026-11-09T10:05:00.000Z"));

      expect(await db.get("SELECT COUNT(*) AS total FROM answers WHERE is_draft = 1")).toEqual({ total: 1 });
      expect(await db.get("SELECT questionnaire_version FROM answers WHERE is_draft = 1")).toEqual({
        questionnaire_version: QUESTIONNAIRE_VERSION,
      });
    });
  });

  describe("rascunho", () => {
    const PARTIAL: Answers = { A1: "sad", A2: ["health"], B1: ["lose_weight"] };

    it("getDraft devolve null sem rascunho", async () => {
      expect(await repo.getDraft()).toBeNull();
    });

    it("saveDraft grava o rascunho e getDraft devolve as respostas", async () => {
      await repo.saveDraft(PARTIAL, new Date("2026-11-09T10:00:00.000Z"));

      expect(await repo.getDraft()).toEqual(PARTIAL);
    });

    it("saveDraft regrava a mesma linha em vez de criar outra", async () => {
      await repo.saveDraft(PARTIAL, new Date("2026-11-09T10:00:00.000Z"));
      await repo.saveDraft({ ...PARTIAL, B2: "days_0" }, new Date("2026-11-09T10:01:00.000Z"));

      expect(await db.get("SELECT COUNT(*) AS total FROM answers WHERE is_draft = 1")).toEqual({ total: 1 });
      expect(await repo.getDraft()).toEqual({ ...PARTIAL, B2: "days_0" });
    });

    it("guarda até as respostas de perguntas que ficaram ocultas", async () => {
      const hiddenB1: Answers = { ...PARTIAL, A2: ["mental"] };

      await repo.saveDraft(hiddenB1, new Date("2026-11-09T10:00:00.000Z"));

      expect((await repo.getDraft())?.B1).toEqual(["lose_weight"]);
    });

    it("getDraft descarta o rascunho da versão 1", async () => {
      await db.run(
        "INSERT INTO answers (questionnaire_version, payload, created_at, is_draft) VALUES (?, ?, ?, 1)",
        [1, JSON.stringify({ A1: "sad", A2: ["health"], B1: "lose_weight" }), "2026-11-09T10:00:00.000Z"],
      );

      expect(await repo.getDraft()).toBeNull();
    });

    it("getDraft descarta o rascunho da versão 2, e o próximo saveDraft regrava a mesma linha na versão atual", async () => {
      await db.run(
        "INSERT INTO answers (questionnaire_version, payload, created_at, is_draft) VALUES (?, ?, ?, 1)",
        [2, JSON.stringify({ A1: "sad", A2: ["mental"], C1: ["anxiety"] }), "2026-11-09T10:00:00.000Z"],
      );

      expect(await repo.getDraft()).toBeNull();

      await repo.saveDraft(PARTIAL, new Date("2026-11-09T10:05:00.000Z"));

      expect(await db.get("SELECT COUNT(*) AS total FROM answers WHERE is_draft = 1")).toEqual({ total: 1 });
      expect(await repo.getDraft()).toEqual(PARTIAL);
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
