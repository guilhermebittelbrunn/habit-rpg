import type {
  DailyHealthSummary,
  HealthBaseline,
  HealthProvider,
  HealthSource,
  LocalDate,
  MindfulSession,
  SleepSession,
  Workout,
} from "./types";

export const MOCK_HEALTH_SCENARIOS = ["typical", "noSleep", "noData", "denied", "shortSleep"] as const;
export type MockHealthScenario = (typeof MOCK_HEALTH_SCENARIOS)[number];

/** Scenario named by a build-time variable; without it, or with anything unknown, there is no health data. */
export function parseMockHealthScenario(value: string | undefined): MockHealthScenario {
  return MOCK_HEALTH_SCENARIOS.find((scenario) => scenario === value) ?? "noData";
}

const STEPS_MIN = 3000;
const STEPS_SPREAD = 9000;
const KM_PER_STEP = 0.00075;
const WATER_MIN_ML = 800;
const WATER_SPREAD_ML = 1600;
const WATER_STEP_ML = 50;
const MINDFUL_MAX_MINUTES = 15;
const WORKOUT_CHANCE = 0.45;
const WORKOUT_MIN_MINUTES = 20;
const WORKOUT_SPREAD_MINUTES = 45;
const WORKOUT_TYPES = ["strength", "running", "cycling", "walking", "yoga"] as const;
const BEDTIME_EARLIEST_MINUTES = 22 * 60 + 30;
const BEDTIME_SPREAD_MINUTES = 89;
/** Pushes bedtime past midnight (00:30 to 01:59): with the wake window, every night stays under 7 h. */
const SHORT_SLEEP_DELAY_MINUTES = 120;
const WAKE_EARLIEST_MINUTES = 6 * 60;
const WAKE_SPREAD_MINUTES = 90;
const DAYS_PER_WEEK = 7;
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;
const ONE_DECIMAL = 10;

/** FNV-1a over the text, mapped to [0, 1). Same input, same value, on every platform. */
export function seededValue(date: LocalDate, salt: string): number {
  let hash = 0x811c9dc5;
  const text = `${date}:${salt}`;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) / 0x1_0000_0000;
}

function parseLocalDate(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatLocalDate(date: Date): LocalDate {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: LocalDate, amount: number): LocalDate {
  const parsed = parseLocalDate(date);
  parsed.setUTCDate(parsed.getUTCDate() + amount);
  return formatLocalDate(parsed);
}

function daysBetween(from: LocalDate, to: LocalDate): LocalDate[] {
  const days: LocalDate[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
}

function formatClock(minutesOfDay: number): string {
  const hours = Math.floor(minutesOfDay / 60) % 24;
  const minutes = minutesOfDay % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle] ?? 0;
  if (sorted.length % 2 === 1) return upper;
  return Math.round(((sorted[middle - 1] ?? upper) + upper) / 2);
}

/** Minutes from 00:00 of the day before the wake date; 1440 or more falls after midnight. */
function bedtimeMinutes(wakeDate: LocalDate, delay = 0): number {
  return (
    BEDTIME_EARLIEST_MINUTES + delay + Math.floor(seededValue(wakeDate, "bedtime") * BEDTIME_SPREAD_MINUTES)
  );
}

function wakeMinutes(wakeDate: LocalDate): number {
  return WAKE_EARLIEST_MINUTES + Math.floor(seededValue(wakeDate, "wake") * WAKE_SPREAD_MINUTES);
}

// Each night starts the evening before the wake date (or after its midnight) and ends on the wake date.
function averageSleepHours(wakeDates: readonly LocalDate[], delay: number): number {
  const totalMinutes = wakeDates.reduce(
    (sum, date) => sum + (MINUTES_PER_DAY - bedtimeMinutes(date, delay)) + wakeMinutes(date),
    0,
  );
  return Math.round((totalMinutes / wakeDates.length / MINUTES_PER_HOUR) * ONE_DECIMAL) / ONE_DECIMAL;
}

function typicalWorkouts(date: LocalDate): Workout[] {
  if (seededValue(date, "workout") >= WORKOUT_CHANCE) return [];
  const typeIndex = Math.floor(seededValue(date, "workoutType") * WORKOUT_TYPES.length);
  return [
    {
      type: WORKOUT_TYPES[typeIndex] ?? WORKOUT_TYPES[0],
      minutes: WORKOUT_MIN_MINUTES + Math.floor(seededValue(date, "workoutMinutes") * WORKOUT_SPREAD_MINUTES),
    },
  ];
}

function typicalSummary(date: LocalDate): DailyHealthSummary {
  const steps = STEPS_MIN + Math.floor(seededValue(date, "steps") * STEPS_SPREAD);
  const water = WATER_MIN_ML + Math.floor(seededValue(date, "water") * WATER_SPREAD_ML);
  return {
    date,
    steps,
    distanceKm: Math.round(steps * KM_PER_STEP * 100) / 100,
    waterMl: Math.round(water / WATER_STEP_ML) * WATER_STEP_ML,
    mindfulMinutes: Math.floor(seededValue(date, "mindful") * (MINDFUL_MAX_MINUTES + 1)),
    workouts: typicalWorkouts(date),
  };
}

function emptySummary(date: LocalDate): DailyHealthSummary {
  return { date, steps: null, distanceKm: null, waterMl: null, mindfulMinutes: null, workouts: [] };
}

function sleepSession(wakeDate: LocalDate, delay: number): SleepSession {
  const bedtime = bedtimeMinutes(wakeDate, delay);
  const bedDate = bedtime >= MINUTES_PER_DAY ? wakeDate : addDays(wakeDate, -1);
  return {
    start: `${bedDate}T${formatClock(bedtime)}:00`,
    end: `${wakeDate}T${formatClock(wakeMinutes(wakeDate))}:00`,
  };
}

export class MockHealthProvider implements HealthProvider {
  readonly source: HealthSource = "simulated";
  private readonly listeners = new Set<() => void>();

  constructor(private readonly scenario: MockHealthScenario = "typical") {}

  private get hasActivity(): boolean {
    return this.scenario === "typical" || this.scenario === "noSleep" || this.scenario === "shortSleep";
  }

  private get hasSleep(): boolean {
    return this.scenario === "typical" || this.scenario === "shortSleep";
  }

  private get bedtimeDelay(): number {
    return this.scenario === "shortSleep" ? SHORT_SLEEP_DELAY_MINUTES : 0;
  }

  async getBaseline(days: number, until: LocalDate): Promise<HealthBaseline> {
    const range = days > 0 ? daysBetween(addDays(until, -(days - 1)), until) : [];
    if (!this.hasActivity || range.length === 0) {
      return { days, until, avgDailySteps: null, workoutsPerWeek: null, avgSleepHours: null, sleep: null };
    }

    const summaries = range.map(typicalSummary);
    const totalSteps = summaries.reduce((sum, summary) => sum + (summary.steps ?? 0), 0);
    const totalWorkouts = summaries.reduce((sum, summary) => sum + summary.workouts.length, 0);

    return {
      days,
      until,
      avgDailySteps: Math.round(totalSteps / range.length),
      workoutsPerWeek: Math.round((totalWorkouts / range.length) * DAYS_PER_WEEK * ONE_DECIMAL) / ONE_DECIMAL,
      avgSleepHours: this.hasSleep ? averageSleepHours(range, this.bedtimeDelay) : null,
      sleep: this.hasSleep
        ? {
            medianBedtime: formatClock(median(range.map((date) => bedtimeMinutes(date, this.bedtimeDelay)))),
            medianWakeTime: formatClock(median(range.map(wakeMinutes))),
          }
        : null,
    };
  }

  async getDailySummary(date: LocalDate): Promise<DailyHealthSummary> {
    return this.hasActivity ? typicalSummary(date) : emptySummary(date);
  }

  async getSleep(range: { from: LocalDate; to: LocalDate }): Promise<SleepSession[]> {
    if (!this.hasSleep) return [];
    return daysBetween(range.from, range.to).map((date) => sleepSession(date, this.bedtimeDelay));
  }

  async writeMindfulSession(_session: MindfulSession): Promise<boolean> {
    return this.scenario !== "denied";
  }

  subscribe(onChange: () => void): () => void {
    this.listeners.add(onChange);
    return () => {
      this.listeners.delete(onChange);
    };
  }

  simulateChange(): void {
    for (const listener of this.listeners) listener();
  }
}
