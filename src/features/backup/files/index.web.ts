import { MemoryBackupFiles, parseMockBackupScenario } from "./MemoryBackupFiles";

let files: MemoryBackupFiles | null = null;

export function getBackupFiles(): MemoryBackupFiles {
  // Metro inlines EXPO_PUBLIC_* only on literal access; the variable picks the simulated failure.
  files ??= new MemoryBackupFiles(parseMockBackupScenario(process.env.EXPO_PUBLIC_MOCK_BACKUP_SCENARIO));
  return files;
}

export * from "./errors";
export type * from "./types";
