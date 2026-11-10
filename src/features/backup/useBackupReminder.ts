import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { parseLastBackupAt } from "@/data/mappers/lastBackupMapper";
import { openDatabase } from "@/data/openDatabase";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { backupReminder } from "@/engine/backup";
import type { BackupReminder, LocalDate } from "@/engine/types";
import { toLocalDate } from "../app/localDate";

async function readReminder(today: LocalDate): Promise<BackupReminder | null> {
  const db = await openDatabase();
  const [stored, firstProgramStart] = await Promise.all([
    new SettingsRepository(db).get(SETTINGS_KEYS.lastBackupAt),
    new ProgramRepository(db).getFirstStartDate(),
  ]);
  const lastBackupAt = parseLastBackupAt(stored);
  return backupReminder({
    lastBackupOn: lastBackupAt ? toLocalDate(lastBackupAt) : null,
    firstProgramStart,
    today,
  });
}

/** The backup reminder of Today, read again on focus; any failure hides it rather than blocking the screen. */
export function useBackupReminder(today: LocalDate): BackupReminder | null {
  const [reminder, setReminder] = useState<BackupReminder | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      readReminder(today).then(
        (next) => {
          if (active) setReminder(next);
        },
        () => {
          if (active) setReminder(null);
        },
      );
      return () => {
        active = false;
      };
    }, [today]),
  );

  return reminder;
}
