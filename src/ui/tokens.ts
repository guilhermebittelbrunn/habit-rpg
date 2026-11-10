export const colors = {
  background: "#0C0A08",
  surface: "#1A1613",
  accent: "#FC6A00",
  text: "#EEE4D1",
  gold: "#D9A43F",
  success: "#629F3D",
  textMuted: "#A39A8C",
  border: "#2B241E",
  danger: "#D9534F",
} as const;

export const fonts = {
  title: "Unbounded_700Bold",
  body: "Inter_400Regular",
  bodyStrong: "Inter_600SemiBold",
  label: "JetBrainsMono_500Medium",
} as const;

export const typography = {
  title: { fontFamily: fonts.title, fontSize: 24, lineHeight: 30 },
  heading: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.bodyStrong, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.label, fontSize: 11, lineHeight: 14, letterSpacing: 1.2 },
} as const;

export type TypographyVariant = keyof typeof typography;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40 } as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const MIN_TOUCH_SIZE = 44;

export const PROGRESS_BAR_HEIGHT = 8;

export const TAB_ICON_SIZE = 24;

export const PRESSED_OPACITY = 0.7;

export const DISABLED_OPACITY = 0.5;

export const RADAR_MAX_SIZE = 360;

export const RADAR_RINGS = 4;

export const RADAR_FILL_OPACITY = 0.25;

/** Room left around the radar for the axis labels. */
export const RADAR_LABEL_SPACE = 72;

export const RADAR_LABEL_GAP = 8;

export const RADAR_DOT_RADIUS = 4;

export const RADAR_DASH_PATTERN = "6 4";

export const RADAR_LAYER_STROKE_WIDTH = 2;

/** Attribute radars round their outer ring up to a multiple of this. */
export const CHART_SCALE_STEP = 10;

export const CALENDAR_CELL_MAX_SIZE = 36;

export const CALENDAR_ROW_LABEL_WIDTH = 28;

export const CALENDAR_CELL_RADIUS = 4;

export const LEGEND_SWATCH_SIZE = 12;

export const RANK_BADGE_SIZE = 24;

export const SCALE_COLUMNS = 5;

export const QUEST_SCENE_ASPECT_RATIO = 2.5;

export const ONBOARDING_SCENE_ASPECT_RATIO = 9 / 16;

/** Veil behind text laid over an illustration: keeps cream text above 4.5:1 even over a white image. */
export const SCENE_SCRIM_OPACITY = 0.85;

export const SCREEN_SCRIM_OPACITY = 0.85;

export const SCENE_VIGNETTE_OPACITY = 0.35;

/** Height of the ramp from the visible image to the veil behind the title. */
export const SCENE_FADE_HEIGHT = 24;

export const PILLAR_ICON_SIZE = 20;
