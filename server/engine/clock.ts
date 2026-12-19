import { config } from '../config';
import { getWorldState, setWorldState } from '../db';
import type { Climate, Season, TimeOfDay, Weather } from './types';

/**
 * The world clock.
 *
 * One game day passes every real hour (by default). The calendar has twelve months of
 * twenty-eight days, named for the Sinhala lunar months, so the full moon (Poya) always
 * falls on the 14th and the dark of the moon on the 28th. The story begins in Duruthu 1802.
 *
 * Weather is a pure function of the date and climate zone, so it needs no storage and
 * every player (and every server restart) agrees on it.
 */

export const MONTHS = [
  'Duruthu', 'Navam', 'Medin', 'Bak', 'Vesak', 'Poson',
  'Esala', 'Nikini', 'Binara', 'Vap', 'Il', 'Unduvap',
] as const;
export const DAYS_PER_MONTH = 28;
export const DAYS_PER_YEAR = MONTHS.length * DAYS_PER_MONTH;
export const START_YEAR = 1802;
const MINUTES_PER_DAY = 1440;

/** Real milliseconds at which game minute 0 occurred. */
let epochMs = 0;
/** Optional fixed time source for tests. */
let nowFn: () => number = () => Date.now();

export function initClock(): void {
  const stored = getWorldState<number | null>('clock_epoch_ms', null);
  if (stored) {
    epochMs = stored;
  } else {
    // Start the world at 07:00 on the first day so new players arrive in the morning.
    epochMs = nowFn() - 7 * 60 * msPerGameMinute();
    setWorldState('clock_epoch_ms', epochMs);
  }
}

function msPerGameMinute(): number {
  return config.secondsPerGameMinute * 1000;
}

/** Total game minutes since the world began. */
export function gameMinutes(): number {
  return Math.floor((nowFn() - epochMs) / msPerGameMinute());
}

/** Move the clock forward (admin tool / tests). */
export function advanceGameMinutes(minutes: number): void {
  epochMs -= minutes * msPerGameMinute();
  setWorldState('clock_epoch_ms', epochMs);
}

export function setNowSource(fn: () => number): void {
  nowFn = fn;
}

export interface GameTime {
  /** Days since the world began (0-based). */
  dayIndex: number;
  year: number;
  /** 1–12 */
  month: number;
  monthName: string;
  /** 1–28 */
  day: number;
  /** 0–23 */
  hour: number;
  minute: number;
  timeOfDay: TimeOfDay;
  season: Season;
  moon: 'full' | 'new' | 'waxing' | 'waning';
  tide: 'low' | 'high' | 'rising' | 'falling';
}

export function seasonOf(month: number): Season {
  // Yala: south-west monsoon (Vesak–Binara). Maha: north-east monsoon (Unduvap–Navam).
  if (month >= 5 && month <= 9) return 'yala';
  if (month === 12 || month <= 2) return 'maha';
  return month <= 4 ? 'inter1' : 'inter2';
}

export function timeOfDayOf(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 7) return 'dawn';
  if (hour >= 7 && hour < 18) return 'day';
  if (hour >= 18 && hour < 20) return 'dusk';
  return 'night';
}

export function gameTimeAt(totalMinutes: number): GameTime {
  const dayIndex = Math.floor(totalMinutes / MINUTES_PER_DAY);
  const minuteOfDay = ((totalMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  const dayOfYear = ((dayIndex % DAYS_PER_YEAR) + DAYS_PER_YEAR) % DAYS_PER_YEAR;
  const month = Math.floor(dayOfYear / DAYS_PER_MONTH) + 1;
  const day = (dayOfYear % DAYS_PER_MONTH) + 1;
  const moon = day === 14 ? 'full' : day === 28 ? 'new' : day < 14 ? 'waxing' : 'waning';
  // Two tides a day: a 12.4 hour cycle.
  const phase = ((totalMinutes / 60) % 12.4) / 12.4;
  const tide = phase < 0.2 ? 'high' : phase < 0.45 ? 'falling' : phase < 0.65 ? 'low' : phase < 0.9 ? 'rising' : 'high';
  return {
    dayIndex,
    year: START_YEAR + Math.floor(dayIndex / DAYS_PER_YEAR),
    month,
    monthName: MONTHS[month - 1],
    day,
    hour,
    minute,
    timeOfDay: timeOfDayOf(hour),
    season: seasonOf(month),
    moon,
    tide,
  };
}

export function gameTime(): GameTime {
  return gameTimeAt(gameMinutes());
}

/** Deterministic pseudo-random number in [0,1) from integers. */
function hash(a: number, b: number, c: number): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return ((h >>> 0) % 100000) / 100000;
}

const CLIMATE_INDEX: Record<Climate, number> = { wet: 1, dry: 2, hill: 3, coast: 4 };

/** Chance of rain (0–1) for a climate in a season. */
function rainChance(climate: Climate, season: Season): number {
  const table: Record<Climate, Record<Season, number>> = {
    wet: { yala: 0.55, maha: 0.2, inter1: 0.35, inter2: 0.45 },
    coast: { yala: 0.45, maha: 0.2, inter1: 0.25, inter2: 0.35 },
    hill: { yala: 0.6, maha: 0.3, inter1: 0.35, inter2: 0.45 },
    dry: { yala: 0.05, maha: 0.5, inter1: 0.12, inter2: 0.3 },
  };
  return table[climate][season];
}

/** Weather for a climate zone at a given moment. Changes in three-hour blocks. */
export function weatherAt(climate: Climate, totalMinutes: number): Weather {
  const t = gameTimeAt(totalMinutes);
  const block = Math.floor(totalMinutes / 180);
  const r = hash(block, CLIMATE_INDEX[climate], 7);
  const r2 = hash(block, CLIMATE_INDEX[climate], 13);
  const rain = rainChance(climate, t.season);
  if (r < rain) return r2 < 0.22 ? 'storm' : 'rain';
  if (climate === 'hill' && (t.hour < 8 || t.hour >= 18) && r2 < 0.6) return 'mist';
  if (climate === 'dry' && t.hour >= 11 && t.hour < 16 && r2 < 0.5) return 'heat';
  return r2 < 0.4 ? 'cloudy' : 'clear';
}

export function weatherNow(climate: Climate): Weather {
  return weatherAt(climate, gameMinutes());
}

const WEATHER_TEXT: Record<Weather, { day: string; night: string; dawn?: string; dusk?: string }> = {
  clear: {
    day: 'The sky is a hard, bright blue.', night: 'The stars are thick overhead.',
    dawn: 'The eastern sky is paling from grey to pearl.', dusk: 'The sun is going down red, and the whole sky is rose and gold.',
  },
  cloudy: {
    day: 'Heavy clouds drift in from the sea.', night: 'Cloud hides the stars.',
    dawn: 'A grey dawn is coming up under low cloud.', dusk: 'The clouds are lit from beneath, the colour of old copper.',
  },
  rain: { day: 'Warm rain falls steadily.', night: 'Rain drums down in the dark.', dusk: 'Rain falls steadily through the failing light.' },
  storm: { day: 'A monsoon storm lashes down; thunder rolls.', night: 'Lightning splits the night and rain comes in sheets.' },
  mist: { day: 'Cold mist hangs in the air.', night: 'Mist lies thick and cold.', dawn: 'Dawn mist lies white in every hollow.' },
  heat: {
    day: 'The air shimmers with dry heat.', night: 'The night air is warm and still.',
    dawn: 'The dawn air is already warm.', dusk: 'The heat is going out of the day at last.',
  },
};

export function weatherText(w: Weather, t: GameTime = gameTime()): string {
  const text = WEATHER_TEXT[w];
  if (t.timeOfDay === 'night') return text.night;
  return (t.timeOfDay === 'dawn' ? text.dawn : t.timeOfDay === 'dusk' ? text.dusk : undefined) ?? text.day;
}

export function clockText(t: GameTime = gameTime()): string {
  const h12 = t.hour % 12 === 0 ? 12 : t.hour % 12;
  const ampm = t.hour < 12 ? 'in the morning' : t.hour < 17 ? 'in the afternoon' : t.hour < 20 ? 'in the evening' : 'at night';
  const mm = String(t.minute).padStart(2, '0');
  return `${h12}:${mm} ${ampm}`;
}

export function dateText(t: GameTime = gameTime()): string {
  const suffix = t.day % 10 === 1 && t.day !== 11 ? 'st' : t.day % 10 === 2 && t.day !== 12 ? 'nd' : t.day % 10 === 3 && t.day !== 13 ? 'rd' : 'th';
  return `the ${t.day}${suffix} of ${t.monthName}, ${t.year}`;
}

export function seasonText(s: Season): string {
  return {
    yala: 'the Yala season — the south-west monsoon',
    maha: 'the Maha season — the north-east monsoon',
    inter1: 'the hot calm before the south-west monsoon',
    inter2: 'the turning of the monsoons',
  }[s];
}

export function moonText(t: GameTime = gameTime()): string {
  if (t.moon === 'full') return 'It is Poya — the full moon.';
  if (t.moon === 'new') return 'It is the dark of the moon.';
  return t.moon === 'waxing' ? 'The moon is waxing.' : 'The moon is waning.';
}

/** Real seconds for a span of game hours. */
export function gameHoursToSeconds(hours: number): number {
  return hours * 60 * config.secondsPerGameMinute;
}
