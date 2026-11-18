import { StyleSheet, View } from "react-native";
import {
  BADGE_POP_DELAY_MS,
  BADGE_POP_DURATION_MS,
  CELEBRATION_COMPANION_HERO_RATIO,
  CELEBRATION_COMPANION_SIZE,
  CelebrationPortrait,
  PopIn,
} from "@/ui";
import { companionSpirit } from "../illustrations/companionArt";
import { WHOLE_IMAGE } from "../illustrations/scenes";

export interface CompanionSpiritProps {
  /** Side of the hero the spirit sits beside; the spirit is a fraction of it. */
  heroSize: number;
  /** Space kept free under the spirit, so it stays clear of whatever sits on the hero's bottom edge. */
  bottomInset?: number;
  /** `corner` overlaps the hero's bottom right; `beside` sits just past its right edge, for a hero too narrow to share. */
  placement?: "corner" | "beside";
}

/** The fox's flame form in a gold ring, at the bottom right of a celebration's hero; nothing without the art. */
export function CompanionSpirit({ heroSize, bottomInset = 0, placement = "corner" }: CompanionSpiritProps) {
  const spirit = companionSpirit();
  if (spirit === null) return null;
  const size = Math.min(CELEBRATION_COMPANION_SIZE, heroSize * CELEBRATION_COMPANION_HERO_RATIO);
  return (
    <View style={[styles[placement], { bottom: bottomInset }]}>
      <PopIn durationMs={BADGE_POP_DURATION_MS} delayMs={BADGE_POP_DELAY_MS}>
        <CelebrationPortrait source={spirit} crop={WHOLE_IMAGE} size={size} />
      </PopIn>
    </View>
  );
}

const styles = StyleSheet.create({
  corner: { position: "absolute", right: 0 },
  beside: { position: "absolute", left: "100%" },
});
