import type { StoryCover } from "@/engine/types";
import type { SceneFocus } from "@/ui/sceneFrame";
import chapter1Art from "../../../assets/illustrations/chapters/chapter_1.webp";
import chapter2Art from "../../../assets/illustrations/chapters/chapter_2.webp";
import chapter3Art from "../../../assets/illustrations/chapters/chapter_3.webp";
import chapter4Art from "../../../assets/illustrations/chapters/chapter_4.webp";
import chapter5Art from "../../../assets/illustrations/chapters/chapter_5.webp";
import chapter6Art from "../../../assets/illustrations/chapters/chapter_6.webp";
import chapter7Art from "../../../assets/illustrations/chapters/chapter_7.webp";
import chapter8Art from "../../../assets/illustrations/chapters/chapter_8.webp";
import chapter9Art from "../../../assets/illustrations/chapters/chapter_9.webp";
import chapter10Art from "../../../assets/illustrations/chapters/chapter_10.webp";
import epilogueArt from "../../../assets/illustrations/chapters/chapter_epilogue.webp";
import { pickScene, type SceneArt, type SceneSource } from "./scenes";

export type ChapterArt = `chapter_${StoryCover}`;

export type ChapterArtSources = Partial<Record<ChapterArt, SceneSource>>;

export const MAX_CHAPTER_ART_BYTES = 100_000;

// Metro only bundles images imported statically, so every cover needs its own import.
export const CHAPTER_ART: Record<ChapterArt, SceneSource> = {
  chapter_1: chapter1Art,
  chapter_2: chapter2Art,
  chapter_3: chapter3Art,
  chapter_4: chapter4Art,
  chapter_5: chapter5Art,
  chapter_6: chapter6Art,
  chapter_7: chapter7Art,
  chapter_8: chapter8Art,
  chapter_9: chapter9Art,
  chapter_10: chapter10Art,
  chapter_epilogue: epilogueArt,
};

const WIDE_COVER = 580 / 340;

/** Width / height of each cover file: 1 to 8 are landscape; 9, 10 and the epilogue are portrait. */
export const CHAPTER_ART_ASPECT_RATIO: Record<ChapterArt, number> = {
  chapter_1: WIDE_COVER,
  chapter_2: WIDE_COVER,
  chapter_3: WIDE_COVER,
  chapter_4: WIDE_COVER,
  chapter_5: 455 / 300,
  chapter_6: 580 / 300,
  chapter_7: 580 / 300,
  chapter_8: 580 / 300,
  chapter_9: 470 / 580,
  chapter_10: 470 / 580,
  chapter_epilogue: 470 / 600,
};

/** Where each cover keeps the hero and the fox in view when it is cropped. */
export const CHAPTER_ART_FOCUS: Record<ChapterArt, SceneFocus> = {
  chapter_1: { x: 0.5, y: 0.5 },
  chapter_2: { x: 0.5, y: 0.7 },
  chapter_3: { x: 0.5, y: 0.5 },
  chapter_4: { x: 0.5, y: 0.5 },
  chapter_5: { x: 0.5, y: 0.5 },
  chapter_6: { x: 0.5, y: 0.6 },
  chapter_7: { x: 0.5, y: 0.5 },
  chapter_8: { x: 0.5, y: 0.5 },
  // On a short screen the face (top quarter) and the fox (below the middle) do not fit together; the face stays.
  chapter_9: { x: 0.5, y: 0.1 },
  chapter_10: { x: 0.5, y: 0.4 },
  chapter_epilogue: { x: 0.5, y: 0.6 },
};

export interface CoverArt extends SceneArt {
  aspectRatio: number;
}

/** The chapter's cover; without it, no image, but the same focus and aspect ratio. */
export function chapterCover(cover: StoryCover, art: ChapterArtSources = CHAPTER_ART): CoverArt {
  const key: ChapterArt = `chapter_${cover}`;
  return {
    source: pickScene(art, key),
    focus: CHAPTER_ART_FOCUS[key],
    aspectRatio: CHAPTER_ART_ASPECT_RATIO[key],
  };
}

/** The chapter's cover, or null when its art is missing so the screen keeps its previous look. */
export function chapterCoverOrNull(cover: StoryCover, art: ChapterArtSources = CHAPTER_ART): CoverArt | null {
  const found = chapterCover(cover, art);
  return found.source !== null ? found : null;
}
