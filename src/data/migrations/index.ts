import { migration0001 } from "./0001_init";
import { migration0002 } from "./0002_answers_profiles";
import { migration0003 } from "./0003_program_plan";
import { migration0004 } from "./0004_progress";
import { migration0005 } from "./0005_answers_draft";
import { migration0006 } from "./0006_skips";
import { migration0007 } from "./0007_commitment";
import { migration0008 } from "./0008_quest_amounts";
import { migration0009 } from "./0009_phase_shown";
import { migration0010 } from "./0010_quest_sessions";
import type { Migration } from "./types";

export const MIGRATIONS: readonly Migration[] = [
  migration0001,
  migration0002,
  migration0003,
  migration0004,
  migration0005,
  migration0006,
  migration0007,
  migration0008,
  migration0009,
  migration0010,
];
