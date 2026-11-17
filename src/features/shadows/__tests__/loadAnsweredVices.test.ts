import { beforeEach, describe, expect, it } from "vitest";
import { createMemoryAdapter } from "@/data/__tests__/memoryAdapter";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { answersBuilder } from "@/engine/__tests__/fixtures/builders";
import { loadAnsweredVices } from "../loadAnsweredVices";

const SAVED_AT = new Date("2026-11-17T10:00:00.000Z");

describe("loadAnsweredVices", () => {
  let db: DbAdapter;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
  });

  it("lê os vícios marcados nas respostas mais recentes", async () => {
    await new AnswersRepository(db).save(answersBuilder({ V1: ["alcohol", "smoking"] }), SAVED_AT);

    expect(await loadAnsweredVices(db)).toEqual(["alcohol", "smoking"]);
  });

  it("sem respostas gravadas não há vício nenhum", async () => {
    expect(await loadAnsweredVices(db)).toEqual([]);
  });

  it("respostas com payload ilegível deixam a lista vazia em vez de lançar", async () => {
    await new AnswersRepository(db).save(answersBuilder({ V1: ["alcohol"] }), SAVED_AT);
    await db.run("UPDATE answers SET payload = ?", ["{not json"]);

    expect(await loadAnsweredVices(db)).toEqual([]);
  });

  it("falha na leitura do banco deixa a lista vazia em vez de lançar", async () => {
    await db.exec("DROP TABLE profiles");
    await db.exec("DROP TABLE answers");

    expect(await loadAnsweredVices(db)).toEqual([]);
  });
});
