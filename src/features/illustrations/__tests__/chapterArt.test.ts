import { describe, expect, it } from "vitest";
import { LAST_STORY_CHAPTER } from "@/engine/constants";
import { STORY_CHAPTERS, type StoryCover } from "@/engine/types";
import { cycleEndChapterCover, cycleEndScene } from "../../milestones/phaseScene";
import { reviewChapter, reviewIntroScene } from "../../review/reviewScene";
import {
  CHAPTER_ART,
  CHAPTER_ART_ASPECT_RATIO,
  CHAPTER_ART_FOCUS,
  type ChapterArtSources,
  chapterCover,
  chapterCoverOrNull,
} from "../chapterArt";

const COVERS: StoryCover[] = [...STORY_CHAPTERS, "epilogue"];
const LANDSCAPE_COVERS: StoryCover[] = [1, 2, 3, 4, 5, 6, 7, 8];
const PORTRAIT_COVERS: StoryCover[] = [9, 10, "epilogue"];

const NO_CHAPTER_ART: ChapterArtSources = Object.fromEntries(
  Object.keys(CHAPTER_ART).map((name) => [name, null]),
);

describe("capas dos capítulos", () => {
  it("as 10 capas e o epílogo estão ligados no registro", () => {
    expect(Object.keys(CHAPTER_ART)).toHaveLength(11);
    expect(COVERS.filter((cover) => chapterCover(cover).source === null)).toEqual([]);
  });

  it("todo ponto de foco fica entre 0 e 1", () => {
    const outside = Object.entries(CHAPTER_ART_FOCUS)
      .filter(([, focus]) => [focus.x, focus.y].some((value) => value < 0 || value > 1))
      .map(([name]) => name);

    expect(outside).toEqual([]);
  });

  it("as capas 1 a 8 são paisagem; a 9, a 10 e o epílogo, retrato", () => {
    expect(LANDSCAPE_COVERS.filter((cover) => !(chapterCover(cover).aspectRatio > 1))).toEqual([]);
    expect(PORTRAIT_COVERS.filter((cover) => !(chapterCover(cover).aspectRatio < 1))).toEqual([]);
    expect(Object.keys(CHAPTER_ART_ASPECT_RATIO).sort()).toEqual(Object.keys(CHAPTER_ART).sort());
  });

  it("a revisão da semana 3 mostra a capa do capítulo 3", () => {
    expect(reviewChapter(3)).toEqual({ chapter: 3, cover: chapterCover(3) });
  });

  it("o fim do ciclo mostra a capa do último capítulo", () => {
    expect(cycleEndChapterCover()).toEqual(chapterCover(LAST_STORY_CHAPTER));
  });
});

describe("sem as capas, cada tela fica como antes", () => {
  it("a capa ausente vem sem imagem, mas com foco e proporção", () => {
    expect(chapterCover(4, {})).toEqual({
      source: null,
      focus: CHAPTER_ART_FOCUS.chapter_4,
      aspectRatio: CHAPTER_ART_ASPECT_RATIO.chapter_4,
    });
    expect(chapterCoverOrNull("epilogue", NO_CHAPTER_ART)).toBeNull();
  });

  it("a abertura da revisão fica sem capa e volta à cena de antes", () => {
    const { chapter, cover } = reviewChapter(3, NO_CHAPTER_ART);

    expect(chapter).toBe(3);
    expect(cover).toBeNull();
    expect(reviewIntroScene().source).not.toBeNull();
  });

  it("o fim do ciclo fica sem capa e mantém a cena própria", () => {
    expect(cycleEndChapterCover(NO_CHAPTER_ART)).toBeNull();
    expect(cycleEndChapterCover({})).toBeNull();
    expect(cycleEndScene().source).not.toBeNull();
  });
});
