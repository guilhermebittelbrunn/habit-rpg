import { describe, expect, it } from "vitest";
import { createMemoryAdapter } from "./memoryAdapter";

describe("DbAdapter (memory)", () => {
  it("desfaz a primeira escrita quando a segunda falha dentro da transação", async () => {
    const db = createMemoryAdapter();
    await db.exec("CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL)");

    await expect(
      db.transaction(async (tx) => {
        await tx.run("INSERT INTO items (id, name) VALUES (?, ?)", [1, "first"]);
        await tx.run("INSERT INTO items (id, name) VALUES (?, ?)", [2, null]);
      }),
    ).rejects.toThrow();

    expect(await db.all("SELECT * FROM items")).toEqual([]);
  });

  it("devolve null em get sem linha", async () => {
    const db = createMemoryAdapter();
    await db.exec("CREATE TABLE items (id INTEGER PRIMARY KEY)");

    expect(await db.get("SELECT * FROM items WHERE id = ?", [42])).toBeNull();
  });
});
