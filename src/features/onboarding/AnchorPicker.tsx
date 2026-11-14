import type { Ref } from "react";
import { type HostInstance, type LayoutChangeEvent, StyleSheet, View } from "react-native";
import type { Anchor } from "@/engine/questionnaire";
import { Chip } from "@/ui/components/Chip";
import { space } from "@/ui/tokens";

export interface AnchorPickerProps {
  options: readonly Anchor[];
  value: Anchor;
  labelOf: (anchor: Anchor) => string;
  accessibilityLabelOf: (anchor: Anchor) => string;
  onSelect: (anchor: Anchor) => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  ref?: Ref<HostInstance>;
}

export function AnchorPicker({
  options,
  value,
  labelOf,
  accessibilityLabelOf,
  onSelect,
  onLayout,
  ref,
}: AnchorPickerProps) {
  return (
    <View ref={ref} style={styles.row} accessibilityRole="radiogroup" onLayout={onLayout}>
      {options.map((anchor) => (
        <Chip
          key={anchor}
          label={labelOf(anchor)}
          selected={anchor === value}
          accessibilityRole="radio"
          accessibilityLabel={accessibilityLabelOf(anchor)}
          onPress={() => onSelect(anchor)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
