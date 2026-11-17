/** Calendar day in the device time zone, formatted `YYYY-MM-DD`. */
export type LocalDate = string;

export interface HealthBaseline {
  days: number;
  until: LocalDate;
  avgDailySteps: number | null;
  workoutsPerWeek: number | null;
  /** Mean nightly sleep in hours, one decimal; null without sleep data. */
  avgSleepHours: number | null;
  /** Median times formatted `HH:mm`; null when there is no sleep data (no Apple Watch or sleep app). */
  sleep: { medianBedtime: string; medianWakeTime: string } | null;
}

export interface Workout {
  type: string;
  minutes: number;
}

export interface DailyHealthSummary {
  date: LocalDate;
  steps: number | null;
  distanceKm: number | null;
  waterMl: number | null;
  mindfulMinutes: number | null;
  workouts: Workout[];
}

export interface SleepSession {
  start: string;
  end: string;
}

export interface MindfulSession {
  start: string;
  minutes: number;
}

/** Where the health data comes from: the simulated provider until the HealthKit build; simulated data never counts as a measurement. */
export type HealthSource = "simulated" | "appleHealth";

export interface HealthProvider {
  readonly source: HealthSource;
  getBaseline(days: number, until: LocalDate): Promise<HealthBaseline>;
  getDailySummary(date: LocalDate): Promise<DailyHealthSummary>;
  getSleep(range: { from: LocalDate; to: LocalDate }): Promise<SleepSession[]>;
  /** Resolves false when the write did not happen (permission denied or unavailable). */
  writeMindfulSession(session: MindfulSession): Promise<boolean>;
  subscribe(onChange: () => void): () => void;
}
