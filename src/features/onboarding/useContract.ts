import { useCallback, useEffect, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { ProgramRepository, type StoredProgram } from "@/data/repositories/ProgramRepository";
import type { ContractOption, LocalDate, StreakContract } from "@/engine/types";
import { contractOptions } from "@/engine/xp";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";

export type ContractState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode; retry(): void }
  /** Already signed, or no program at all: Today takes over from here. */
  | { status: "signed" }
  | {
      status: "ready";
      options: readonly ContractOption[];
      /** Day 66 of the program. */
      endDate: LocalDate;
      selected: StreakContract | null;
      select(days: StreakContract): void;
      isSaving: boolean;
      saveErrorCode: ErrorCode | null;
      /** Resolves true once saved; a second call while saving does nothing. */
      sign(): Promise<boolean>;
    };

type LoadState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "signed" }
  | { status: "ready"; program: StoredProgram };

const OPTIONS = contractOptions();

/** The streak contract and the 66-day commitment of the latest program, signed together. */
export function useContract(): ContractState {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [selected, setSelected] = useState<StreakContract | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveErrorCode, setSaveErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  const read = useCallback(() => {
    setLoad({ status: "loading" });
    openDatabase()
      .then((db) => new ProgramRepository(db).getLatest())
      .then(
        (program) =>
          setLoad(
            program === null || program.streakContract !== null
              ? { status: "signed" }
              : { status: "ready", program },
          ),
        (error: unknown) => setLoad({ status: "error", errorCode: toErrorCode(error) }),
      );
  }, []);

  useEffect(() => {
    read();
  }, [read]);

  if (load.status === "loading" || load.status === "signed") return load;
  if (load.status === "error") return { ...load, retry: read };

  const { program } = load;

  async function sign(): Promise<boolean> {
    if (savingRef.current || selected === null) return false;
    savingRef.current = true;
    setIsSaving(true);
    setSaveErrorCode(null);
    let saved = false;
    try {
      const db = await openDatabase();
      await new ProgramRepository(db).signContract(program.id, selected, new Date());
      saved = true;
    } catch (error) {
      setSaveErrorCode(toErrorCode(error));
    }
    // After a successful save the screen stays locked: it is about to leave.
    if (!saved) {
      savingRef.current = false;
      setIsSaving(false);
    }
    return saved;
  }

  return {
    status: "ready",
    options: OPTIONS,
    endDate: program.endDate,
    selected,
    select: (days) => {
      if (!savingRef.current) setSelected(days);
    },
    isSaving,
    saveErrorCode,
    sign,
  };
}
