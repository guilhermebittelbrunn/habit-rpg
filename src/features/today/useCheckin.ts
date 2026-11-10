import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { CheckinRepository } from "@/data/repositories/CheckinRepository";
import type { Energy } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";

export interface Checkin {
  isSaving: boolean;
  errorCode: ErrorCode | null;
  /** Saves today's energy; answering again on the same day replaces it. */
  save(energy: Energy): Promise<void>;
}

export function useCheckin(onSaved: () => void): Checkin {
  const [isSaving, setIsSaving] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  async function save(energy: Energy): Promise<void> {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    setErrorCode(null);
    try {
      const now = new Date();
      const db = await openDatabase();
      await new CheckinRepository(db).save(toLocalDate(now), energy, now);
      onSaved();
    } catch (error) {
      setErrorCode(toErrorCode(error));
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  return { isSaving, errorCode, save };
}
