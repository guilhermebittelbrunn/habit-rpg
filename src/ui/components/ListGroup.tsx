import { Children, type ReactNode } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import type { HapticKind } from "../haptics";
import { ChevronRightIcon } from "../icons/ChevronIcons";
import { CheckIcon } from "../icons/QuestIcons";
import { colors, LIST_ROW_MIN_HEIGHT, radius, space } from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";
import { SectionLabel } from "./SectionLabel";

const ICON_SIZE = 18;

export interface ListGroupProps {
  /** Short label above the group. */
  label?: string;
  /** Shown at the end of the label's line. */
  trailing?: ReactNode;
  /** Explanation under the group, in small muted text; one string per paragraph. */
  footer?: string | readonly string[];
  /** Role of the rows' container, like radiogroup for a set of radio rows. */
  groupRole?: "radiogroup" | "list";
  children: ReactNode;
}

/**
 * Rows on one surface, split by a thin line inset from the left, with a label above and a note below: the
 * grouped list of iOS settings.
 */
export function ListGroup({ label, trailing, footer, groupRole, children }: ListGroupProps) {
  const rows = Children.toArray(children).filter(Boolean);
  const notes = footer === undefined ? [] : typeof footer === "string" ? [footer] : footer;
  return (
    <View style={[styles.section, label !== undefined && styles.labeled]}>
      {label ? (
        <View style={styles.label}>
          <SectionLabel trailing={trailing}>{label}</SectionLabel>
        </View>
      ) : null}
      {rows.length > 0 ? (
        <View style={styles.group} accessibilityRole={groupRole}>
          {rows.map((row, index) => (
            <View key={(row as { key?: string }).key ?? index}>
              {index > 0 ? <View style={styles.divider} /> : null}
              {row}
            </View>
          ))}
        </View>
      ) : null}
      {notes.map((note) => (
        <AppText key={note} variant="small" tone="muted" style={styles.footer}>
          {note}
        </AppText>
      ))}
    </View>
  );
}

/** Free content inside a group, with the row padding: text, a summary, a pair of buttons. */
export function ListBlock({ children }: { children: ReactNode }) {
  return <View style={styles.block}>{children}</View>;
}

export interface ListRowProps {
  label: string;
  /** Value at the end of the row, muted. */
  detail?: string;
  /** Drawn before the label, like a flag or an icon. */
  leading?: ReactNode;
  /** `accent` for the action the group is about; `danger` for one that erases. */
  tone?: "default" | "accent" | "danger";
  onPress?(): void;
  /** button by default when pressable; link adds a chevron; radio adds a check when selected. */
  role?: "button" | "link" | "radio";
  selected?: boolean;
  disabled?: boolean;
  /** A spinner replaces the end of the row and the row stops answering. */
  loading?: boolean;
  haptic?: HapticKind;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

const LABEL_TONE = { default: "default", accent: "accent", danger: "danger" } as const;

/** One line of a group: a label, an optional value and the mark of what a tap does. */
export function ListRow({
  label,
  detail,
  leading,
  tone = "default",
  onPress,
  role = "button",
  selected = false,
  disabled = false,
  loading = false,
  haptic,
  accessibilityLabel,
  accessibilityHint,
}: ListRowProps) {
  const end = loading ? (
    <ActivityIndicator color={tone === "danger" ? colors.danger : colors.accent} />
  ) : role === "link" ? (
    <ChevronRightIcon color={colors.textMuted} size={ICON_SIZE} />
  ) : role === "radio" && selected ? (
    <CheckIcon color={colors.accent} size={ICON_SIZE} />
  ) : null;

  const content = (
    <>
      {leading}
      <AppText
        variant={tone === "default" ? "body" : "bodyStrong"}
        tone={LABEL_TONE[tone]}
        style={styles.rowLabel}
      >
        {label}
      </AppText>
      {detail ? (
        <AppText tone="muted" style={styles.detail} numberOfLines={2}>
          {detail}
        </AppText>
      ) : null}
      {end}
    </>
  );

  if (!onPress) {
    return (
      <View
        style={styles.row}
        accessible
        accessibilityLabel={accessibilityLabel ?? (detail ? `${label}: ${detail}` : label)}
      >
        {content}
      </View>
    );
  }

  const inactive = disabled || loading;
  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      haptic={haptic}
      scaleTo={1}
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      // aria-* instead of accessibilityState: react-native-web ignores accessibilityState, and React Native maps
      // aria-* onto the same native state.
      aria-checked={role === "radio" ? selected : undefined}
      aria-busy={loading}
      aria-disabled={inactive}
      style={styles.row}
      pressedStyle={styles.pressed}
    >
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[2] },
  // A labeled group opens a new section: more room above it than between the blocks of a screen.
  labeled: { marginTop: space[3] },
  label: { paddingHorizontal: space[4] },
  group: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: "hidden" },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: space[4], backgroundColor: colors.borderStrong },
  footer: { paddingHorizontal: space[4] },
  block: { padding: space[4], gap: space[3] },
  row: {
    minHeight: LIST_ROW_MIN_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[2],
  },
  pressed: { backgroundColor: colors.raised },
  rowLabel: { flex: 1, minWidth: 0 },
  detail: { flexShrink: 1, textAlign: "right" },
});
