import { migration0001 } from "./0001_init";
import type { Migration } from "./types";

export const MIGRATIONS: readonly Migration[] = [migration0001];
