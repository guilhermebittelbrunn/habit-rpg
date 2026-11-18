import { LAST_STORY_CHAPTER } from "../constants";
import { STORY_CHAPTERS, type StoryChapter } from "../types";

const FIRST_STORY_CHAPTER: StoryChapter = STORY_CHAPTERS[0];

/** The chapter of a program week; out-of-range weeks fall on the nearest chapter. */
export function storyChapter(weekNumber: number): StoryChapter {
  const week = Math.floor(weekNumber);
  return (
    STORY_CHAPTERS.find((chapter) => chapter === week) ??
    (week > FIRST_STORY_CHAPTER ? LAST_STORY_CHAPTER : FIRST_STORY_CHAPTER)
  );
}
