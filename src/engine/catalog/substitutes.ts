import type { RelapseTrigger } from "../questionnaire/options";
import type { SubstituteAction } from "../types";

export const SUBSTITUTE_BY_TRIGGER: Readonly<Record<RelapseTrigger, SubstituteAction>> = {
  late_night: "read_10_min",
  boredom: "walk_5_min",
  stress: "guided_breathing",
  alone: "message_someone",
  social_pressure: "rehearsed_refusal",
};
