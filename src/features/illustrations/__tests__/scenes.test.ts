import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { QUEST_CATALOG } from "@/engine/catalog/quests";
import { COMPANION_STAGES, ENERGY_LEVELS, STREAK_CONTRACTS } from "@/engine/types";
import {
  PORTRAIT_ART_ASPECT_RATIO,
  QUEST_SCENE_ASPECT_RATIO,
  SHADOW_FALLBACK_OPACITY,
  SQUARE_ART_ASPECT_RATIO,
} from "@/ui/tokens";
import { CHAPTER_ART, MAX_CHAPTER_ART_BYTES } from "../chapterArt";
import {
  COMPANION_ART,
  COMPANION_SCENE_FOCUS,
  companionPortrait,
  companionScene,
  companionSpirit,
  MAX_COMPANION_ART_BYTES,
} from "../companionArt";
import {
  JOURNEY_ART,
  JOURNEY_ART_ASPECT_RATIO,
  JOURNEY_ART_FOCUS,
  journeyRegionArt,
  MAX_JOURNEY_ART_BYTES,
} from "../journeyArt";
import {
  AVATAR_FACE_CROP,
  CELEBRATION_SCENE_FOCUS,
  CHARACTER_FACE_CROP,
  celebrationScene,
  characterAvatar,
  characterPortrait,
  DEFAULT_SCENE_FOCUS,
  ENERGY_PORTRAIT_CROP,
  EXTRA_ART,
  EXTRA_ART_NAMES,
  EXTRA_SCENE_FOCUS,
  energyPortrait,
  extraScene,
  extraSceneOr,
  hasTierPortrait,
  MAX_EXTRA_ART_BYTES,
  MAX_ONBOARDING_SCENE_BYTES,
  MAX_QUEST_SCENE_BYTES,
  ONBOARDING_SCENE_NAMES,
  ONBOARDING_SCENES,
  onboardingScene,
  PHASE_SCENE_FOCUS,
  phaseArt,
  pickScene,
  QUEST_SCENE_FOCUS,
  QUEST_SCENES,
  questScene,
  questSceneFocus,
  rescueNoticeScene,
  type SceneSource,
  streakMedal,
} from "../scenes";
import { MAX_VICE_ART_BYTES, rescueArt, VICE_ART, VICE_ART_FOCUS, viceShadowArt } from "../viceArt";

const QUESTS_DIR = fileURLToPath(new URL("../../../../assets/illustrations/quests", import.meta.url));
const ONBOARDING_DIR = fileURLToPath(new URL("../../../../assets/illustrations/onboarding", import.meta.url));
const EXTRAS_DIR = fileURLToPath(new URL("../../../../assets/illustrations/extras", import.meta.url));
const VICES_DIR = fileURLToPath(new URL("../../../../assets/illustrations/vices", import.meta.url));
const JOURNEY_DIR = fileURLToPath(new URL("../../../../assets/illustrations/journey", import.meta.url));
const COMPANION_DIR = fileURLToPath(new URL("../../../../assets/illustrations/companion", import.meta.url));
const CHAPTERS_DIR = fileURLToPath(new URL("../../../../assets/illustrations/chapters", import.meta.url));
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
  { dir: VICES_DIR, label: "vices", registry: VICE_ART, maxBytes: MAX_VICE_ART_BYTES },
  { dir: JOURNEY_DIR, label: "journey", registry: JOURNEY_ART, maxBytes: MAX_JOURNEY_ART_BYTES },
  { dir: COMPANION_DIR, label: "companion", registry: COMPANION_ART, maxBytes: MAX_COMPANION_ART_BYTES },
  { dir: CHAPTERS_DIR, label: "chapters", registry: CHAPTER_ART, maxBytes: MAX_CHAPTER_ART_BYTES },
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
  it("o registro tem uma entrada para cada uma das 33 quests do catálogo", () => {
    const catalogIds = QUEST_CATALOG.map((quest) => quest.id).sort();

    expect(Object.keys(QUEST_SCENES).sort()).toEqual(catalogIds);
    expect(catalogIds).toHaveLength(33);
    for (const source of Object.values(QUEST_SCENES)) {
      expect(source === null || Boolean(source)).toBe(true);
    }
  });

  it("o registro tem as 5 telas do onboarding", () => {
    expect(Object.keys(ONBOARDING_SCENES)).toEqual([...ONBOARDING_SCENE_NAMES]);
    expect(ONBOARDING_SCENE_NAMES).toEqual(["welcome", "questionnaire", "health", "result", "plan"]);
  });

  it("quest sem imagem registrada cai no fallback", () => {
    const fake = { uri: "scene.webp" };

    expect(pickScene({ water: null }, "water")).toBeNull();
    expect(pickScene<"water">({}, "water")).toBeNull();
    expect(pickScene({ water: fake }, "water")).toBe(fake);
    expect(questScene("water")).toBe(QUEST_SCENES.water);
    expect(onboardingScene("health")).toBe(ONBOARDING_SCENES.health);
    expect(questScene("treadmill")).toBeNull();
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
  it("o registro de foco tem as 33 quests do catálogo", () => {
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
  it("o registro tem a celebração, a folha, as faixas, as artes da Hoje e da energia, o avatar, as classes, as medalhas e as fases", () => {
    expect(Object.keys(EXTRA_ART)).toEqual([...EXTRA_ART_NAMES]);
    expect(EXTRA_ART_NAMES).toEqual([
      "celebration",
      "character_sheet",
      "tier_1",
      "tier_2",
      "tier_3",
      "tier_4",
      "hard_day",
      "rescue",
      "all_done",
      "review_intro",
      "energy_low",
      "energy_normal",
      "energy_high",
      "avatar",
      "rebuilder",
      "starter",
      "fighter",
      "striver",
      "disciplined",
      "optimizer",
      "seeker",
      "challenger",
      "streak_7",
      "streak_14",
      "streak_30",
      "streak_50",
      "phase_foundation",
      "phase_building",
      "phase_consolidation",
      "cycle_end",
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

describe("artes dos estados da Hoje e do check-in", () => {
  it("a cena extra devolve a arte e o foco dela", () => {
    expect(extraScene("hard_day")).toEqual({ source: EXTRA_ART.hard_day, focus: EXTRA_SCENE_FOCUS.hard_day });
    expect(extraScene("hard_day", {}).source).toBeNull();
  });

  it("sem a arte, cada lugar volta à cena de antes", () => {
    const fallback = { source: { uri: "before.webp" }, focus: { x: 0.2, y: 0.8 } };
    const fake = { uri: "all_done.webp" };

    expect(extraSceneOr("all_done", fallback, { all_done: null })).toBe(fallback);
    expect(extraSceneOr("all_done", fallback, {})).toBe(fallback);
    expect(extraSceneOr("all_done", fallback, { all_done: fake })).toEqual({
      source: fake,
      focus: EXTRA_SCENE_FOCUS.all_done,
    });
  });

  it("o resgate usa a arte de resgate", () => {
    const fake = { uri: "rescue.webp" };

    expect(rescueNoticeScene("water", { rescue: fake })).toEqual({
      source: fake,
      focus: EXTRA_SCENE_FOCUS.rescue,
    });
    expect(rescueNoticeScene("water")).toEqual({ source: EXTRA_ART.rescue, focus: EXTRA_SCENE_FOCUS.rescue });
  });

  it("sem a arte de resgate, o aviso mostra a cena e o foco da quest", () => {
    expect(rescueNoticeScene("walk_run", {})).toEqual({
      source: QUEST_SCENES.walk_run,
      focus: QUEST_SCENE_FOCUS.walk_run,
    });
    expect(rescueNoticeScene("walk_run", { rescue: null }).focus).toBe(QUEST_SCENE_FOCUS.walk_run);
  });

  it("cada nível de energia tem o retrato dele", () => {
    expect(ENERGY_LEVELS.map((level) => energyPortrait(level))).toEqual([
      EXTRA_ART.energy_low,
      EXTRA_ART.energy_normal,
      EXTRA_ART.energy_high,
    ]);
    expect(energyPortrait("low", {})).toBeNull();
    expect(energyPortrait("high", { energy_high: null })).toBeNull();
  });

  it("o foco das cenas extras e o recorte do retrato de energia ficam dentro da imagem", () => {
    const outside = Object.entries(EXTRA_SCENE_FOCUS)
      .filter(([, focus]) => [focus.x, focus.y].some((value) => value < 0 || value > 1))
      .map(([name]) => name);
    const { x, y, size } = ENERGY_PORTRAIT_CROP;

    expect(outside).toEqual([]);
    expect(size).toBeGreaterThan(0);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(x + size).toBeLessThanOrEqual(1);
    expect(y + size).toBeLessThanOrEqual(1);
  });
});

describe("retratos do personagem", () => {
  const WHOLE = { x: 0, y: 0, size: 1 };

  it("as 4 faixas de nível têm retrato ligado e a tela de nível mostra a imagem inteira", () => {
    const tiers = [1, 2, 3, 4] as const;

    expect(tiers.map((tier) => hasTierPortrait(tier))).toEqual([true, true, true, true]);
    for (const tier of tiers) {
      expect(characterPortrait(tier)).toEqual({ source: EXTRA_ART[`tier_${tier}`], crop: WHOLE });
      expect(characterAvatar(tier)).toEqual({ source: EXTRA_ART[`tier_${tier}`], crop: WHOLE });
    }
  });

  it("o Perfil usa o retrato da faixa mesmo com a arte avatar", () => {
    const tier = { uri: "tier_2.webp" };
    const avatar = { uri: "avatar.webp" };

    expect(characterAvatar(2, { tier_2: tier, avatar, character_sheet: EXTRA_ART.character_sheet })).toEqual({
      source: tier,
      crop: WHOLE,
    });
  });

  it("sem o retrato da faixa, o Perfil usa a arte avatar inteira", () => {
    const avatar = { uri: "avatar.webp" };

    expect(characterAvatar(2, { tier_2: null, avatar, character_sheet: EXTRA_ART.character_sheet })).toEqual({
      source: avatar,
      crop: WHOLE,
    });
  });

  it("sem faixa nem avatar, o Perfil volta ao rosto calmo da folha", () => {
    expect(
      characterAvatar(2, { tier_2: null, avatar: null, character_sheet: EXTRA_ART.character_sheet }),
    ).toEqual({ source: EXTRA_ART.character_sheet, crop: AVATAR_FACE_CROP });
  });

  it("a tela de nível sem retrato da faixa não usa a arte avatar", () => {
    const avatar = { uri: "avatar.webp" };

    expect(
      characterPortrait(2, { tier_2: null, avatar, character_sheet: EXTRA_ART.character_sheet }),
    ).toEqual({
      source: EXTRA_ART.character_sheet,
      crop: CHARACTER_FACE_CROP,
    });
  });

  it("a arte avatar está ligada no registro", () => {
    expect(EXTRA_ART.avatar).not.toBeNull();
  });

  it("as boas-vindas têm a arte delas ligada", () => {
    expect(onboardingScene("welcome")).not.toBeNull();
    expect(onboardingScene("welcome")).toBe(ONBOARDING_SCENES.welcome);
  });
});

describe("medalhas de streak e cenas das fases", () => {
  it("cada contrato tem a medalha dele ligada no registro", () => {
    expect(STREAK_CONTRACTS.map((days) => streakMedal(days))).toEqual([
      EXTRA_ART.streak_7,
      EXTRA_ART.streak_14,
      EXTRA_ART.streak_30,
      EXTRA_ART.streak_50,
    ]);
    expect(STREAK_CONTRACTS.every((days) => streakMedal(days) !== null)).toBe(true);
  });

  it("sem a medalha, o contrato não tem arte", () => {
    expect(streakMedal(14, {})).toBeNull();
    expect(streakMedal(30, { streak_30: null })).toBeNull();
  });

  it("a cena de fase devolve a arte e o foco dela", () => {
    const fake = { uri: "phase_building.webp" };

    expect(phaseArt("phase_building", { phase_building: fake })).toEqual({
      source: fake,
      focus: PHASE_SCENE_FOCUS.phase_building,
    });
    expect(phaseArt("phase_foundation")).toEqual({
      source: EXTRA_ART.phase_foundation,
      focus: PHASE_SCENE_FOCUS.phase_foundation,
    });
    expect(phaseArt("cycle_end", {}).source).toBeNull();
  });

  it("o foco das cenas de fase fica dentro da imagem", () => {
    const outside = Object.entries(PHASE_SCENE_FOCUS)
      .filter(([, focus]) => [focus.x, focus.y].some((value) => value < 0 || value > 1))
      .map(([name]) => name);

    expect(outside).toEqual([]);
  });
});

describe("sombras dos vícios", () => {
  const strong = { uri: "vice_alcohol_strong.webp" };
  const weak = { uri: "vice_alcohol_weak.webp" };
  const fading = { uri: "vice_alcohol_fading.webp" };

  it("o registro tem os 3 estágios dos 7 vícios e a recaída, com 16 artes ligadas", () => {
    const vices = ["social_media", "porn", "smoking", "gaming", "junk_food", "alcohol", "procrastination"];
    const expected = [
      ...vices.flatMap((vice) => ["strong", "weak", "fading"].map((stage) => `vice_${vice}_${stage}`)),
      "vice_relapse",
    ];

    expect(Object.keys(VICE_ART)).toEqual(expected);
    expect(Object.values(VICE_ART).filter((source) => source !== null)).toHaveLength(16);
  });

  it("estágio com arte própria aparece inteiro", () => {
    expect(
      viceShadowArt("alcohol", "weak", { vice_alcohol_strong: strong, vice_alcohol_weak: weak }),
    ).toEqual({
      source: weak,
      opacity: 1,
    });
    expect(viceShadowArt("smoking", "weak")).toEqual({ source: VICE_ART.vice_smoking_weak, opacity: 1 });
  });

  it("sem a arte do estágio, usa a do estágio anterior com opacidade menor", () => {
    expect(
      viceShadowArt("alcohol", "weak", { vice_alcohol_strong: strong, vice_alcohol_weak: null }),
    ).toEqual({
      source: strong,
      opacity: SHADOW_FALLBACK_OPACITY.weak,
    });
    expect(
      viceShadowArt("alcohol", "fading", { vice_alcohol_strong: strong, vice_alcohol_weak: weak }),
    ).toEqual({
      source: weak,
      opacity: SHADOW_FALLBACK_OPACITY.fading,
    });
  });

  it("o fallback pula dois estágios: quase vencida sem enfraquecida usa a forte", () => {
    expect(viceShadowArt("alcohol", "fading", { vice_alcohol_strong: strong })).toEqual({
      source: strong,
      opacity: SHADOW_FALLBACK_OPACITY.fading,
    });
    expect(viceShadowArt("alcohol", "fading")).toEqual({
      source: VICE_ART.vice_alcohol_strong,
      opacity: SHADOW_FALLBACK_OPACITY.fading,
    });
  });

  it("quase vencida é mais apagada que enfraquecida", () => {
    expect(SHADOW_FALLBACK_OPACITY.fading).toBeLessThan(SHADOW_FALLBACK_OPACITY.weak);
    expect(SHADOW_FALLBACK_OPACITY.weak).toBeLessThan(1);
  });

  it("sem nenhuma arte do vício, a miniatura fica lisa", () => {
    expect(viceShadowArt("alcohol", "fading", {})).toEqual({ source: null, opacity: 1 });
    expect(
      viceShadowArt("alcohol", "strong", { vice_alcohol_weak: weak, vice_alcohol_fading: fading }),
    ).toEqual({
      source: null,
      opacity: 1,
    });
  });

  it("o resgate de quest de vício mostra a recaída quadrada", () => {
    const relapse = { uri: "vice_relapse.webp" };

    expect(rescueArt("no_alcohol", "alcohol", { vice_relapse: relapse })).toEqual({
      source: relapse,
      focus: VICE_ART_FOCUS,
      aspectRatio: SQUARE_ART_ASPECT_RATIO,
    });
    expect(rescueArt("no_alcohol", "alcohol").source).toBe(VICE_ART.vice_relapse);
  });

  it("o resgate de quest comum mostra a Brasa puxando o cadarço, sem a proporção quadrada", () => {
    expect(rescueArt("water", null)).toEqual(companionScene("companion_lace"));
    expect(rescueArt("water", null).source).toBe(COMPANION_ART.companion_lace);
    expect(rescueArt("water", null).aspectRatio).toBeUndefined();
  });

  it("o resgate de quest de vício sem a arte da recaída mostra o laço da Brasa", () => {
    expect(rescueArt("no_alcohol", "alcohol", { vice_relapse: null })).toEqual(
      companionScene("companion_lace"),
    );
  });

  it("sem o laço da Brasa, o resgate volta à cena de resgate de antes", () => {
    expect(rescueArt("water", null, VICE_ART, EXTRA_ART, {})).toEqual(rescueNoticeScene("water"));
    expect(rescueArt("no_alcohol", "alcohol", { vice_relapse: null }, EXTRA_ART, {})).toEqual(
      rescueNoticeScene("no_alcohol"),
    );
    expect(rescueArt("no_alcohol", "alcohol", VICE_ART, EXTRA_ART, {}).source).toBe(VICE_ART.vice_relapse);
  });
});

describe("artes do companheiro", () => {
  it("o registro tem os três estágios, o espírito e as três cenas, todos ligados", () => {
    expect(Object.keys(COMPANION_ART)).toEqual([
      "companion_kit",
      "companion_young",
      "companion_adult",
      "companion_spirit",
      "companion_lace",
      "companion_notebook",
      "companion_fistbump",
    ]);
    for (const source of Object.values(COMPANION_ART)) {
      expect(source).not.toBeNull();
    }
  });

  it("cada estágio mostra o retrato dele", () => {
    expect(COMPANION_STAGES.map((stage) => companionPortrait(stage))).toEqual([
      COMPANION_ART.companion_kit,
      COMPANION_ART.companion_young,
      COMPANION_ART.companion_adult,
    ]);
  });

  it("sem a arte do estágio não há retrato, e o Perfil fica sem o card", () => {
    expect(companionPortrait("kit", {})).toBeNull();
    expect(
      companionPortrait("young", { companion_young: null, companion_kit: COMPANION_ART.companion_kit }),
    ).toBeNull();
  });

  it("o espírito aparece só com a arte dele", () => {
    expect(companionSpirit()).toBe(COMPANION_ART.companion_spirit);
    expect(companionSpirit({})).toBeNull();
  });

  it("a cena do companheiro devolve a arte e o foco dela", () => {
    expect(companionScene("companion_notebook")).toEqual({
      source: COMPANION_ART.companion_notebook,
      focus: COMPANION_SCENE_FOCUS.companion_notebook,
    });
    expect(companionScene("companion_lace", {})).toEqual({
      source: null,
      focus: COMPANION_SCENE_FOCUS.companion_lace,
    });
  });

  it("todo ponto de foco do companheiro fica entre 0 e 1", () => {
    const outside = Object.entries(COMPANION_SCENE_FOCUS)
      .filter(([, focus]) => [focus.x, focus.y].some((value) => value < 0 || value > 1))
      .map(([name]) => name);

    expect(outside).toEqual([]);
  });
});

describe("artes da jornada", () => {
  it("o registro tem uma arte ligada para cada uma das três fases", () => {
    expect(Object.keys(JOURNEY_ART)).toEqual(["map_foundation", "map_building", "map_consolidation"]);
    for (const source of Object.values(JOURNEY_ART)) {
      expect(source).not.toBeNull();
    }
  });

  it("todo ponto de foco da jornada fica entre 0 e 1", () => {
    for (const focus of Object.values(JOURNEY_ART_FOCUS)) {
      expect(focus.x).toBeGreaterThanOrEqual(0);
      expect(focus.x).toBeLessThanOrEqual(1);
      expect(focus.y).toBeGreaterThanOrEqual(0);
      expect(focus.y).toBeLessThanOrEqual(1);
    }
  });

  it("a fundação é vertical e as outras duas horizontais", () => {
    expect(JOURNEY_ART_ASPECT_RATIO).toEqual({
      foundation: PORTRAIT_ART_ASPECT_RATIO,
      building: QUEST_SCENE_ASPECT_RATIO,
      consolidation: QUEST_SCENE_ASPECT_RATIO,
    });
    expect(PORTRAIT_ART_ASPECT_RATIO).toBeLessThan(1);
  });

  it("a região leva a arte, o foco e a proporção da sua fase", () => {
    expect(journeyRegionArt("foundation")).toEqual({
      source: JOURNEY_ART.map_foundation,
      focus: JOURNEY_ART_FOCUS.foundation,
      aspectRatio: PORTRAIT_ART_ASPECT_RATIO,
    });
  });

  it("sem a arte, a região fica sem imagem e mantém foco e proporção", () => {
    expect(journeyRegionArt("building", {})).toEqual({
      source: null,
      focus: JOURNEY_ART_FOCUS.building,
      aspectRatio: QUEST_SCENE_ASPECT_RATIO,
    });
  });
});
