import type { Dictionary } from "./pt-BR";

export type ErrorCode = keyof Dictionary["errors"];

export const UNKNOWN_ERROR: ErrorCode = "UNKNOWN";
