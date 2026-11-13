import { Fragment } from "react";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import type { SceneFocus } from "../sceneFrame";
import {
  CHAIN_CONNECTOR_HEIGHT,
  CHAIN_CONNECTOR_WIDTH,
  CHAIN_THUMB_SIZE,
  colors,
  MIN_TOUCH_SIZE,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";
import type { QuestCardState } from "./QuestCard";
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
import { hiddenFromAccessibility, SceneThumb } from "./Scene";
import { XpRise } from "./XpRise";

export interface ChainItem {
  key: string;
  name: string;
  meta: readonly string[];
  state: QuestCardState;
  scene?: ImageSourcePropType | null;
  sceneFocus: SceneFocus;
  check?: QuestCardCheck;
  longPress?: QuestCardLongPress;
  /** Tapping the text block opens the quest. */
  open?: QuestCardOpen;
  /** "+35 XP" while a just-completed quest celebrates. */
  celebrate?: string;
  /** Bar under the mono line; with `amount.add`, the add and remove buttons take the place of the check. */
  amount?: QuestCardAmount;
}

export interface ChainCardProps {
  title: string;
  items: readonly ChainItem[];
}

const ROW_MIN_HEIGHT = space[10] + space[4];

/** Quests done one after the other, from the same anchor, in one card joined by a line. */
export function ChainCard({ title, items }: ChainCardProps) {
  return (
    <View style={styles.card}>
      <AppText variant="label" tone="muted" style={styles.title}>
        {title}
      </AppText>
      {items.map((item, index) => {
        const faded = item.state !== "todo";
        return (
          <Fragment key={item.key}>
            {index > 0 ? <View style={styles.connector} {...hiddenFromAccessibility} /> : null}
            <View style={styles.row}>
              <SceneThumb source={item.scene} focus={item.sceneFocus} size={CHAIN_THUMB_SIZE} faded={faded} />
              <QuestPressArea open={item.open} longPress={item.longPress} style={styles.info}>
                <AppText
                  variant="bodyStrong"
                  tone={item.state === "done" ? "muted" : "default"}
                  style={item.state === "done" && styles.struck}
                >
                  {item.name}
                </AppText>
                {item.meta.length > 0 ? (
                  <View style={styles.meta}>
                    {item.meta.map((fact) => (
                      <AppText key={fact} variant="label" tone="muted">
                        {fact}
                      </AppText>
                    ))}
                  </View>
                ) : null}
                {item.amount ? <QuestAmountBar progress={item.amount.progress} /> : null}
              </QuestPressArea>
              {item.amount?.add ? (
                <QuestAmountControls amount={item.amount} size={MIN_TOUCH_SIZE} />
              ) : item.check ? (
                <QuestCheck check={item.check} size={MIN_TOUCH_SIZE} popping={item.celebrate !== undefined} />
              ) : null}
              {item.celebrate ? <XpRise label={item.celebrate} style={styles.xp} /> : null}
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: space[3],
    paddingHorizontal: space[3] + 2,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: { textTransform: "uppercase", marginBottom: space[1] },
  row: { minHeight: ROW_MIN_HEIGHT, flexDirection: "row", alignItems: "center", gap: space[3] },
  info: { flex: 1, minWidth: 0, gap: space[1] },
  struck: { textDecorationLine: "line-through" },
  meta: { flexDirection: "row", flexWrap: "wrap", columnGap: space[3], rowGap: space[1] },
  connector: {
    width: CHAIN_CONNECTOR_WIDTH,
    height: CHAIN_CONNECTOR_HEIGHT,
    marginLeft: CHAIN_THUMB_SIZE / 2 - CHAIN_CONNECTOR_WIDTH / 2,
    backgroundColor: colors.border,
  },
  xp: { right: 0, bottom: ROW_MIN_HEIGHT - space[1] },
});
