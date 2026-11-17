import { StyleSheet, View } from "react-native";
import { Chip } from "@/ui/components/Chip";
import type { ChoiceOption } from "@/ui/components/ChoiceList";
import { space } from "@/ui/tokens";

export interface OptionShortcutsProps {
  shortcuts: readonly ChoiceOption[];
  activeId: string | null;
  disabled?: boolean;
  accessibilityLabelOf: (label: string) => string;
  onSelect: (id: string) => void;
}

/** A row of presets above a multiple-choice list; each one replaces the whole selection. */
export function OptionShortcuts({
  shortcuts,
  activeId,
  disabled = false,
  accessibilityLabelOf,
  onSelect,
}: OptionShortcutsProps) {
  return (
    <View style={styles.row}>
      {shortcuts.map((shortcut) => (
        <Chip
          key={shortcut.value}
          label={shortcut.label}
          selected={shortcut.value === activeId}
          disabled={disabled}
          accessibilityLabel={accessibilityLabelOf(shortcut.label)}
          onPress={() => onSelect(shortcut.value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
