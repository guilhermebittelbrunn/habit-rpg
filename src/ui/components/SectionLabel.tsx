import { AppText } from "./AppText";

export interface SectionLabelProps {
  children: string;
}

export function SectionLabel({ children }: SectionLabelProps) {
  return (
    <AppText variant="label" tone="muted" style={{ textTransform: "uppercase" }}>
      {children}
    </AppText>
  );
}
