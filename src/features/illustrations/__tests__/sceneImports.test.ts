import { describe, expect, it } from "vitest";
import { CHAPTER_ART } from "../chapterArt";
import { COMPANION_ART } from "../companionArt";
import { JOURNEY_ART } from "../journeyArt";
import { EXTRA_ART, ONBOARDING_SCENES, QUEST_SCENES, type SceneSource } from "../scenes";
import { VICE_ART } from "../viceArt";

const REGISTRIES: { label: string; registry: Record<string, SceneSource> }[] = [
  { label: "quests", registry: QUEST_SCENES },
  { label: "onboarding", registry: ONBOARDING_SCENES },
  { label: "extras", registry: EXTRA_ART },
  { label: "vices", registry: VICE_ART },
  { label: "journey", registry: JOURNEY_ART },
  { label: "companion", registry: COMPANION_ART },
  { label: "chapters", registry: CHAPTER_ART },
];

describe("imports do registro de ilustrações", () => {
  // Under Vitest an image import resolves to its path, so a swapped import shows up as a different file name.
  it("cada entrada ligada aponta para o arquivo de mesmo nome", () => {
    const swapped = REGISTRIES.flatMap(({ label, registry }) =>
      Object.entries(registry)
        .filter(([, source]) => source != null)
        .filter(([key, source]) => !String(source).endsWith(`/illustrations/${label}/${key}.webp`))
        .map(([key, source]) => `${label}/${key} → ${String(source)}`),
    );

    expect(swapped, "entrada ligada a um arquivo de outro nome").toEqual([]);
  });
});
