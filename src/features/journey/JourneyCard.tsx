import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { PressableScale } from "@/ui/components/PressableScale";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { ArtHeader } from "@/ui/components/SceneBanner";
import { ChevronRightIcon } from "@/ui/icons/ChevronIcons";
import { colors, INSIGHT_HERO_HEIGHT, LARGE_PRESS_SCALE, SCREEN_GUTTER, space } from "@/ui/tokens";
import { journeyRegionArt } from "../illustrations/journeyArt";
import { JourneyMarker } from "./JourneyMarker";
import { DoneSeal } from "./JourneyRegion";
import type { JourneyData } from "./loadJourney";
import { useJourneyText } from "./useJourneyText";

export interface JourneyCardProps {
  journey: JourneyData;
  onOpen(): void;
  /** The screen's heading, drawn over the top of the art but read on its own, apart from the link. */
  heading?: string;
}

/**
 * Today's region of the 66-day journey across the top of the Insight, edge to edge, with the character marking
 * the spot and the phase's progress on the art's faded bottom. Draws nothing before Day 1.
 */
export function JourneyCard({ journey, onOpen, heading }: JourneyCardProps) {
  const text = useJourneyText();
  const region = journey.view.focus;
  if (!region) return null;
  const art = journeyRegionArt(region.phase);
  const finished = journey.view.finished;

  return (
    <View style={styles.bleed}>
      {heading ? (
        <View style={styles.heading}>
          <AppText variant="label" accessibilityRole="header" style={styles.upper}>
            {heading}
          </AppText>
        </View>
      ) : null}
      <PressableScale
        role="link"
        accessibilityLabel={text.cardA11y(journey)}
        accessibilityHint={text.cardHint}
        onPress={onOpen}
        scaleTo={LARGE_PRESS_SCALE}
      >
        <ArtHeader
          source={art.source}
          focus={art.focus}
          aspectRatio={art.aspectRatio}
          height={INSIGHT_HERO_HEIGHT}
          top={
            finished ? (
              <View style={styles.seal}>
                <DoneSeal />
              </View>
            ) : undefined
          }
        >
          <View style={styles.row}>
            {finished ? null : <JourneyMarker tier={journey.tier} />}
            <View style={styles.names}>
              <AppText variant="label" tone="muted" style={styles.upper} numberOfLines={1}>
                {text.label}
              </AppText>
              <AppText variant="title" numberOfLines={1}>
                {text.regionName(region.phase)}
              </AppText>
            </View>
            <ChevronRightIcon color={colors.textMuted} />
          </View>
        </ArtHeader>
        <View style={styles.progress}>
          <AppText variant="smallStrong" tone="accent" style={styles.tabular}>
            {finished ? text.finished : text.progress(journey.day.dayNumber, region)}
          </AppText>
          <ProgressBar value={region.daysIn / region.days} tone={finished ? "success" : "accent"} />
        </View>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -SCREEN_GUTTER, marginTop: -space[4] },
  // First in reading order, but drawn above the art and letting touches through to it.
  heading: {
    position: "absolute",
    zIndex: 1,
    top: 0,
    left: 0,
    padding: SCREEN_GUTTER,
    pointerEvents: "none",
  },
  seal: { alignItems: "flex-end" },
  row: { flexDirection: "row", alignItems: "center", gap: space[3] },
  names: { flex: 1, minWidth: 0, gap: space[1] },
  upper: { textTransform: "uppercase" },
  progress: { paddingHorizontal: SCREEN_GUTTER, paddingTop: space[3], gap: space[2] },
  tabular: { fontVariant: ["tabular-nums"] },
});
