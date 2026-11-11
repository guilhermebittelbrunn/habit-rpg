import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { withOpacity } from "../color";
import { colors, ICON_TILE_FILL_OPACITY, ICON_TILE_RADIUS, ICON_TILE_SIZE } from "../tokens";
import { hiddenFromAccessibility } from "./Scene";

const TILE_FILL = { accent: withOpacity(colors.accent, ICON_TILE_FILL_OPACITY) } as const;

export interface IconTileProps {
  tone: keyof typeof TILE_FILL;
  children: ReactNode;
}

/** Decorative tile above an intro screen's title. */
export function IconTile({ tone, children }: IconTileProps) {
  return (
    <View style={[styles.tile, { backgroundColor: TILE_FILL[tone] }]} {...hiddenFromAccessibility}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: ICON_TILE_SIZE,
    height: ICON_TILE_SIZE,
    borderRadius: ICON_TILE_RADIUS,
    alignItems: "center",
    justifyContent: "center",
  },
});
