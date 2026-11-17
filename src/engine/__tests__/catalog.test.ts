import { describe, expect, it } from "vitest";
import {
  availableQuests,
  GENERAL_LIMITATIONS,
  isQuestAllowed,
  QUEST_CATALOG,
  SUBSTITUTE_BY_TRIGGER,
} from "@/engine/catalog";
import {
  PREFERRED_QUESTS_BY_HEALTH_GOAL,
  PREFERRED_QUESTS_BY_MIND_ISSUE,
  PREFERRED_QUESTS_BY_PURPOSE_FOCUS,
  PREFERRED_QUESTS_BY_WORK_FOCUS,
  TREADMILL_MODALITIES,
  TREADMILL_START_BY_ACTIVITY,
} from "@/engine/constants";
import {
  ANCHORS,
  EQUIPMENT,
  MODALITIES,
  RELAPSE_TRIGGERS,
  RESTRICTIONS,
  type Restriction,
} from "@/engine/questionnaire";
import { ATTRIBUTES, PILLARS, type Quest, type QuestId } from "@/engine/types";

const ABSTINENCE_QUESTS: readonly QuestId[] = ["no_porn", "no_alcohol", "no_smoking"];
const NO_CONSTRAINTS = { restrictions: [], equipment: [], modalities: [] } as const;

function quest(id: QuestId): Quest {
  const found = QUEST_CATALOG.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`quest ${id} is not in the catalog`);
  return found;
}

function availableIds(restrictions: readonly Restriction[]): QuestId[] {
  return availableQuests({ restrictions, equipment: [], modalities: [] }).map((candidate) => candidate.id);
}

describe("catálogo de quests", () => {
  it("o catálogo tem 33 quests com ids únicos", () => {
    const ids = QUEST_CATALOG.map((candidate) => candidate.id);

    expect(ids).toHaveLength(33);
    expect(new Set(ids).size).toBe(33);
  });

  it("toda quest alimenta exatamente 2 atributos distintos", () => {
    for (const candidate of QUEST_CATALOG) {
      const [first, second] = candidate.attributes;
      expect(candidate.attributes, candidate.id).toHaveLength(2);
      expect(first, candidate.id).not.toBe(second);
      expect(ATTRIBUTES, candidate.id).toEqual(expect.arrayContaining([...candidate.attributes]));
    }
  });

  it("toda quest pertence a um dos 7 pilares", () => {
    for (const candidate of QUEST_CATALOG) expect(PILLARS, candidate.id).toContain(candidate.pillar);
  });

  it("frequência inicial e alvo ficam entre 1 e 7 e o alvo não é menor", () => {
    for (const { id, frequency } of QUEST_CATALOG) {
      expect(frequency.start, id).toBeGreaterThanOrEqual(1);
      expect(frequency.target, id).toBeLessThanOrEqual(7);
      expect(frequency.target, id).toBeGreaterThanOrEqual(frequency.start);
    }
  });
});

describe("filtros por restrição e equipamento", () => {
  it.each([
    ["knee", "walk_run"],
    ["ankle", "walk_run"],
    ["hip", "walk_run"],
    ["shoulder", "push_ups"],
    ["back", "sit_ups"],
  ] as const)("a restrição %s remove %s", (restriction, removed) => {
    expect(availableIds([restriction])).not.toContain(removed);
    expect(availableIds([])).toContain(removed);
  });

  it("remove Caminhada ou corrida com articulações ou coração e respiração", () => {
    expect(availableIds(["joints"])).not.toContain("walk_run");
    expect(availableIds(["heart_breathing"])).not.toContain("walk_run");
  });

  it("uma restrição remove só as quests ligadas a ela", () => {
    expect(availableIds(["shoulder"])).toHaveLength(29);
  });

  it("sem equipamento ficam 30 quests", () => {
    const ids = availableQuests(NO_CONSTRAINTS).map((candidate) => candidate.id);

    expect(ids).toHaveLength(30);
    expect(ids).not.toContain("strength_training");
    expect(ids).not.toContain("cycling");
    expect(ids).not.toContain("treadmill");
  });

  it("academia em B6 libera o treino de força", () => {
    expect(isQuestAllowed(quest("strength_training"), { ...NO_CONSTRAINTS, equipment: ["gym"] })).toBe(true);
    expect(isQuestAllowed(quest("strength_training"), NO_CONSTRAINTS)).toBe(false);
  });

  it("bicicleta em B5 libera Pedalar", () => {
    expect(isQuestAllowed(quest("cycling"), { ...NO_CONSTRAINTS, equipment: ["bike"] })).toBe(true);
  });

  it.each(["pool", "park_street", "dumbbells", "resistance_band", "pull_up_bar"] as const)(
    "%s não libera nenhuma quest",
    (item) => {
      expect(availableQuests({ ...NO_CONSTRAINTS, equipment: [item] })).toHaveLength(30);
    },
  );

  it("com todas as restrições e sem equipamento o catálogo filtrado ainda tem 27 quests", () => {
    const ids = availableIds(RESTRICTIONS);

    expect(ids).toHaveLength(27);
    expect(ids).not.toContain("walk_run");
    expect(ids).not.toContain("push_ups");
    expect(ids).not.toContain("sit_ups");
  });

  it("com todas as restrições e todo equipamento o treino de força e Pedalar continuam liberados", () => {
    const ids = availableQuests({
      restrictions: RESTRICTIONS,
      equipment: EQUIPMENT,
      modalities: MODALITIES,
    }).map((candidate) => candidate.id);

    expect(ids).toHaveLength(29);
    expect(ids).toContain("strength_training");
    expect(ids).toContain("cycling");
  });

  it.each(GENERAL_LIMITATIONS)("a limitação geral %s tira corrida, flexões e abdominais", (limitation) => {
    const ids = availableIds([limitation]);

    expect(ids).not.toContain("walk_run");
    expect(ids).not.toContain("push_ups");
    expect(ids).not.toContain("sit_ups");
    expect(ids).toHaveLength(27);
  });

  it("limitação geral não tira força nem bike com o equipamento", () => {
    const constraints = {
      restrictions: GENERAL_LIMITATIONS,
      equipment: ["gym", "bike"],
      modalities: [],
    } as const;

    expect(isQuestAllowed(quest("strength_training"), constraints)).toBe(true);
    expect(isQuestAllowed(quest("cycling"), constraints)).toBe(true);
    expect(isQuestAllowed(quest("stretching"), constraints)).toBe(true);
  });

  it("MT-R6: esteira em B5 com esteira ou caminhar em B7 libera a esteira", () => {
    for (const modality of TREADMILL_MODALITIES) {
      expect(
        isQuestAllowed(quest("treadmill"), {
          ...NO_CONSTRAINTS,
          equipment: ["treadmill"],
          modalities: [modality],
        }),
        modality,
      ).toBe(true);
    }
    expect(quest("treadmill").filters.requiresAnyModality).toEqual(["treadmill", "walk_street"]);
  });

  it("MT-R6: esteira sem modalidade de caminhada fica de fora", () => {
    const others = MODALITIES.filter((modality) => !TREADMILL_MODALITIES.includes(modality));

    expect(
      isQuestAllowed(quest("treadmill"), { ...NO_CONSTRAINTS, equipment: ["treadmill"], modalities: others }),
    ).toBe(false);
    expect(isQuestAllowed(quest("treadmill"), { ...NO_CONSTRAINTS, equipment: ["treadmill"] })).toBe(false);
  });

  it("MT-R6: caminhar em B7 sem esteira em B5 não libera a esteira", () => {
    expect(isQuestAllowed(quest("treadmill"), { ...NO_CONSTRAINTS, modalities: ["walk_street"] })).toBe(
      false,
    );
  });

  it("quest sem modalidade exigida ignora B7", () => {
    expect(isQuestAllowed(quest("walk_run"), { ...NO_CONSTRAINTS, modalities: ["swimming"] })).toBe(true);
  });

  it.each(["knee", "ankle", "hip", "joints", "heart_breathing", ...GENERAL_LIMITATIONS] as const)(
    "MT-R7: a limitação %s tira a esteira",
    (restriction) => {
      const constraints = {
        restrictions: [restriction],
        equipment: ["treadmill"],
        modalities: ["treadmill"],
      } as const;

      expect(isQuestAllowed(quest("treadmill"), constraints)).toBe(false);
    },
  );

  it("MT-R7: costas e ombro não tiram a esteira", () => {
    const constraints = {
      restrictions: ["back", "shoulder"],
      equipment: ["treadmill"],
      modalities: ["treadmill"],
    } as const;

    expect(isQuestAllowed(quest("treadmill"), constraints)).toBe(true);
  });

  it("catálogo vazio devolve lista vazia", () => {
    expect(availableQuests(NO_CONSTRAINTS, [])).toEqual([]);
  });
});

describe("âncora e versão mínima", () => {
  it("toda quest tem anchorDefault entre as âncoras de S11", () => {
    for (const candidate of QUEST_CATALOG) expect(ANCHORS, candidate.id).toContain(candidate.anchorDefault);
  });

  it("Meditar fica depois do café, Diário ao deitar e Alongamento ao acordar", () => {
    expect(quest("meditate").anchorDefault).toBe("breakfast");
    expect(quest("journal").anchorDefault).toBe("bedtime");
    expect(quest("stretching").anchorDefault).toBe("wake_up");
  });

  it("a versão mínima não passa da meta inicial", () => {
    const shortestSession = Math.min(
      ...Object.values(TREADMILL_START_BY_ACTIVITY).map(({ minutes }) => minutes),
    );
    for (const { id, goal, minimalVersion } of QUEST_CATALOG) {
      if (minimalVersion === null) continue;
      if (goal.kind === "session") {
        expect(minimalVersion, id).toBeGreaterThan(0);
        expect(minimalVersion, id).toBeLessThanOrEqual(shortestSession);
      }
      if (goal.kind !== "amount") continue;
      expect(minimalVersion, id).toBeGreaterThan(0);
      expect(minimalVersion, id).toBeLessThanOrEqual(goal.start);
    }
  });

  it("quests sim/não e de horário de sono não têm versão mínima numérica", () => {
    const withoutNumber = QUEST_CATALOG.filter(
      ({ goal }) => goal.kind !== "amount" && goal.kind !== "session",
    );

    expect(withoutNumber.length).toBeGreaterThan(0);
    for (const { id, minimalVersion } of withoutNumber) expect(minimalVersion, id).toBeNull();
  });

  it("a versão mínima é 1 flexão, 1 página e 1 minuto de meditação", () => {
    expect(quest("push_ups").minimalVersion).toBe(1);
    expect(quest("reading").minimalVersion).toBe(1);
    expect(quest("meditate").minimalVersion).toBe(1);
  });
});

describe("substituto das abstinências", () => {
  it("toda quest de abstinência tem substituto para os 5 gatilhos de D2", () => {
    for (const id of ABSTINENCE_QUESTS) {
      expect(Object.keys(quest(id).substitute ?? {}).sort(), id).toEqual([...RELAPSE_TRIGGERS].sort());
    }
  });

  it("só as quests de abstinência têm substituto", () => {
    const withSubstitute = QUEST_CATALOG.filter((candidate) => candidate.substitute).map(
      (candidate) => candidate.id,
    );

    expect(withSubstitute.sort()).toEqual([...ABSTINENCE_QUESTS].sort());
  });

  it("tarde da noite leva a ler 10 minutos", () => {
    expect(SUBSTITUTE_BY_TRIGGER.late_night).toBe("read_10_min");
  });

  it("tédio leva a caminhar 5 minutos e estresse à respiração guiada", () => {
    expect(SUBSTITUTE_BY_TRIGGER.boredom).toBe("walk_5_min");
    expect(SUBSTITUTE_BY_TRIGGER.stress).toBe("guided_breathing");
  });
});

describe("quests preferidas pelas respostas de área", () => {
  it.each([
    ["B1", "body", PREFERRED_QUESTS_BY_HEALTH_GOAL],
    ["C1", "mind", PREFERRED_QUESTS_BY_MIND_ISSUE],
    ["F1", "drive", PREFERRED_QUESTS_BY_WORK_FOCUS],
    ["H1", "purpose", PREFERRED_QUESTS_BY_PURPOSE_FOCUS],
  ] as const)("toda quest preferida de %s é do pilar %s", (_question, pillar, table) => {
    const candidates = Object.values(table).flat();

    expect(candidates.length).toBeGreaterThan(0);
    for (const id of candidates) expect(quest(id).pillar, id).toBe(pillar);
  });
});
