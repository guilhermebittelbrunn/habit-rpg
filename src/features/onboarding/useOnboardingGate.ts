import { useCallback, useEffect, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";

type GateState =
  | { status: "loading" }
  | { status: "ready"; hasProgram: boolean }
  | { status: "error"; errorCode: ErrorCode };

export type OnboardingGate = GateState & { retry(): void };

/** First use goes to the questionnaire; once a program is saved, the app opens on Today. */
export function useOnboardingGate(): OnboardingGate {
  const [state, setState] = useState<GateState>({ status: "loading" });

  const check = useCallback(() => {
    setState({ status: "loading" });
    openDatabase()
      .then((db) => new ProgramRepository(db).getLatest())
      .then(
        (program) => setState({ status: "ready", hasProgram: program !== null }),
        (error: unknown) => setState({ status: "error", errorCode: toErrorCode(error) }),
      );
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  return { ...state, retry: check };
}
