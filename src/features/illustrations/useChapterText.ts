import { useTranslation } from "react-i18next";
import type { StoryCover } from "@/engine/types";

export interface ChapterText {
  title(cover: StoryCover): string;
  /** One sentence about where the program stands in that chapter. */
  line(cover: StoryCover): string;
}

export function useChapterText(): ChapterText {
  const { t } = useTranslation();
  return {
    title: (cover) => t(`chapters.chapter_${cover}.title`),
    line: (cover) => t(`chapters.chapter_${cover}.line`),
  };
}
