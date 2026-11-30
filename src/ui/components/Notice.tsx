import { type ReactNode, useState } from "react";
import { ActivityIndicator, type ImageSourcePropType, StyleSheet, View } from "react-native";
import type { SceneFocus } from "../sceneFrame";
import { colors, MIN_TOUCH_SIZE, NOTICE_SCENE_HEIGHT, radius, space } from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";
import { hiddenFromAccessibility, SceneImage } from "./Scene";

export interface NoticeAction {
  label: string;
  onPress(): void;
  /** link: text under the body; button: full-width bar at the foot of the card. */
  kind: "link" | "button";
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export interface NoticeScene {
  source: ImageSourcePropType | null;
  focus: SceneFocus;
  /** Width / height of the image file; quest scenes by default. */
  aspectRatio?: number;
}

export interface NoticeProps {
  tone: "accent" | "gold";
  title: string;
  eyebrow?: string;
  body?: string;
  /** Drawn at the left of the text, such as a scene thumbnail. */
  leading?: ReactNode;
  /** Scene across the top of the card; nothing when the art is missing or fails to load. */
  scene?: NoticeScene;
  action?: NoticeAction;
}

const TONE_COLOR = { accent: colors.accent, gold: colors.gold } as const;

function NoticeSceneBand({ scene }: { scene: NoticeScene }) {
  const [failed, setFailed] = useState(false);
  if (scene.source === null || failed) return null;
  return (
    <View style={styles.band} {...hiddenFromAccessibility}>
      <SceneImage
        source={scene.source}
        focus={scene.focus}
        aspectRatio={scene.aspectRatio}
        onFailed={() => setFailed(true)}
      />
    </View>
  );
}

/** A block that tells something about the day, with an optional scene on top and an optional action. */
export function Notice({ tone, title, eyebrow, body, leading, scene, action }: NoticeProps) {
  const toneColor = TONE_COLOR[tone];
  const inactive = action ? Boolean(action.disabled || action.loading) : false;
  const dimmed = action ? Boolean(action.disabled && !action.loading) : false;

  return (
    <View style={styles.card}>
      {scene ? <NoticeSceneBand scene={scene} /> : null}
      <View style={styles.top}>
        {leading}
        <View style={styles.text}>
          {eyebrow ? (
            <AppText variant="label" style={[styles.upper, { color: toneColor }]}>
              {eyebrow}
            </AppText>
          ) : null}
          <AppText variant="bodyStrong">{title}</AppText>
          {body ? (
            <AppText variant="small" tone="muted">
              {body}
            </AppText>
          ) : null}
          {action?.kind === "link" ? (
            <PressableScale
              onPress={inactive ? undefined : action.onPress}
              disabled={dimmed}
              accessibilityRole="button"
              accessibilityLabel={action.accessibilityLabel ?? action.label}
              aria-busy={action.loading}
              aria-disabled={inactive}
              style={styles.link}
            >
              {action.loading ? (
                <ActivityIndicator color={colors.accent} />
              ) : (
                <AppText variant="smallStrong" tone="accent">
                  {action.label}
                </AppText>
              )}
            </PressableScale>
          ) : null}
        </View>
      </View>
      {action?.kind === "button" ? (
        <PressableScale
          onPress={inactive ? undefined : action.onPress}
          disabled={dimmed}
          scaleTo={1}
          accessibilityRole="button"
          accessibilityLabel={action.accessibilityLabel ?? action.label}
          aria-busy={action.loading}
          aria-disabled={inactive}
          style={styles.button}
          pressedStyle={styles.buttonPressed}
        >
          {action.loading ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <AppText variant="bodyStrong" style={styles.buttonLabel}>
              {action.label}
            </AppText>
          )}
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  band: {
    height: NOTICE_SCENE_HEIGHT,
    overflow: "hidden",
    isolation: "isolate",
    backgroundColor: colors.raised,
  },
  top: { flexDirection: "row", gap: space[3], padding: space[4] },
  text: { flex: 1, minWidth: 0, gap: space[1] },
  upper: { textTransform: "uppercase" },
  link: { alignSelf: "flex-start", minHeight: MIN_TOUCH_SIZE, justifyContent: "center" },
  button: {
    minHeight: MIN_TOUCH_SIZE + space[1],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space[4],
    backgroundColor: colors.accent,
  },
  buttonPressed: { backgroundColor: colors.accentDeep },
  buttonLabel: { color: colors.background },
});
