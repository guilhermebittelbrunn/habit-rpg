import { migration0001 } from "./0001_init";
import { migration0002 } from "./0002_answers_profiles";
import type { Migration } from "./types";

export const MIGRATIONS: readonly Migration[] = [migration0001, migration0002];
