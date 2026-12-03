/** Shared contract between server, client and tools/bank. Change it deliberately. */
export type ChartKind = 'line' | 'bar' | 'pie';
export const ROUNDS: readonly ChartKind[] = ['line', 'bar', 'pie'];
export const MAX_SCORE: Record<ChartKind, number> = { line: 40, bar: 30, pie: 30 };

type ChartBase = {
  id: string;
  title: string;
  unit: string;
  /** Credit line shown under the chart, e.g. "World Bank, CC BY 4.0". */
  source: string;
  sourceUrl: string;
  license: string;
  tags: string[];
};

/** A full chart as stored in the bank. Never sent to the client before lock. */
export type LineChart = ChartBase & {
  kind: 'line';
  labels: string[];
  values: number[];
  /** Allowed numbers of visible points; the day cycle picks one. */
  cuts: number[];
  yMin: number;
  yMax: number;
};
export type BarChart = ChartBase & {
  kind: 'bar';
  labels: string[];
  values: number[];
  /** Allowed sets of hidden bar indexes; the day cycle picks one. */
  hiddenSets: number[][];
  yMin: number;
  yMax: number;
};
/** values are shares that sum to 100. */
export type PieChart = ChartBase & { kind: 'pie'; labels: string[]; values: number[] };
export type Chart = LineChart | BarChart | PieChart;

/** What the client may see. Hidden values are null; a pie has no values. */
export type PublicChart = ChartBase & {
  kind: ChartKind;
  labels: string[];
  values: (number | null)[];
  hidden: number[];
  yMin: number;
  yMax: number;
};

export type RoundResult = {
  round: ChartKind;
  score: number;
  max: number;
  /** The player's answer for the hidden indexes, in chart order. */
  answer: number[];
  /** The real values for the hidden indexes, in the same order. */
  truth: number[];
  /** Mean answer of everyone who locked, or null below 10 players. */
  crowd: { players: number; mean: number[] } | null;
};

export type DayResponse = {
  day: number;
  charts: PublicChart[];
  rounds: RoundResult[];
  loggedIn: boolean;
  streak: number;
  players: number;
  /** The player already posted this day's score as a comment. */
  shared: boolean;
  /** Non-null once all three rounds are locked. */
  summary: DaySummary | null;
  /** A later day has been posted: nothing can be played, the charts come complete. */
  closed?: boolean;
  /** On a closed day, the hidden values of each chart, in chart order. */
  answers?: Partial<Record<ChartKind, number[]>>;
  /** The logged-in player's last 30 days; null when logged out. Always sent by the server. */
  recent?: RecentStats | null;
};
/**
 * A player's own numbers over the last 30 days (by day number), kept in one key that
 * expires 30 days after the last finished day. Includes archive days played.
 */
export type RecentStats = {
  /** Days finished in the last 30 days. */
  days: number;
  /** Best total in the last 30 days, or null with no finished day. */
  best: number | null;
  /** Mean total in the last 30 days, rounded, or null with no finished day. */
  average: number | null;
  /** Longest streak reached; forgotten after 30 days without a finished day. */
  bestStreak: number;
};
export type DaySummary = {
  total: number;
  /** Percent of players this score beats, or null below 10 players. */
  beats: number | null;
  players: number;
  streak: number;
};
export type LockRequest = { round: ChartKind; answer: number[] };
export type LockResponse = { result: RoundResult; summary: DaySummary | null };
export type LeaderboardRow = {
  rank: number;
  username: string;
  score: number;
  /** The player's streak when they finished this day; 0 when it didn't count. */
  streak?: number;
  /**
   * Snoovatar image URL (https) for the top 10 rows; null for other rows, users without
   * one, or a failed lookup. Always sent by the server.
   */
  avatarUrl?: string | null;
};
export type LeaderboardResponse = { day: number; rows: LeaderboardRow[]; me: LeaderboardRow | null };
/** A past daily post; score is null until the player finished that day. */
export type PreviousDay = { day: number; url: string; score: number | null };
export type PreviousResponse = { days: PreviousDay[] };
export type SplashResponse = {
  day: number;
  players: number;
  streak: number;
  played: boolean;
  /** The player's total today, once played. */
  total?: number | null;
  /** Today's three charts in round order: kind and title only, nothing hidden. */
  charts: { kind: ChartKind; title: string }[];
  /** A later day has been posted; this post only shows the answers. */
  closed?: boolean;
  /** A post from before the day count restarted. */
  retired?: boolean;
};
export type ShareResponse = { ok: boolean };
export type ErrorResponse = { status: 'error'; message: string };
