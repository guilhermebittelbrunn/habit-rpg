import { describe, expect, it } from "vitest";
import { parseLastBackupAt } from "@/data/mappers/lastBackupMapper";

describe("parseLastBackupAt", () => {
  it("sem valor gravado não há backup", () => {
    expect(parseLastBackupAt(null)).toBeNull();
  });

  it("lê o instante gravado", () => {
    expect(parseLastBackupAt("2026-11-10T08:30:00.000Z")?.toISOString()).toBe("2026-11-10T08:30:00.000Z");
  });

  it("valor que não abre como data conta como sem backup", () => {
    expect(parseLastBackupAt("ontem")).toBeNull();
    expect(parseLastBackupAt("")).toBeNull();
  });
});
