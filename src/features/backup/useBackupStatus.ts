import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { parseLastBackupAt } from "@/data/mappers/lastBackupMapper";
import { openDatabase } from "@/data/openDatabase";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";

interface StatusData {
  /** null when this device never exported or imported a backup. */
  lastBackupAt: Date | null;
  hasProgram: boolean;
  /** A questionnaire in progress, first use or a retake. */
  hasDraft: boolean;
}

type LoadState =
  | { status: "loading" }
  | ({ status: "ready" } & StatusData)
  | { status: "error"; errorCode: ErrorCode };

export interface BackupStatus {
  status: LoadState["status"];
  /** undefined while loading; null without any backup on this device or when the read failed. */
  lastBackupAt: Date | null | undefined;
  hasProgram: boolean;
  hasDraft: boolean;
  /** Something to erase: a program or a questionnaire in progress. */
  hasData: boolean;
  errorCode: ErrorCode | null;
  reload(): void;
}

async function readStatus(): Promise<StatusData> {
  const db = await openDatabase();
  const [lastBackupAt, program, draft] = await Promise.all([
    new SettingsRepository(db).get(SETTINGS_KEYS.lastBackupAt),
    new ProgramRepository(db).getLatest(),
    new AnswersRepository(db).getDraft(),
  ]);
  return {
    lastBackupAt: parseLastBackupAt(lastBackupAt),
    hasProgram: program !== null,
    hasDraft: draft !== null,
  };
}

/** What the backup cards of Settings depend on; read again when the screen gains focus or `reload` runs. */
export function useBackupStatus(): BackupStatus {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  const reload = useCallback(() => {
    readStatus().then(
      (data) => setState({ status: "ready", ...data }),
      (error: unknown) => setState({ status: "error", errorCode: toErrorCode(error) }),
    );
  }, []);

  useFocusEffect(reload);

  const ready = state.status === "ready" ? state : null;
  return {
    status: state.status,
    lastBackupAt: state.status === "loading" ? undefined : (ready?.lastBackupAt ?? null),
    hasProgram: ready?.hasProgram ?? false,
    hasDraft: ready?.hasDraft ?? false,
    hasData: ready !== null && (ready.hasProgram || ready.hasDraft),
    errorCode: state.status === "error" ? state.errorCode : null,
    reload,
  };
}
