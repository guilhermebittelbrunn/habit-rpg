import { useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { BackupRepository } from "@/data/repositories/BackupRepository";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { afterDataReplaced } from "./afterDataReplaced";
import { acquireBackupLock, releaseBackupLock } from "./backupLock";

/** 0: nothing asked yet; 1: first confirmation; 2: last confirmation. */
export type EraseStep = 0 | 1 | 2;

export interface EraseAll {
  step: EraseStep;
  isErasing: boolean;
  done: boolean;
  errorCode: ErrorCode | null;
  /** Moves to the next confirmation; never erases. */
  advance(): void;
  cancel(): void;
  /** Erases only from the last confirmation. */
  confirm(): Promise<void>;
}

export function useEraseAll(): EraseAll {
  const [step, setStep] = useState<EraseStep>(0);
  const [isErasing, setIsErasing] = useState(false);
  const [done, setDone] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);

  function advance(): void {
    if (isErasing || step === 2) return;
    setErrorCode(null);
    setStep(step === 0 ? 1 : 2);
  }

  function cancel(): void {
    if (isErasing) return;
    setStep(0);
  }

  async function confirm(): Promise<void> {
    if (step !== 2 || !acquireBackupLock()) return;
    setIsErasing(true);
    setErrorCode(null);
    try {
      await new BackupRepository(await openDatabase()).eraseAll();
    } catch (error) {
      setErrorCode(toErrorCode(error));
      setStep(0);
      setIsErasing(false);
      releaseBackupLock();
      return;
    }
    await afterDataReplaced();
    releaseBackupLock();
    setIsErasing(false);
    setDone(true);
  }

  return { step, isErasing, done, errorCode, advance, cancel, confirm };
}
