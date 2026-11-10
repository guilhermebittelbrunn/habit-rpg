import { describe, expect, it } from "vitest";
import { backupReminder } from "@/engine/backup";
import { addDays } from "@/engine/calendar";
import { BACKUP_REMINDER_DAYS } from "@/engine/constants";
import { EngineError } from "@/engine/errors";
import type { BackupReminderInput } from "@/engine/types";

const FIRST_DAY_1 = "2026-11-09";
const LAST_BACKUP = "2026-11-20";

function input(overrides: Partial<BackupReminderInput> = {}): BackupReminderInput {
  return { lastBackupOn: LAST_BACKUP, firstProgramStart: FIRST_DAY_1, today: LAST_BACKUP, ...overrides };
}

describe("backupReminder", () => {
  it("lembra quando o último backup tem mais de 7 dias", () => {
    const today = addDays(LAST_BACKUP, BACKUP_REMINDER_DAYS + 1);

    expect(backupReminder(input({ today }))).toEqual({ lastBackupOn: LAST_BACKUP, daysSince: 8 });
  });

  it("não lembra com 7 dias exatos", () => {
    expect(backupReminder(input({ today: addDays(LAST_BACKUP, BACKUP_REMINDER_DAYS) }))).toBeNull();
  });

  it("não lembra com backup de hoje", () => {
    expect(backupReminder(input({ today: LAST_BACKUP }))).toBeNull();
  });

  it("sem backup, lembra 8 dias depois do primeiro Dia 1", () => {
    const today = addDays(FIRST_DAY_1, BACKUP_REMINDER_DAYS + 1);

    expect(backupReminder(input({ lastBackupOn: null, today }))).toEqual({
      lastBackupOn: null,
      daysSince: 8,
    });
  });

  it("sem backup, não lembra no Dia 8 do primeiro programa", () => {
    const day8 = addDays(FIRST_DAY_1, 7);

    expect(backupReminder(input({ lastBackupOn: null, today: day8 }))).toBeNull();
  });

  it("sem programa não lembra", () => {
    expect(
      backupReminder(input({ firstProgramStart: null, lastBackupOn: null, today: "2027-03-01" })),
    ).toBeNull();
    expect(backupReminder(input({ firstProgramStart: null, today: "2027-03-01" }))).toBeNull();
  });

  it("devolve os dias desde a referência", () => {
    const today = addDays(LAST_BACKUP, 40);

    expect(backupReminder(input({ today }))?.daysSince).toBe(40);
  });

  it("backup com data depois de hoje não lembra", () => {
    expect(backupReminder(input({ today: addDays(LAST_BACKUP, -3) }))).toBeNull();
  });

  it("mesma entrada, mesma saída", () => {
    const same = input({ today: addDays(LAST_BACKUP, 12) });

    expect(backupReminder(same)).toEqual(backupReminder({ ...same }));
  });

  it("dia inválido lança INVALID_PROGRESS_INPUT", () => {
    for (const broken of [
      input({ today: "2026-13-01" }),
      input({ lastBackupOn: "ontem" }),
      input({ firstProgramStart: "2026-02-30" }),
    ]) {
      expect(() => backupReminder(broken)).toThrowError(EngineError);
      expect(() => backupReminder(broken)).toThrow(
        expect.objectContaining({ code: "INVALID_PROGRESS_INPUT", details: { field: "date" } }),
      );
    }
  });
});
