export interface BackupFile {
  name: string;
  text: string;
}

/** The only door to the device's files for backups. */
export interface BackupFiles {
  /** Writes the file and opens the system share sheet; resolves when the sheet closes. */
  share(file: BackupFile): Promise<void>;
  /** Lets the person choose a file; null when they cancel. */
  pick(): Promise<BackupFile | null>;
}
