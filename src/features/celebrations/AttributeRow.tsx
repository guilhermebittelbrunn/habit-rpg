import { ATTRIBUTES, type AttributeScores } from "@/engine/types";
import { StatLedger } from "@/ui/components/StatLedger";
import { useCelebrationText } from "./useCelebrationText";

export interface AttributeRowProps {
  attributes: AttributeScores;
}

/** The five current attributes in one row, short names on screen and full names for assistive tech. */
export function AttributeRow({ attributes }: AttributeRowProps) {
  const text = useCelebrationText();
  return (
    <StatLedger
      align="center"
      stats={ATTRIBUTES.map((attribute) => ({
        id: attribute,
        label: text.attributeShort(attribute),
        value: String(attributes[attribute]),
        accessibilityLabel: text.attributeA11y(attribute, attributes[attribute]),
      }))}
    />
  );
}
