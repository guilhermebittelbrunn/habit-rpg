import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { QUEST_CATALOG } from "@/engine/catalog/quests";
import {
  MAX_ONBOARDING_SCENE_BYTES,
  MAX_QUEST_SCENE_BYTES,
  ONBOARDING_SCENE_NAMES,
  ONBOARDING_SCENES,
  onboardingScene,
  pickScene,
  QUEST_SCENES,
  questScene,
  type SceneSource,
} from "../scenes";

const QUESTS_DIR = fileURLToPath(new URL("../../../../assets/illustrations/quests", import.meta.url));
const ONBOARDING_DIR = fileURLToPath(new URL("../../../../assets/illustrations/onboarding", import.meta.url));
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
