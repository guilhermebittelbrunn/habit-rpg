import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { LAST_STORY_CHAPTER } from "@/engine/constants";
import { STORY_CHAPTERS, type StoryCover } from "@/engine/types";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const COVERS: StoryCover[] = [...STORY_CHAPTERS, "epilogue"];

async function translator(lng: "pt-BR" | "en") {
  const instance = i18next.createInstance();
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng,
    interpolation: { escapeValue: false },
  });
  return instance.t;
}

describe("textos dos capítulos", () => {
  it("todo capítulo e o epílogo têm título e frase nos dois idiomas", () => {
    for (const dictionary of [ptBR, en]) {
      const chapters: Record<string, { title: string; line: string }> = dictionary.chapters;
      const missing = COVERS.filter((cover) => {
        const text = chapters[`chapter_${cover}`];
        return !text?.title || !text.line;
      });
      expect(missing).toEqual([]);
    }
  });

  it("em pt-BR, a abertura da semana 3 e o fim do ciclo nomeiam o capítulo", async () => {
    const t = await translator("pt-BR");

    expect(t("review.opening.chapterEyebrow", { chapter: 3, week: 3 })).toBe("Capítulo 3 · semana 3 fechou");
    expect(t("chapters.chapter_3.title")).toBe("Respiro");
    expect(
      t("milestones.cycleEnd.chapterEyebrow", {
        chapter: LAST_STORY_CHAPTER,
        title: t(`chapters.chapter_${LAST_STORY_CHAPTER}.title`),
      }),
    ).toBe("Capítulo 10 · Harmonia");
  });

  it("em en, os mesmos textos saem traduzidos", async () => {
    const t = await translator("en");

    expect(t("review.opening.chapterEyebrow", { chapter: 3, week: 3 })).toBe("Chapter 3 · week 3 closed");
    expect(t("chapters.chapter_3.title")).toBe("Breath");
    expect(t("chapters.chapter_epilogue.title")).toBe("Epilogue");
  });
});
