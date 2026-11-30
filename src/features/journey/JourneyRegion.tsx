import { StyleSheet, View } from "react-native";
import Svg, { Line } from "react-native-svg";
import type { PhaseSegment } from "@/engine/progression";
import type { LevelTier } from "@/engine/xp";
import { withOpacity } from "@/ui/color";
import { AppText } from "@/ui/components/AppText";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { SceneBanner } from "@/ui/components/SceneBanner";
import { CheckIcon } from "@/ui/icons/QuestIcons";
import {
  BACKDROP_BUTTON_BORDER_OPACITY,
  BACKDROP_BUTTON_FILL_OPACITY,
  colors,
  JOURNEY_MARKER_SIZE,
  JOURNEY_OTHER_ART_HEIGHT,
  JOURNEY_REGION_ART_HEIGHT,
  JOURNEY_TRAIL_DASH,
  JOURNEY_TRAIL_HEIGHT,
  JOURNEY_TRAIL_WIDTH,
  PROFILE_AVATAR_RING,
  radius,
  SCENE_BADGE_ICON_SIZE,
  space,
} from "@/ui/tokens";
import { journeyRegionArt } from "../illustrations/journeyArt";
import { JourneyMarker } from "./JourneyMarker";
import { useJourneyText } from "./useJourneyText";

/** "Completed" pill with a green check, readable over the region art. */
export function DoneSeal() {
  const text = useJourneyText();

  return (
    <View style={styles.seal}>
      <CheckIcon color={colors.success} size={SCENE_BADGE_ICON_SIZE} />
      <AppText variant="label" style={styles.sealText}>
        {text.done}
      </AppText>
    </View>
  );
}

export interface JourneyRegionProps {
  region: PhaseSegment;
  dayNumber: number;
  tier: LevelTier;
}

/**
 * One region of the journey, as a chapter of the map: the current one tall, outlined and marked; the ones behind
 * short and greyed with their seal; the ones ahead short and darkened.
 */
export function JourneyRegion({ region, dayNumber, tier }: JourneyRegionProps) {
  const text = useJourneyText();
  const art = journeyRegionArt(region.phase);

  if (region.status === "current") {
    return (
      <View style={styles.current} accessible accessibilityLabel={text.regionA11y(region)}>
        <SceneBanner
          source={art.source}
          focus={art.focus}
          aspectRatio={art.aspectRatio}
          height={JOURNEY_REGION_ART_HEIGHT}
          rounded={false}
        >
          <View style={styles.row}>
            <JourneyMarker tier={tier} />
            <View style={styles.names}>
              <AppText variant="label" tone="accent" style={styles.upper} numberOfLines={1}>
                {text.status(region)}
              </AppText>
              <AppText variant="title" numberOfLines={1}>
                {text.regionName(region.phase)}
              </AppText>
            </View>
          </View>
        </SceneBanner>
        <View style={styles.progress}>
          <AppText variant="smallStrong" tone="accent" style={styles.tabular}>
            {text.progress(dayNumber, region)}
          </AppText>
          <ProgressBar value={region.daysIn / region.days} />
        </View>
      </View>
    );
  }

  const done = region.status === "done";
  return (
    <View style={styles.other} accessible accessibilityLabel={text.regionA11y(region)}>
      <SceneBanner
        source={art.source}
        focus={art.focus}
        aspectRatio={art.aspectRatio}
        height={JOURNEY_OTHER_ART_HEIGHT}
        tone={done ? "faded" : "dim"}
        badge={done ? <DoneSeal /> : undefined}
      >
        <AppText variant="heading" tone={done ? "default" : "muted"} numberOfLines={1}>
          {text.regionName(region.phase)}
        </AppText>
      </SceneBanner>
      <AppText variant="small" tone="muted" style={styles.caption}>
        {done ? text.days(region) : text.status(region)}
      </AppText>
    </View>
  );
}

export interface JourneyTrailProps {
  /** The stretch already walked: orange; the one ahead: a faint line. */
  walked: boolean;
}

const TRAIL_X = space[4] + PROFILE_AVATAR_RING + JOURNEY_MARKER_SIZE / 2;

/** Dotted path joining two regions, lined up with the character's marker. */
export function JourneyTrail({ walked }: JourneyTrailProps) {
  return (
    <View style={styles.trail} {...hiddenFromAccessibility}>
      <Svg width={TRAIL_X + JOURNEY_TRAIL_WIDTH} height={JOURNEY_TRAIL_HEIGHT}>
        <Line
          x1={TRAIL_X}
          y1={0}
          x2={TRAIL_X}
          y2={JOURNEY_TRAIL_HEIGHT}
          stroke={walked ? colors.accent : colors.borderStrong}
          strokeWidth={JOURNEY_TRAIL_WIDTH}
          strokeDasharray={JOURNEY_TRAIL_DASH}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  current: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  progress: { padding: space[4], gap: space[2] },
  other: { gap: space[2] },
  caption: { paddingHorizontal: space[1] },
  row: { flexDirection: "row", alignItems: "center", gap: space[3] },
  names: { flex: 1, minWidth: 0, gap: space[1] },
  upper: { textTransform: "uppercase" },
  tabular: { fontVariant: ["tabular-nums"] },
  trail: { height: JOURNEY_TRAIL_HEIGHT },
  seal: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[1],
    paddingVertical: space[1],
    paddingLeft: space[2],
    paddingRight: space[3],
    borderRadius: radius.pill,
    backgroundColor: withOpacity(colors.background, BACKDROP_BUTTON_FILL_OPACITY),
    borderWidth: 1,
    borderColor: withOpacity(colors.text, BACKDROP_BUTTON_BORDER_OPACITY),
  },
  sealText: { color: colors.text, textTransform: "uppercase" },
});
