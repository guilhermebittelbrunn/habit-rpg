import { type ReactNode, useState } from "react";
import { type ImageSourcePropType, type LayoutChangeEvent, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withOpacity } from "../color";
import { TrophyIcon } from "../icons/TodayIcons";
import {
  CELEBRATION_FACE_HALO,
  CELEBRATION_FACE_HALO_OPACITY,
  CELEBRATION_FACE_RING,
  CELEBRATION_HERO_MIN_HEIGHT,
  colors,
  MEDAL_HALO,
  MEDAL_HALO_OPACITY,
  MEDAL_ICON_SIZE,
  MEDAL_RADIUS,
  MEDAL_SIZE,
  space,
} from "../tokens";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { CroppedImage, type ImageCrop } from "./CroppedImage";
import { hiddenFromAccessibility } from "./Scene";

export interface HeroSpace {
  width: number;
  height: number;
}

export interface CelebrationAction {
  label: string;
  onPress(): void;
  variant?: "primary" | "gold";
  disabled?: boolean;
  loading?: boolean;
}

export interface CelebrationScreenProps {
  /** Fills the whole screen, behind the status bar. */
  backdrop: ReactNode;
  /** Controls at the top right, below the top safe area, read before the text; they scroll with the content. */
  overlay?: ReactNode;
  /** Drawn centered in the free space above the text; gets the size of that space. */
  hero?: (space: HeroSpace) => ReactNode;
  /** Free space kept for the hero before the screen scrolls; the celebration minimum by default. */
  heroMinHeight?: number;
  align: "start" | "center";
  eyebrow: string;
  eyebrowTone: "accent" | "gold";
  title: string;
  body?: string;
  /** Tiles, level bar and anything else between the text and the button. */
  children?: ReactNode;
  action: CelebrationAction;
  /** Drawn under the button: a text action or a short note. */
  afterAction?: ReactNode;
}

/**
 * Full-screen celebration: art behind, a hero in the free space at the top, the text and a single button at the
 * bottom. The hero shrinks to fit; past its minimum height the screen scrolls.
 */
export function CelebrationScreen({
  backdrop,
  overlay,
  hero,
  heroMinHeight,
  align,
  eyebrow,
  eyebrowTone,
  title,
  body,
  children,
  action,
  afterAction,
}: CelebrationScreenProps) {
  const insets = useSafeAreaInsets();
  const [heroSpace, setHeroSpace] = useState<HeroSpace | null>(null);
  const centered = align === "center";
  const onHeroLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setHeroSpace({ width, height });
  };

  return (
    <View style={styles.root}>
      {backdrop}
      <ScrollView
        bounces={false}
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
      >
        {overlay ? <View style={[styles.overlay, { top: insets.top + space[4] }]}>{overlay}</View> : null}
        <View
          style={[styles.hero, heroMinHeight !== undefined && { minHeight: heroMinHeight }]}
          onLayout={onHeroLayout}
        >
          {hero && heroSpace ? hero(heroSpace) : null}
        </View>
        <View style={[styles.bottom, { paddingBottom: insets.bottom + space[8] }]}>
          <View style={[styles.text, centered && styles.centered]}>
            <AppText
              variant="label"
              tone="accent"
              style={[styles.eyebrow, eyebrowTone === "gold" && styles.gold, centered && styles.centerText]}
            >
              {eyebrow}
            </AppText>
            <AppText variant="display" accessibilityRole="header" style={centered && styles.centerText}>
              {title}
            </AppText>
            {body ? (
              <AppText tone="muted" style={centered && styles.centerText}>
                {body}
              </AppText>
            ) : null}
          </View>
          {children}
          <View style={styles.actions}>
            <Button
              label={action.label}
              onPress={action.onPress}
              variant={action.variant ?? "primary"}
              disabled={action.disabled}
              loading={action.loading}
            />
            {afterAction}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export interface CelebrationPortraitProps {
  source: ImageSourcePropType | null;
  crop: ImageCrop;
  /** Diameter of the face inside the gold ring. */
  size: number;
}

/** Round face with a gold ring and a soft gold halo. */
export function CelebrationPortrait({ source, crop, size }: CelebrationPortraitProps) {
  const outer = size + CELEBRATION_FACE_RING * 2;
  return (
    <View
      style={[styles.portraitHalo, { borderRadius: outer / 2 + CELEBRATION_FACE_HALO }]}
      {...hiddenFromAccessibility}
    >
      <View style={[styles.portraitRing, { borderRadius: outer / 2 }]}>
        <CroppedImage source={source} crop={crop} size={size} round />
      </View>
    </View>
  );
}

/** Space a portrait of the given face takes, halo included. */
export function portraitSpan(faceSize: number): number {
  return faceSize + (CELEBRATION_FACE_RING + CELEBRATION_FACE_HALO) * 2;
}

/** Gold medal with a trophy, for a formed habit. */
export function CelebrationMedal() {
  return (
    <View style={styles.medalHalo} {...hiddenFromAccessibility}>
      <View style={styles.medal}>
        <TrophyIcon color={colors.background} size={MEDAL_ICON_SIZE} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  hero: {
    flexGrow: 1,
    minHeight: CELEBRATION_HERO_MIN_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    position: "absolute",
    left: space[4],
    right: space[4],
    flexDirection: "row",
    justifyContent: "flex-end",
    pointerEvents: "box-none",
    zIndex: 1,
  },
  bottom: { gap: space[5], paddingHorizontal: space[4] },
  text: { gap: space[2] },
  actions: { gap: space[2] },
  centered: { alignItems: "center" },
  centerText: { textAlign: "center" },
  eyebrow: { textTransform: "uppercase" },
  gold: { color: colors.gold },
  portraitHalo: {
    padding: CELEBRATION_FACE_HALO,
    backgroundColor: withOpacity(colors.gold, CELEBRATION_FACE_HALO_OPACITY),
  },
  portraitRing: {
    borderWidth: CELEBRATION_FACE_RING,
    borderColor: colors.gold,
    overflow: "hidden",
  },
  medalHalo: {
    padding: MEDAL_HALO,
    borderRadius: MEDAL_RADIUS + MEDAL_HALO,
    backgroundColor: withOpacity(colors.gold, MEDAL_HALO_OPACITY),
  },
  medal: {
    width: MEDAL_SIZE,
    height: MEDAL_SIZE,
    borderRadius: MEDAL_RADIUS,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
});
