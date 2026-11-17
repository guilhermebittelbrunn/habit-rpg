import { describe, expect, it } from "vitest";
import { QUEST_CATALOG, SUBSTITUTE_BY_TRIGGER } from "@/engine/catalog";
import type { EngineErrorCode } from "@/engine/errors";
import { ANCHORS, OBSTACLES, QUESTIONS, RELAPSE_TRIGGERS } from "@/engine/questionnaire";
import {
  ADVANCE_HOLDS,
  type AmountUnit,
  ATTRIBUTES,
  CALENDAR_DAY_STATUSES,
  ENERGY_LEVELS,
  PILLARS,
  RESET_TYPES,
  REVIEW_OUTCOMES,
  SKIP_REASONS,
} from "@/engine/types";
import ptBR from "@/i18n/pt-BR";

const ENGINE_ERROR_CODES: Record<EngineErrorCode, true> = {
  INVALID_ANSWERS: true,
  INVALID_PLAN_INPUT: true,
  INVALID_PROGRESS_INPUT: true,
  INVALID_REMINDER_INPUT: true,
};

type Tree = { [key: string]: string | Tree };

function lookup(path: string): string | Tree | undefined {
  return path.split(".").reduce<string | Tree | undefined>(
    (node, key) => {
      if (node === undefined || typeof node === "string") return undefined;
      return node[key];
    },
    ptBR as unknown as Tree,
  );
}

function missing(paths: readonly string[]): string[] {
  return paths.filter((path) => typeof lookup(path) !== "string");
}

describe("chaves de i18n do motor", () => {
  it("toda pergunta tem título e toda opção tem texto", () => {
    const paths = QUESTIONS.flatMap((question) => [
      `onboarding.${question.id}.title`,
      ...(question.kind === "scale"
        ? []
        : question.options.map((option) => `onboarding.${question.id}.options.${option}`)),
      ...(question.kind === "multiple"
        ? (question.shortcuts ?? []).map(({ id }) => `onboarding.${question.id}.shortcuts.${id}`)
        : []),
    ]);

    expect(missing(paths)).toEqual([]);
  });

  it("todo pilar, atributo e tipo de reset tem nome", () => {
    const paths = [
      ...PILLARS.map((pillar) => `pillars.${pillar}`),
      ...ATTRIBUTES.map((attribute) => `attributes.${attribute}`),
      ...RESET_TYPES.map((resetType) => `resetTypes.${resetType}`),
    ];

    expect(missing(paths)).toEqual([]);
  });

  it("toda quest tem nome e versão mínima", () => {
    const paths = QUEST_CATALOG.flatMap(({ id }) => [`quests.${id}.name`, `quests.${id}.minimal`]);

    expect(missing(paths)).toEqual([]);
  });

  it("toda quest tem a ação da frase se–então", () => {
    const paths = QUEST_CATALOG.map(({ id }) => `quests.${id}.action`);

    expect(missing(paths)).toEqual([]);
  });

  it("toda âncora tem o começo da frase se–então", () => {
    expect(missing(ANCHORS.map((anchor) => `ifThen.anchors.${anchor}`))).toEqual([]);
  });

  it("toda âncora tem o rótulo da S11 usado nos horários dos Ajustes", () => {
    expect(missing(ANCHORS.map((anchor) => `onboarding.S11.options.${anchor}`))).toEqual([]);
  });

  it("todo obstáculo de B3 e todo gatilho de D2 têm o texto do plano para obstáculos", () => {
    const paths = [...OBSTACLES, ...RELAPSE_TRIGGERS].map((cue) => `ifThen.obstacle.cues.${cue}`);

    expect(missing(paths)).toEqual([]);
  });

  it("toda ação substituta tem texto", () => {
    const paths = Object.values(SUBSTITUTE_BY_TRIGGER).map((action) => `substitutes.${action}`);

    expect(missing(paths)).toEqual([]);
  });

  it("todo código de EngineError tem mensagem", () => {
    const paths = Object.keys(ENGINE_ERROR_CODES).map((code) => `errors.${code}`);

    expect(missing(paths)).toEqual([]);
  });

  it("todo motivo de pulo tem texto", () => {
    expect(missing(SKIP_REASONS.map((reason) => `today.skipReasons.${reason}`))).toEqual([]);
  });

  it("todo nível de energia tem texto", () => {
    expect(missing(ENERGY_LEVELS.map((energy) => `today.checkin.levels.${energy}`))).toEqual([]);
  });

  it("todo resultado da revisão tem rótulo", () => {
    expect(missing(REVIEW_OUTCOMES.map((outcome) => `review.outcomes.${outcome}`))).toEqual([]);
  });

  it("toda explicação de avanço parado tem texto", () => {
    expect(missing(ADVANCE_HOLDS.map((hold) => `review.holds.${hold}`))).toEqual([]);
  });

  it("todo estado do calendário de quest tem legenda", () => {
    expect(missing(CALENDAR_DAY_STATUSES.map((status) => `quest.history.legend.${status}`))).toEqual([]);
  });

  it("toda unidade de meta do catálogo tem texto no singular e no plural", () => {
    const units = new Set<AmountUnit>(
      QUEST_CATALOG.flatMap(({ goal }) =>
        goal.kind === "amount" ? [goal.unit, ...(goal.targetUnit ? [goal.targetUnit] : [])] : [],
      ),
    );
    const paths = [...units].flatMap((unit) => [
      `today.goal.units.${unit}_one`,
      `today.goal.units.${unit}_other`,
    ]);

    expect(missing(paths)).toEqual([]);
  });

  it("não há chave de pergunta, pilar ou quest sem dono no motor", () => {
    const questionIds = new Set<string>(QUESTIONS.map((question) => question.id));
    const questIds = new Set<string>(QUEST_CATALOG.map((quest) => quest.id));

    expect(Object.keys(ptBR.onboarding).filter((id) => !questionIds.has(id))).toEqual([]);
    expect(Object.keys(ptBR.quests).filter((id) => !questIds.has(id))).toEqual([]);
    expect(Object.keys(ptBR.pillars).sort()).toEqual([...PILLARS].sort());
  });
});
