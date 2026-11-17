import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { SceneBanner } from "@/ui/components/SceneBanner";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { ChevronRightIcon } from "@/ui/icons/ChevronIcons";
import { colors, JOURNEY_CARD_ART_HEIGHT, PRESSED_OPACITY, space } from "@/ui/tokens";
import { journeyRegionArt } from "../illustrations/journeyArt";
import { JourneyMarker } from "./JourneyMarker";
import { DoneSeal } from "./JourneyRegion";
import type { JourneyData } from "./loadJourney";
import { useJourneyText } from "./useJourneyText";

export interface JourneyCardProps {
  journey: JourneyData;
  onOpen(): void;
}

/** Today's region of the 66-day journey on the Insight; draws nothing before Day 1. */
export function JourneyCard({ journey, onOpen }: JourneyCardProps) {
  const text = useJourneyText();
  const region = journey.view.focus;
  if (!region) return null;
  const art = journeyRegionArt(region.phase);
  const finished = journey.view.finished;

  return (
    <Pressable
      role="link"
      accessibilityLabel={text.cardA11y(journey)}
      accessibilityHint={text.cardHint}
      onPress={onOpen}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card>
        <SectionLabel>{text.label}</SectionLabel>
        <SceneBanner
          source={art.source}
          focus={art.focus}
          aspectRatio={art.aspectRatio}
          height={JOURNEY_CARD_ART_HEIGHT}
          badge={finished ? <DoneSeal /> : undefined}
        >
          <View style={styles.row}>
            {finished ? null : <JourneyMarker tier={journey.tier} />}
            <AppText variant="title" style={styles.name}>
              {text.regionName(region.phase)}
            </AppText>
          </View>
        </SceneBanner>
        <AppText variant="label" tone="accent">
          {finished ? text.finished : text.progress(journey.day.dayNumber, region)}
        </AppText>
        <ProgressBar value={region.daysIn / region.days} />
        <View style={styles.open}>
          <AppText tone="muted">{text.open}</AppText>
          <ChevronRightIcon color={colors.textMuted} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: PRESSED_OPACITY },
  row: { flexDirection: "row", alignItems: "center", gap: space[3] },
  name: { flex: 1, minWidth: 0 },
  open: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
