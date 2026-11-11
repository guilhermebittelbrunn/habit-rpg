import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { QUEST_CATALOG } from "@/engine/catalog/quests";
import {
  AVATAR_FACE_CROP,
  CELEBRATION_SCENE_FOCUS,
  CHARACTER_FACE_CROP,
  celebrationScene,
  characterAvatar,
  characterPortrait,
  DEFAULT_SCENE_FOCUS,
  EXTRA_ART,
  EXTRA_ART_NAMES,
  hasTierPortrait,
  MAX_EXTRA_ART_BYTES,
  MAX_ONBOARDING_SCENE_BYTES,
  MAX_QUEST_SCENE_BYTES,
  ONBOARDING_SCENE_NAMES,
  ONBOARDING_SCENES,
  onboardingScene,
  pickScene,
  QUEST_SCENE_FOCUS,
  QUEST_SCENES,
  questScene,
  questSceneFocus,
  type SceneSource,
} from "../scenes";

const QUESTS_DIR = fileURLToPath(new URL("../../../../assets/illustrations/quests", import.meta.url));
const ONBOARDING_DIR = fileURLToPath(new URL("../../../../assets/illustrations/onboarding", import.meta.url));
const EXTRAS_DIR = fileURLToPath(new URL("../../../../assets/illustrations/extras", import.meta.url));
const EXTENSION = ".webp";

interface SceneFolder {
  dir: string;
  label: string;
  registry: Record<string, SceneSource>;
  maxBytes: number;
}

const FOLDERS: SceneFolder[] = [
  { dir: QUESTS_DIR, label: "quests", registry: QUEST_SCENES, maxBytes: MAX_QUEST_SCENE_BYTES },
  {
    dir: ONBOARDING_DIR,
    label: "onboarding",
    registry: ONBOARDING_SCENES,
    maxBytes: MAX_ONBOARDING_SCENE_BYTES,
  },
  { dir: EXTRAS_DIR, label: "extras", registry: EXTRA_ART, maxBytes: MAX_EXTRA_ART_BYTES },
];

// Dotfiles (.gitkeep, .DS_Store) are never bundled, so they are not scenes.
function sceneFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => !name.startsWith("."));
}

function sceneKey(file: string): string {
  return file.slice(0, -EXTENSION.length);
}

describe("registro de ilustrações", () => {
  it("o registro tem uma entrada para cada uma das 32 quests do catálogo", () => {
    const catalogIds = QUEST_CATALOG.map((quest) => quest.id).sort();

    expect(Object.keys(QUEST_SCENES).sort()).toEqual(catalogIds);
    expect(catalogIds).toHaveLength(32);
    for (const source of Object.values(QUEST_SCENES)) {
      expect(source === null || Boolean(source)).toBe(true);
    }
  });

  it("o registro tem as 4 telas do onboarding", () => {
    expect(Object.keys(ONBOARDING_SCENES)).toEqual([...ONBOARDING_SCENE_NAMES]);
    expect(ONBOARDING_SCENE_NAMES).toEqual(["questionnaire", "health", "result", "plan"]);
  });

  it("quest sem imagem registrada cai no fallback", () => {
    const fake = { uri: "scene.webp" };

    expect(pickScene({ water: null }, "water")).toBeNull();
    expect(pickScene<"water">({}, "water")).toBeNull();
    expect(pickScene({ water: fake }, "water")).toBe(fake);
    expect(questScene("water")).toBe(QUEST_SCENES.water);
    expect(onboardingScene("health")).toBe(ONBOARDING_SCENES.health);
  });

  it("todo arquivo presente tem nome de quest do catálogo e extensão .webp", () => {
    const misnamed = FOLDERS.flatMap(({ dir, label, registry }) =>
      sceneFiles(dir)
        .filter((file) => !file.endsWith(EXTENSION) || !Object.hasOwn(registry, sceneKey(file)))
        .map((file) => `${label}/${file}`),
    );

    expect(misnamed, `esperado <id>${EXTENSION} com um id conhecido`).toEqual([]);
  });

  it("todo arquivo presente está ligado no registro", () => {
    const unlinked = FOLDERS.flatMap(({ dir, label, registry }) =>
      sceneFiles(dir)
        .filter((file) => file.endsWith(EXTENSION))
        .map(sceneKey)
        .filter((key) => Object.hasOwn(registry, key) && registry[key] == null)
        .map((key) => `${label}/${key}${EXTENSION}`),
    );

    expect(unlinked, "arquivo presente, mas a entrada no registro continua null").toEqual([]);
  });

  it("toda entrada ligada no registro tem o arquivo na pasta", () => {
    const missing = FOLDERS.flatMap(({ dir, label, registry }) =>
      Object.entries(registry)
        .filter(([key, source]) => source != null && !existsSync(join(dir, `${key}${EXTENSION}`)))
        .map(([key]) => `${label}/${key}${EXTENSION}`),
    );

    expect(missing, "entrada ligada no registro, mas o arquivo não existe").toEqual([]);
  });

  it("todo arquivo presente respeita o limite de bytes", () => {
    const oversized = FOLDERS.flatMap(({ dir, label, maxBytes }) =>
      sceneFiles(dir)
        .map((file) => ({ file, size: statSync(join(dir, file)).size }))
        .filter(({ size }) => size > maxBytes)
        .map(({ file, size }) => `${label}/${file}: ${size} B, limite ${maxBytes / 1000} KB`),
    );

    expect(oversized, "arquivo acima do limite de bytes").toEqual([]);
  });
});

describe("ponto de foco das cenas", () => {
  it("o registro de foco tem as 32 quests do catálogo", () => {
    const catalogIds = QUEST_CATALOG.map((quest) => quest.id).sort();

    expect(Object.keys(QUEST_SCENE_FOCUS).sort()).toEqual(catalogIds);
    expect(questSceneFocus("push_ups")).toBe(QUEST_SCENE_FOCUS.push_ups);
  });

  it("todo ponto de foco fica entre 0 e 1", () => {
    const outside = Object.entries(QUEST_SCENE_FOCUS)
      .filter(([, focus]) => [focus.x, focus.y].some((value) => value < 0 || value > 1))
      .map(([id]) => id);

    expect(outside).toEqual([]);
  });

  it("os pontos de foco das cenas do protótipo seguem o README do design", () => {
    expect(QUEST_SCENE_FOCUS).toMatchObject({
      wake_on_time: { x: 0.5, y: 0.28 },
      morning_sunlight: { x: 0.62, y: 0.3 },
      water: { x: 0.5, y: 0.3 },
      push_ups: { x: 0.5, y: 0.4 },
      sit_ups: { x: 0.5, y: 0.45 },
      stretching: { x: 0.5, y: 0.35 },
      walk_run: { x: 0.72, y: 0.12 },
      meditate: { x: 0.5, y: 0.18 },
      breathing: { x: 0.5, y: 0.25 },
      plan_day: { x: 0.5, y: 0.28 },
      prepare_tomorrow: { x: 0.5, y: 0.3 },
      in_bed_on_time: { x: 0.5, y: 0.3 },
      phone_out_of_bedroom: { x: 0.5, y: 0.3 },
    });
  });

  it("as cenas fora do protótipo partem do foco padrão, centro e 30%", () => {
    expect(DEFAULT_SCENE_FOCUS).toEqual({ x: 0.5, y: 0.3 });
    expect(QUEST_SCENE_FOCUS.steps).toBe(DEFAULT_SCENE_FOCUS);
    expect(QUEST_SCENE_FOCUS.kindness).toBe(DEFAULT_SCENE_FOCUS);
  });
});

describe("artes extras das celebrações", () => {
  it("o registro tem a cena de celebração, a folha do personagem e os 4 retratos de faixa", () => {
    expect(Object.keys(EXTRA_ART)).toEqual([...EXTRA_ART_NAMES]);
    expect(EXTRA_ART_NAMES).toEqual([
      "celebration",
      "character_sheet",
      "tier_1",
      "tier_2",
      "tier_3",
      "tier_4",
    ]);
    expect(celebrationScene()).toBe(EXTRA_ART.celebration);
  });

  it("sem o retrato da faixa, o nível mostra o rosto recortado da folha do personagem", () => {
    expect(characterPortrait(2, { character_sheet: EXTRA_ART.character_sheet, tier_2: null })).toEqual({
      source: EXTRA_ART.character_sheet,
      crop: CHARACTER_FACE_CROP,
    });
  });

  it("com o retrato da faixa, o nível mostra a imagem inteira dele", () => {
    const tier = { uri: "tier_3.webp" };

    expect(characterPortrait(3, { character_sheet: EXTRA_ART.character_sheet, tier_3: tier })).toEqual({
      source: tier,
      crop: { x: 0, y: 0, size: 1 },
    });
  });

  it("a faixa só tem visual novo quando o retrato dela existe", () => {
    const tier = { uri: "tier_3.webp" };

    expect(hasTierPortrait(3, { tier_3: tier })).toBe(true);
    expect(hasTierPortrait(3, { tier_3: null })).toBe(false);
    expect(hasTierPortrait(2, { character_sheet: EXTRA_ART.character_sheet, tier_3: tier })).toBe(false);
    expect(hasTierPortrait(1, {})).toBe(false);
  });

  it("no registro atual, cada faixa tem visual novo só se o retrato dela estiver ligado", () => {
    expect(([1, 2, 3, 4] as const).map((tier) => hasTierPortrait(tier))).toEqual(
      ([1, 2, 3, 4] as const).map((tier) => EXTRA_ART[`tier_${tier}`] !== null),
    );
  });

  it("sem folha nem retrato, o círculo fica liso", () => {
    expect(characterPortrait(1, {}).source).toBeNull();
  });

  it("o foco da celebração e o recorte do rosto ficam dentro da imagem", () => {
    const { x, y, size } = CHARACTER_FACE_CROP;

    expect([CELEBRATION_SCENE_FOCUS.x, CELEBRATION_SCENE_FOCUS.y].every((v) => v >= 0 && v <= 1)).toBe(true);
    expect(size).toBeGreaterThan(0);
    expect(x + size).toBeLessThanOrEqual(1);
    expect(y + size).toBeLessThanOrEqual(1);
  });
});

describe("avatar do Perfil", () => {
  it("sem o retrato da faixa, o Perfil mostra o rosto calmo recortado da folha", () => {
    expect(characterAvatar(2, { character_sheet: EXTRA_ART.character_sheet, tier_2: null })).toEqual({
      source: EXTRA_ART.character_sheet,
      crop: AVATAR_FACE_CROP,
    });
  });

  it("com o retrato da faixa, o Perfil mostra a imagem inteira dele", () => {
    const tier = { uri: "tier_4.webp" };

    expect(characterAvatar(4, { character_sheet: EXTRA_ART.character_sheet, tier_4: tier })).toEqual({
      source: tier,
      crop: { x: 0, y: 0, size: 1 },
    });
  });

  it("o avatar e a tela de nível recortam rostos diferentes da mesma folha", () => {
    const sheetOnly = { character_sheet: EXTRA_ART.character_sheet };

    expect(characterAvatar(1, sheetOnly).source).toBe(characterPortrait(1, sheetOnly).source);
    expect(characterAvatar(1, sheetOnly).crop).not.toEqual(characterPortrait(1, sheetOnly).crop);
    expect(characterPortrait(1, sheetOnly).crop).toEqual(CHARACTER_FACE_CROP);
  });

  it("sem folha nem retrato, o avatar fica liso", () => {
    expect(characterAvatar(3, {}).source).toBeNull();
  });

  it("o recorte do avatar fica dentro da imagem", () => {
    const { x, y, size } = AVATAR_FACE_CROP;

    expect(size).toBeGreaterThan(0);
    expect(x + size).toBeLessThanOrEqual(1);
    expect(y + size).toBeLessThanOrEqual(1);
  });
});
