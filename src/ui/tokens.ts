export const colors = {
  background: "#0C0A08",
  /** One step below the background: wells, tracks, the inside of a list. */
  sunken: "#080706",
  surface: "#1A1613",
  /** One step above a card: a pressed row, a control sitting on a card, a sheet. */
  raised: "#241E19",
  accent: "#FC6A00",
  /** The ember's dark end: the bottom of the app mark and of the primary button's shade. */
  accentDeep: "#B34A00",
  text: "#EEE4D1",
  gold: "#D9A43F",
  success: "#629F3D",
  textMuted: "#A39A8C",
  /** Decorative only (dividers' labels, disabled text over the background): under 4.5:1, never for reading. */
  textFaint: "#6E665B",
  border: "#2B241E",
  /** Border that has to be seen: an unselected option, an input. */
  borderStrong: "#3D342C",
  /** Above 4.5:1 on every surface, the sheet included. */
  danger: "#E5615B",
} as const;

export const fonts = {
  title: "Unbounded_700Bold",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodyStrong: "Inter_600SemiBold",
  bodyBold: "Inter_700Bold",
  /** Numbers only: counters, XP, times. Never a whole sentence. */
  mono: "JetBrainsMono_500Medium",
  /** Kept for code that still names it; same face as `mono`. */
  label: "JetBrainsMono_500Medium",
} as const;

const TABULAR = ["tabular-nums"] as "tabular-nums"[];

/**
 * Unbounded is the display voice and appears once per screen at most (the day, the level, a chapter title).
 * Everything that is read is Inter; JetBrains Mono is reserved for numbers that sit side by side.
 */
export const typography = {
  display: { fontFamily: fonts.title, fontSize: 44, lineHeight: 48, letterSpacing: -0.5 },
  title: { fontFamily: fonts.title, fontSize: 26, lineHeight: 32, letterSpacing: -0.2 },
  heading: { fontFamily: fonts.bodyBold, fontSize: 19, lineHeight: 25, letterSpacing: -0.2 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  bodyStrong: { fontFamily: fonts.bodyStrong, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  smallStrong: { fontFamily: fonts.bodyStrong, fontSize: 13, lineHeight: 18 },
  /** Short uppercase label above a block. The component sets the case; the font is Inter, not mono. */
  label: {
    fontFamily: fonts.bodyStrong,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    fontVariant: TABULAR,
  },
  numeric: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18, fontVariant: TABULAR },
  numericLarge: { fontFamily: fonts.title, fontSize: 22, lineHeight: 26, fontVariant: TABULAR },
} as const;

export type TypographyVariant = keyof typeof typography;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 10: 40, 12: 48 } as const;

export const radius = { xs: 6, sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;

/** Side margin of every screen. */
export const SCREEN_GUTTER = 20;

/** Strong ease-out for anything entering or answering a touch. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
/** For something already on screen moving to a new place. */
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
/** iOS sheet curve. */
export const EASE_SHEET = [0.32, 0.72, 0, 1] as const;

/** Press feedback: the scale a pressable sinks to and how fast it gets there and back. */
export const PRESS_SCALE = 0.97;
export const PRESS_IN_MS = 110;
export const PRESS_OUT_MS = 180;

/** A small state change: a toggle, a selected option, a bar moving to its new value. */
export const STATE_CHANGE_MS = 200;

/** Entrance of a block the first time a screen opens, and its exit. Exits are faster than entrances. */
export const ENTER_MS = 280;
export const EXIT_MS = 180;
export const ENTER_RISE = 10;

/** Delays of a staggered entrance, non-uniform so a group reads as one motion; later items share the last step. */
export const STAGGER_DELAYS_MS = [0, 45, 80, 110, 135, 155, 170] as const;

/** Sheet spring, in Apple's terms: perceived duration and damping ratio. */
export const SHEET_SPRING = { duration: 340, dampingRatio: 0.86 } as const;

/** Distance or flick speed (pt/ms) that dismisses a sheet dragged down. */
export const SHEET_DISMISS_DISTANCE = 120;
export const SHEET_DISMISS_VELOCITY = 0.5;

export const MIN_TOUCH_SIZE = 44;

export const PROGRESS_BAR_HEIGHT = 6;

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

export const SCALE_COLUMNS = 5;

/** Width / height of a quest scene file; cards and the quest screen crop it around a focus point. */
export const QUEST_SCENE_ASPECT_RATIO = 3 / 2;
/** Width / height of the square art: vice shadows. */
export const SQUARE_ART_ASPECT_RATIO = 1;
/** Width / height of a portrait art file, like the foundation map. */
export const PORTRAIT_ART_ASPECT_RATIO = 2 / 3;

export const ONBOARDING_SCENE_ASPECT_RATIO = 9 / 16;

export const SCREEN_SCRIM_OPACITY = 0.85;

export const SCENE_VIGNETTE_OPACITY = 0.35;

export const QUEST_CARD_MIN_HEIGHT = 156;

export const QUEST_CHECK_SIZE = 48;

export const QUEST_CHECK_ICON_SIZE = 22;

export const QUEST_CHECK_FILL_OPACITY = 0.12;

export const QUEST_CHECK_BORDER_OPACITY = 0.35;

export const SCENE_BADGE_OPACITY = 0.7;

export const SCENE_BADGE_ICON_SIZE = 12;

/** Veil stops over a quest scene, [offset, opacity], from the left edge and from the bottom edge.
 *  Strong enough to keep cream text above 4.5:1 over the brightest scenes. */
export const QUEST_CARD_SIDE_VEIL = [
  [0, 0.85],
  [0.55, 0.6],
  [0.85, 0],
] as const;

export const QUEST_CARD_BASE_VEIL = [
  [0, 0.92],
  [0.7, 0],
] as const;

/** A done or skipped quest fades its scene: grey blend on top, then a dark layer. */
export const DONE_SCENE_DESATURATION = 0.7;

export const DONE_SCENE_DIM_OPACITY = 0.4;

export const PILLAR_ICON_SIZE = 20;

export const PILL_HEIGHT = 28;

export const PILL_ICON_SIZE = 13;

/** Pop of the check: scale keyframes and total time; the peak lands at 60% of it. */
export const CHECK_POP_SCALES = [0.85, 1.12, 1] as const;

export const CHECK_POP_DURATION_MS = 300;

export const CHECK_POP_PEAK_AT = 0.6;

/** "+XP" rising over a completed quest: travel in pt (from below to above) and total time. */
export const XP_RISE_FROM = 8;

export const XP_RISE_TO = -22;

export const XP_RISE_DURATION_MS = 700;

export const XP_RISE_VISIBLE_AT = 0.25;

export const SHEET_SCRIM_OPACITY = 0.72;

export const SHEET_HANDLE_WIDTH = 36;

export const SHEET_HANDLE_HEIGHT = 5;

/** Keeps the sheet's top clear of the status bar on small iPhones. */
export const SHEET_MAX_HEIGHT_RATIO = 0.9;

/** Corner of the centered confirmation dialog, as drawn in the prototype. */
export const DIALOG_RADIUS = 20;

export const OPTION_ROW_MIN_HEIGHT = 52;

export const OPTION_SELECTED_FILL_OPACITY = 0.12;

export const ENERGY_ICON_SIZE = 22;

/** Character portrait on each option of the energy check-in. */
export const ENERGY_PORTRAIT_SIZE = 56;

export const CHAIN_THUMB_SIZE = 40;

export const CHAIN_CONNECTOR_WIDTH = 2;

export const CHAIN_CONNECTOR_HEIGHT = 10;

export const NOTICE_THUMB_SIZE = 56;

/** Side of a vice shadow's art on the quest screen. */
export const SHADOW_ART_SIZE = 112;

/** Opacity of a shadow drawn with the art of an earlier stage, dimmer the further it stands; provisional. */
export const SHADOW_FALLBACK_OPACITY = { weak: 0.7, fading: 0.45 } as const;

/** Scene at the top of the quest screen; the content rises over its bottom edge. */
export const QUEST_HERO_HEIGHT = 300;

export const QUEST_HERO_OVERLAP = 40;

/** Veil stops over the hero scene, [offset, opacity]: from the bottom edge, then from the top edge. */
export const QUEST_HERO_BASE_VEIL = [
  [0, 1],
  [0.4, 0.35],
  [0.7, 0],
] as const;

export const QUEST_HERO_TOP_VEIL = [
  [0, 0.55],
  [0.28, 0],
] as const;

/** Round buttons drawn over a scene. */
export const BACKDROP_BUTTON_FILL_OPACITY = 0.6;

export const BACKDROP_BUTTON_BORDER_OPACITY = 0.2;

export const RECENT_DAY_CELL_SIZE = 28;

export const CALENDAR_MONTH_CELL_MAX_SIZE = 44;

/** A day without the quest: faint fill, faint number. */
export const CALENDAR_OFF_FILL_OPACITY = 0.5;

export const CALENDAR_OFF_TEXT_OPACITY = 0.4;

/** Veil over a celebration scene, [offset from the bottom edge, opacity]: solid under the text, light at the top. */
export const CELEBRATION_SCENE_VEIL = [
  [0, 1],
  [0.38, 1],
  [0.62, 0.55],
  [1, 0.15],
] as const;

export const GRADUATION_SCENE_VEIL = [
  [0, 1],
  [0.45, 1],
  [0.75, 0.35],
  [1, 0.1],
] as const;

/** Free space kept above a celebration's text for the face, the badge or the medal; below it the screen scrolls. */
export const CELEBRATION_HERO_MIN_HEIGHT = 160;
/** Height a chapter cover gets on a screen that scrolls (cycle end, next-cycle contract). */
export const CHAPTER_COVER_HEIGHT = 240;

/** Level-up glow: accent at the center fading to gold, then to nothing. */
export const CELEBRATION_GLOW_SIZE = 560;

export const CELEBRATION_GLOW_ACCENT_OPACITY = 0.4;

export const CELEBRATION_GLOW_GOLD_OPACITY = 0.12;

export const CELEBRATION_GLOW_GOLD_AT = 0.35;

export const CELEBRATION_GLOW_END_AT = 0.65;

/** Gold rays behind the face: thin sectors that fade out from the center and turn slowly. */
export const CELEBRATION_RAYS_SIZE = 620;

export const CELEBRATION_RAYS = 24;

export const CELEBRATION_RAY_DEGREES = 6;

export const CELEBRATION_RAY_OPACITY = 0.1;

export const CELEBRATION_RAYS_FADE_AT = 0.6;

export const CELEBRATION_RAYS_TURN_MS = 30_000;

export const CELEBRATION_FACE_SIZE = 220;

export const CELEBRATION_FACE_RING = 3;

export const CELEBRATION_FACE_HALO = 8;

export const CELEBRATION_FACE_HALO_OPACITY = 0.15;

export const LEVEL_BADGE_SIZE = 72;

export const LEVEL_BADGE_BORDER = 4;

/** The badge sits on the bottom edge of the face, centered on it. */
export const LEVEL_BADGE_OVERLAP = 0.5;

export const LEVEL_RING_SIZE = 44;

export const LEVEL_RING_BORDER = 2;

export const MEDAL_SIZE = 96;

export const MEDAL_RADIUS = 28;

export const MEDAL_ICON_SIZE = 52;

export const MEDAL_HALO = 10;

export const MEDAL_HALO_OPACITY = 0.18;

/** Largest side of a streak medal art on the milestone screen; it shrinks to fit the free space. */
export const STREAK_MEDAL_SIZE = 200;

/** Side of the kept-contract medal on the profile. */
export const PROFILE_MEDAL_SIZE = 56;

/** Largest side of the companion's spirit beside a celebration's hero; it shrinks with the hero. */
export const CELEBRATION_COMPANION_SIZE = 88;

/** The spirit is at most this fraction of the hero it sits beside. */
export const CELEBRATION_COMPANION_HERO_RATIO = 0.4;

export const FACE_POP_DURATION_MS = 700;

export const BADGE_POP_DURATION_MS = 600;

export const BADGE_POP_DELAY_MS = 350;

export const MEDAL_POP_DURATION_MS = 700;

/** Time a celebration ignores its button after it appears, longer than a quick double tap. */
export const CELEBRATION_PRESS_GUARD_MS = 400;

/** Time a screen ignores a repeated tap, longer than a quick double tap. */
export const REPEAT_PRESS_GUARD_MS = 400;

/** Scene band behind the top of the weekly review. */
export const REVIEW_BAND_HEIGHT = 240;

/** Minimum height of the scene strip across the top of a card. */
export const SCENE_STRIP_HEIGHT = 72;

/** Height of each region's art on the journey screen. */
export const JOURNEY_REGION_ART_HEIGHT = 184;

/** Side of the character portrait that marks where you are on the journey. */
export const JOURNEY_MARKER_SIZE = 44;

/** Dark layer over a scene banner in the dim tone, for what is still ahead. */
export const SCENE_BANNER_DIM_OPACITY = 0.6;

/** Scene thumbnail at the head of the review decision sheet. */
export const DECISION_THUMB_SIZE = 64;

/** Square tile with an icon at the top of an intro screen. */
export const ICON_TILE_SIZE = 72;

export const ICON_TILE_RADIUS = 20;

export const ICON_TILE_ICON_SIZE = 34;

export const ICON_TILE_FILL_OPACITY = 0.14;

/** Height of the consistency chart in the Insight. */
export const CONSISTENCY_CHART_HEIGHT = 96;

export const CONSISTENCY_BAR_RADIUS = 4;

/** Height of a closed day with nothing done, and the least a day with a share shows. */
export const CONSISTENCY_BAR_MIN_HEIGHT = 4;

/** Fixed width of the bar in a meter row. */
export const METER_BAR_WIDTH = 96;

export const METER_BAR_HEIGHT = 6;

/** Column of the number at the end of a meter row. */
export const METER_VALUE_WIDTH = 40;

export const METER_ROW_MIN_HEIGHT = 32;

export const PROFILE_AVATAR_RING = 2;

/** The class portrait in the profile's class badge. */
export const CLASS_BADGE_SIZE = 24;

/** How long the sign button must be held. */
export const SIGN_HOLD_MS = 1000;

/** Hold button before it fills: a dim accent track under the light label. */
export const HOLD_BUTTON_TRACK_OPACITY = 0.25;

/** Fill over the track; the light label sits on it mid-hold and needs 4.5:1, which full accent does not give. */
export const HOLD_BUTTON_FILL_OPACITY = 0.5;

/** Opening-screen mark: the app icon drawn in the app. */
export const APP_MARK_SIZE = 120;

export const APP_MARK_RADIUS = 28;

export const APP_MARK_ICON_SIZE = 64;

/** Background color laid over the accent toward the bottom of the mark; the app icon uses the same shade. */
export const APP_MARK_SHADE_OPACITY = 0.3;

/** Radio, checkbox or rank mark at the end of an option row. */
export const CHOICE_MARK_SIZE = 24;

export const CHOICE_MARK_ICON_SIZE = 14;

export const CHOICE_MARK_BORDER = 1.5;

/** Scale the mark's fill grows from when an option is picked; never from zero. */
export const CHOICE_MARK_FROM_SCALE = 0.7;

/** Thin progress bar pinned above the questionnaire. */
export const QUESTION_PROGRESS_HEIGHT = 4;

/** The class portrait that heads the questionnaire result. */
export const RESULT_PORTRAIT_SIZE = 88;

/** Celebration pop: the hero starts just under full size, springs a little past it and settles. Never from 0. */
export const CELEBRATION_POP_FROM_SCALE = 0.9;

/** Damping of the celebration pop's spring; below 1 it overshoots, and only celebrations may. */
export const CELEBRATION_POP_DAMPING = 0.5;

/** A medal swings into place from this angle. */
export const MEDAL_SWING_DEGREES = -8;

/** Region art across the top of the Insight, edge to edge; the region name and its progress sit on its bottom. */
export const INSIGHT_HERO_HEIGHT = 300;

/** Character portrait across the top of the profile, edge to edge; the level sits on its bottom. */
export const PROFILE_HERO_HEIGHT = 340;

/** A whole-width surface sinks less than a button when pressed, or its edges jump. */
export const LARGE_PRESS_SCALE = 0.985;

/** Region art of the journey screen: the current region at full height, the others shorter, receding. */
export const JOURNEY_OTHER_ART_HEIGHT = 112;

/** Dotted trail joining the regions of the journey screen. */
export const JOURNEY_TRAIL_HEIGHT = 28;

export const JOURNEY_TRAIL_WIDTH = 2;

export const JOURNEY_TRAIL_DASH = "2 6";

/** Tick on the commitment bar marking the target share. */
export const TARGET_TICK_WIDTH = 2;

export const TARGET_TICK_HEIGHT = 14;

/** Dot under today's column of the consistency chart. */
export const CONSISTENCY_TODAY_DOT_SIZE = 6;

/** Fixed columns of the attribute table on the Insight. */
export const ATTRIBUTE_VALUE_WIDTH = 44;

export const ATTRIBUTE_GAIN_WIDTH = 40;

export const ATTRIBUTE_PROJECTION_WIDTH = 48;

/** The companion's portrait on its line of the profile. */
export const PROFILE_COMPANION_LINE_SIZE = 48;

/** A row of a grouped list, such as the settings. */
export const LIST_ROW_MIN_HEIGHT = 52;

/** The confirmation dialog grows from this scale while it fades in. */
export const DIALOG_ENTER_SCALE = 0.96;

/** A quest card or chain row sinks less than a button: a big surface moving 3% reads as a lurch. */
export const QUEST_CARD_PRESS_SCALE = 0.985;

/** The check and the amount buttons are small, so they sink further to be felt under the thumb. */
export const CHECK_PRESS_SCALE = 0.92;

/** The day's opening on the Today screen: the phase art behind the day number, the day bar and the status line. */
export const DAY_OPENING_MIN_HEIGHT = 312;

/** Veil stops over the day's opening, [offset, opacity]: solid under the text at the bottom, light at the top. */
export const DAY_OPENING_BASE_VEIL = [
  [0, 1],
  [0.42, 0.9],
  [0.7, 0.35],
  [1, 0.15],
] as const;

/** From the left edge, under the day number and the phase label. */
export const DAY_OPENING_SIDE_VEIL = [
  [0, 0.45],
  [0.6, 0],
] as const;

/** Scene band at the top of a notice. */
export const NOTICE_SCENE_HEIGHT = 112;

/** On a short screen the opening gives up art height first, so the first quest stays near the fold. */
export const DAY_OPENING_MAX_SCREEN_SHARE = 0.4;

/** Below this window width the day number drops to a compact size, so "Day 66" fits beside "/ 66" and the arrows. */
export const DAY_NUMBER_COMPACT_BELOW_WIDTH = 380;

export const DAY_NUMBER_COMPACT_TYPE = { fontSize: 36, lineHeight: 40 } as const;

/** Floor for shrinking the day number to fit when the system text size is larger. */
export const DAY_NUMBER_MIN_FONT_SCALE = 0.8;
