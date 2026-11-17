import { useState } from "react";
import { type BackupContentSummary, type BackupDocument, parseBackup, summarizeBackup } from "@/data/backup";
import { openDatabase } from "@/data/openDatabase";
import { BackupRepository } from "@/data/repositories/BackupRepository";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { afterDataReplaced } from "./afterDataReplaced";
import { acquireBackupLock, releaseBackupLock } from "./backupLock";
import { getBackupFiles } from "./files";

export interface ImportPreview {
  document: BackupDocument;
  /** What the file holds. */
  file: BackupContentSummary;
  /** What the app holds now, to compare before replacing. */
  device: BackupContentSummary;
}

export type ImportStep = "idle" | "picking" | "summary" | "replacing" | "done";

export interface ImportBackup {
  step: ImportStep;
  /** Set from "summary" on, while the file waits for confirmation. */
  preview: ImportPreview | null;
  errorCode: ErrorCode | null;
  /** Picks a file and validates it; a valid one opens the summary, nothing is written yet. */
  choose(): Promise<void>;
  /** Replaces everything in the app with the file's content. */
  confirm(): Promise<void>;
  cancel(): void;
}

/** `from` param of the Settings route when the onboarding's restore button opens it. */
export const SETTINGS_FROM_ONBOARDING = "onboarding";

export interface ImportBackupOptions {
  /** Restoring from the onboarding keeps the language picked there instead of the file's. */
  keepLanguage?: boolean;
}

export function useImportBackup({ keepLanguage = false }: ImportBackupOptions = {}): ImportBackup {
  const [step, setStep] = useState<ImportStep>("idle");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);

  async function choose(): Promise<void> {
    if (!acquireBackupLock()) return;
    setStep("picking");
    setPreview(null);
    setErrorCode(null);
    try {
      const picked = await getBackupFiles().pick();
      if (!picked) {
        setStep("idle");
        return;
      }
      const document = parseBackup(picked.text);
      const device = summarizeBackup(await new BackupRepository(await openDatabase()).read());
      setPreview({ document, file: summarizeBackup(document.tables), device });
      setStep("summary");
    } catch (error) {
      setErrorCode(toErrorCode(error));
      setStep("idle");
    } finally {
      releaseBackupLock();
    }
  }

  async function confirm(): Promise<void> {
    if (!preview || step !== "summary" || !acquireBackupLock()) return;
    setStep("replacing");
    setErrorCode(null);
    try {
      await new BackupRepository(await openDatabase()).replaceAll(preview.document, new Date(), {
        keepLanguage,
      });
    } catch (error) {
      setErrorCode(toErrorCode(error));
      setStep("summary");
      releaseBackupLock();
      return;
    }
    await afterDataReplaced();
    releaseBackupLock();
    setStep("done");
  }

  function cancel(): void {
    if (step === "replacing") return;
    setStep("idle");
    setPreview(null);
    setErrorCode(null);
  }

  return { step, preview, errorCode, choose, confirm, cancel };
}
