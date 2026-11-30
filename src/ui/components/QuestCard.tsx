import { useState } from "react";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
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
  useQuestPressFeedback,
} from "./QuestControls";
import { hiddenFromAccessibility, SceneCardVeil, SceneFade, SceneImage } from "./Scene";
import { XpRise } from "./XpRise";

export type QuestCardState = "todo" | "done" | "skipped";

export interface QuestCardProps {
  name: string;
  sentence: string;
  /** Short facts under the sentence: the day's goal, the weekly frequency, the day's status. */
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
  /** Bar under the facts; with `amount.add`, the add and remove buttons take the place of the check. */
  amount?: QuestCardAmount;
}

const CENTER_FOCUS: SceneFocus = { x: 0.5, y: 0.5 };

/** A quest on the Today screen: its scene fills the card, the text sits low on the left and the check low on the right. */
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
  const press = useQuestPressFeedback();
  const showScene = scene != null && !sceneFailed;
  const faded = state !== "todo";

  return (
    <Animated.View style={[styles.card, press.style]}>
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
        <FlameIcon color={faded ? colors.textMuted : colors.accent} size={SCENE_BADGE_ICON_SIZE} />
        <AppText variant="label">{streak}</AppText>
      </View>
      <View style={styles.bottom}>
        <QuestPressArea open={open} longPress={longPress} feedback={press.feedback} style={styles.info}>
          <AppText variant="heading" tone={faded ? "muted" : "default"} numberOfLines={2}>
            {name}
          </AppText>
          <AppText variant="small" tone={faded ? "muted" : "default"}>
            {sentence}
          </AppText>
          {meta.length > 0 ? (
            <View style={styles.meta}>
              {meta.map((item) => (
                <AppText key={item} variant="label" tone="muted">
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
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: QUEST_CARD_MIN_HEIGHT,
    padding: space[4],
    gap: space[4],
    justifyContent: "space-between",
    borderRadius: radius.lg,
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
    borderRadius: radius.pill,
    backgroundColor: withOpacity(colors.background, SCENE_BADGE_OPACITY),
  },
  bottom: { flexDirection: "row", alignItems: "flex-end", gap: space[3] },
  info: { flex: 1, minWidth: 0, gap: space[1] },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: space[3],
    rowGap: space[1],
    marginTop: space[1],
  },
  xp: { right: space[4], bottom: space[4] + QUEST_CHECK_SIZE + space[1] },
});
