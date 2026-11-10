import { describe, expect, it } from "vitest";
import { DEFAULT_OBSTACLE_CUE } from "@/engine/constants";
import { obstaclePlan } from "@/engine/planner";
import { signalsBuilder } from "./fixtures/builders";

describe("R141: abstinência com D2 responde ao gatilho com o substituto", () => {
  it("Sem álcool com Tarde da noite: se for tarde da noite, ler 10 minutos", () => {
    const signals = signalsBuilder({ vices: ["alcohol"], relapseTrigger: "late_night", obstacle: "no_time" });

    expect(obstaclePlan("no_alcohol", signals)).toEqual({ cue: "late_night", substitute: "read_10_min" });
  });

  it("Sem cigarro com Estresse responde com a respiração guiada", () => {
    const signals = signalsBuilder({ vices: ["smoking"], relapseTrigger: "stress" });

    expect(obstaclePlan("no_smoking", signals)).toEqual({ cue: "stress", substitute: "guided_breathing" });
  });
});

describe("R142: nas outras quests o obstáculo é B3, depois D2, com a versão mínima", () => {
  it("com B3 Sem tempo, Flexões responde com a versão mínima", () => {
    const signals = signalsBuilder({ obstacle: "no_time", relapseTrigger: "boredom" });

    expect(obstaclePlan("push_ups", signals)).toEqual({ cue: "no_time", substitute: null });
  });

  it("sem B3 e com D2 Tédio, Ler usa o tédio", () => {
    const signals = signalsBuilder({ relapseTrigger: "boredom" });

    expect(obstaclePlan("reading", signals)).toEqual({ cue: "boredom", substitute: null });
  });

  it("abstinência sem D2 cai em B3", () => {
    const signals = signalsBuilder({ vices: ["alcohol"], obstacle: "give_up_fast" });

    expect(obstaclePlan("no_alcohol", signals)).toEqual({ cue: "give_up_fast", substitute: null });
  });
});

describe("R143: sem B3 e sem D2 o obstáculo é falta de tempo", () => {
  it("sem B3 nem D2 o obstáculo é falta de tempo", () => {
    expect(DEFAULT_OBSTACLE_CUE).toBe("no_time");
    expect(obstaclePlan("water", signalsBuilder())).toEqual({ cue: "no_time", substitute: null });
  });
});

describe("R144: Lesão também responde com a versão mínima", () => {
  it("Lesão responde com a versão mínima", () => {
    expect(obstaclePlan("stretching", signalsBuilder({ obstacle: "injury" }))).toEqual({
      cue: "injury",
      substitute: null,
    });
  });
});
