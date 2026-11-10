let busy = false;

/**
 * One backup operation at a time across the cards: exporting while an import replaces the tables would read a
 * half-written database. False when another operation is running.
 */
export function acquireBackupLock(): boolean {
  if (busy) return false;
  busy = true;
  return true;
}

export function releaseBackupLock(): void {
  busy = false;
}
