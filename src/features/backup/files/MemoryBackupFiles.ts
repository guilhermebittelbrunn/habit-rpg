import { BackupFileError } from "./errors";
import type { BackupFile, BackupFiles } from "./types";

export const MOCK_BACKUP_SCENARIOS = ["ok", "shareError", "pickError"] as const;
export type MockBackupScenario = (typeof MOCK_BACKUP_SCENARIOS)[number];

/** Scenario named by a build-time variable; anything unknown falls back to `ok`. */
export function parseMockBackupScenario(value: string | undefined): MockBackupScenario {
  return MOCK_BACKUP_SCENARIOS.find((scenario) => scenario === value) ?? "ok";
}

/**
 * Keeps exported files in memory and hands out a file prepared beforehand, for the web build, where the share
 * sheet and the document picker do not exist. `stage` and `listShared` are for the browser console.
 */
export class MemoryBackupFiles implements BackupFiles {
  private shared: BackupFile[] = [];
  private staged: BackupFile | null = null;

  constructor(private readonly scenario: MockBackupScenario) {}

  async share(file: BackupFile): Promise<void> {
    if (this.scenario === "shareError") throw new BackupFileError("BACKUP_EXPORT_FAILED");
    this.shared.push({ ...file });
  }

  async pick(): Promise<BackupFile | null> {
    if (this.scenario === "pickError") throw new BackupFileError("BACKUP_READ_FAILED");
    const file = this.staged;
    this.staged = null;
    return file;
  }

  stage(file: BackupFile): void {
    this.staged = { ...file };
  }

  listShared(): BackupFile[] {
    return this.shared.map((file) => ({ ...file }));
  }
}
