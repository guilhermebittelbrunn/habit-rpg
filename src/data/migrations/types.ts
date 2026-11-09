import type { DbAdapter } from "../adapter";

export interface Migration {
  version: number;
  name: string;
  up(db: DbAdapter): Promise<void>;
}
