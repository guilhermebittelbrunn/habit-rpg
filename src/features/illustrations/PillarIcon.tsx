import type { ComponentType } from "react";
import type { Pillar } from "@/engine/types";
import {
  BodyPillarIcon,
  ConnectionPillarIcon,
  DrivePillarIcon,
  FuelPillarIcon,
  MindPillarIcon,
  type PillarIconProps,
  PurposePillarIcon,
  RestPillarIcon,
} from "@/ui/icons/PillarIcons";

const PILLAR_ICONS: Record<Pillar, ComponentType<PillarIconProps>> = {
  body: BodyPillarIcon,
  mind: MindPillarIcon,
  rest: RestPillarIcon,
  fuel: FuelPillarIcon,
  drive: DrivePillarIcon,
  connection: ConnectionPillarIcon,
  purpose: PurposePillarIcon,
};

export function PillarIcon({ pillar, ...icon }: { pillar: Pillar } & PillarIconProps) {
  const Icon = PILLAR_ICONS[pillar];
  return <Icon {...icon} />;
}
