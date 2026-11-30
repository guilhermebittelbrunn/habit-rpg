import type { ReactNode } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import { colors, radius, space } from "../tokens";

export type CardTone = "plain" | "outline" | "sunken" | "accent" | "gold";

export interface CardProps {
  children?: ReactNode;
  /**
   * `plain` (default): a raised fill with no border; the fill alone separates it from the background.
   * `outline`: border only, for a card that sits inside another surface. `sunken`: a well below the background.
   * `accent` and `gold`: a thin colored edge for the one card on the screen that asks for attention.
   */
  tone?: CardTone;
  style?: StyleProp<ViewStyle>;
}

export function Card({ children, tone = "plain", style }: CardProps) {
  return <View style={[styles.card, styles[tone], style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: space[4],
    gap: space[2],
    overflow: "hidden",
  },
  plain: { backgroundColor: colors.surface },
  outline: { borderWidth: 1, borderColor: colors.border },
  sunken: { backgroundColor: colors.sunken },
  accent: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.accent },
  gold: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.gold },
});
