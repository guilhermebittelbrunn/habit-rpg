import { useState } from "react";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import { withOpacity } from "../color";
import { FlameIcon } from "../icons/QuestIcons";
import type { SceneFocus } from "../sceneFrame";
import {
  colors,
  QUEST_CARD_MIN_HEIGHT,
  QUEST_CHECK_SIZE,
  radius,
  SCENE_BADGE_ICON_SIZE,
  SCENE_BADGE_OPACITY,
  space,
} from "../tokens";
import { AppText } from "./AppText";
import {
  QuestAmountBar,
  QuestAmountControls,
  type QuestCardAmount,
  type QuestCardCheck,
  type QuestCardLongPress,
  type QuestCardOpen,
  QuestCheck,
  QuestPressArea,
} from "./QuestControls";
import { hiddenFromAccessibility, SceneCardVeil, SceneFade, SceneImage } from "./Scene";
import { XpRise } from "./XpRise";

export type QuestCardState = "todo" | "done" | "skipped";

export interface QuestCardProps {
  name: string;
  sentence: string;
  /** Short facts in the mono line: the day's goal, the weekly frequency, the day's status. */
  meta: readonly string[];
  streak: string;
  state: QuestCardState;
  /** Without an image, or when it fails to load, the card is plain. */
  scene?: ImageSourcePropType | null;
  sceneFocus?: SceneFocus;
  /** Without it the card has no button, as on days that can no longer change. */
  check?: QuestCardCheck;
  longPress?: QuestCardLongPress;
  /** Tapping the text block opens the quest. */
  open?: QuestCardOpen;
  /** "+35 XP" while a just-completed quest celebrates: the check pops and the label rises. */
  celebrate?: string;
  /** Bar under the mono line; with `amount.add`, the add and remove buttons take the place of the check. */
  amount?: QuestCardAmount;
}

const CENTER_FOCUS: SceneFocus = { x: 0.5, y: 0.5 };

export function QuestCard({
  name,
  sentence,
  meta,
  streak,
  state,
  scene,
  sceneFocus,
  check,
  longPress,
  open,
  celebrate,
  amount,
}: QuestCardProps) {
  const [sceneFailed, setSceneFailed] = useState(false);
  const showScene = scene != null && !sceneFailed;
  const faded = state !== "todo";

  return (
    <View style={styles.card}>
      {showScene ? (
        <View style={[StyleSheet.absoluteFill, styles.scene]} {...hiddenFromAccessibility}>
          <SceneImage
            source={scene}
            focus={sceneFocus ?? CENTER_FOCUS}
            onFailed={() => setSceneFailed(true)}
          />
          {faded ? <SceneFade /> : null}
          <SceneCardVeil />
        </View>
      ) : null}
      <View style={styles.badge}>
        <FlameIcon color={colors.accent} size={SCENE_BADGE_ICON_SIZE} />
        <AppText variant="label">{streak}</AppText>
      </View>
      <View style={styles.bottom}>
        <QuestPressArea open={open} longPress={longPress} style={styles.info}>
          <AppText variant="heading" tone={faded ? "muted" : "default"}>
            {name}
          </AppText>
          <AppText>{sentence}</AppText>
          {meta.length > 0 ? (
            <View style={styles.meta}>
              {meta.map((item) => (
                <AppText key={item} variant="label">
                  {item}
                </AppText>
              ))}
            </View>
          ) : null}
          {amount ? <QuestAmountBar progress={amount.progress} /> : null}
        </QuestPressArea>
        {amount?.add ? (
          <QuestAmountControls amount={amount} />
        ) : check ? (
          <QuestCheck check={check} popping={celebrate !== undefined} />
        ) : null}
      </View>
      {celebrate ? <XpRise label={celebrate} style={styles.xp} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: QUEST_CARD_MIN_HEIGHT,
    padding: space[3],
    gap: space[3],
    justifyContent: "space-between",
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  scene: { isolation: "isolate", pointerEvents: "none" },
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: space[1],
    paddingVertical: space[1],
    paddingHorizontal: space[2],
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: withOpacity(colors.background, SCENE_BADGE_OPACITY),
  },
  bottom: { flexDirection: "row", alignItems: "flex-end", gap: space[3] },
  info: { flex: 1, gap: space[1], paddingLeft: space[1] },
  meta: { flexDirection: "row", flexWrap: "wrap", columnGap: space[3], rowGap: space[1] },
  xp: { right: space[3], bottom: space[3] + QUEST_CHECK_SIZE + space[1] },
});
