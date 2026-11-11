import { StyleSheet, View } from "react-native";
import { ATTRIBUTES, type AttributeScores } from "@/engine/types";
import { AppText, ATTRIBUTE_TILE_GAP, colors, radius, space } from "@/ui";
import { useCelebrationText } from "./useCelebrationText";

export interface AttributeRowProps {
  attributes: AttributeScores;
}

/** The five current attributes, short names on the tiles and full names for assistive tech. */
export function AttributeRow({ attributes }: AttributeRowProps) {
  const text = useCelebrationText();
  return (
    <View style={styles.row}>
      {ATTRIBUTES.map((attribute) => (
        <View
          key={attribute}
          accessible
          accessibilityLabel={text.attributeA11y(attribute, attributes[attribute])}
          style={styles.tile}
        >
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {text.attributeShort(attribute)}
          </AppText>
          <AppText variant="heading" numberOfLines={1}>
            {attributes[attribute]}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: ATTRIBUTE_TILE_GAP },
  tile: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    gap: space[1],
    paddingVertical: space[2],
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
