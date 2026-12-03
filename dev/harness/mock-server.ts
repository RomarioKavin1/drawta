/**
 * Mock of the server: answers /api/* by replacing window.fetch. Scoring is the real
 * src/shared/scoring.ts. Kept in localStorage so a reload resumes, like Redis would.
 * Differs from the real server: one player, one day, invented crowd and leaderboard.
 */
import { hiddenIndexes, hiddenTruth, score } from '../../src/shared/scoring';
import {
  MAX_SCORE,
  ROUNDS,
  type Chart,
  type DayResponse,
  type DaySummary,
  type LeaderboardResponse,
  type LockRequest,
  type LockResponse,
  type PreviousResponse,
  type PublicChart,
  type RoundResult,
  type ShareResponse,
  type SplashResponse,
} from '../../src/shared/types';
import { charts } from './fixtures';

const KEY = 'drawta-harness';
const DAY = 7;

/** `rounds` holds locked rounds; the rest are switches on the harness page. */
export type World = { rounds: RoundResult[]; loggedOut: boolean; offline: boolean; crowd: boolean; closed: boolean };
const fresh: World = { rounds: [], loggedOut: false, offline: false, crowd: true, closed: false };

export const readWorld = (): World => ({ ...fresh, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') });
export const changeWorld = (change: Partial<World>): void =>
  localStorage.setItem(KEY, JSON.stringify({ ...readWorld(), ...change }));
export const resetWorld = (): void => localStorage.clear();

const publicChart = (chart: Chart): PublicChart => {
  const hidden = hiddenIndexes(chart, 0);
  const { id, title, unit, source, sourceUrl, license, tags, kind, labels } = chart;
  return {
    id, title, unit, source, sourceUrl, license, tags, kind, labels, hidden,
    values: chart.values.map((v, i) => (hidden.includes(i) ? null : v)),
    yMin: chart.kind === 'pie' ? 0 : chart.yMin,
    yMax: chart.kind === 'pie' ? 100 : chart.yMax,
  };
};

const summaryOf = (world: World): DaySummary | null =>
  world.rounds.length < ROUNDS.length
    ? null
    : {
        total: world.rounds.reduce((s, r) => s + r.score, 0),
        beats: world.crowd ? 64 : null,
        players: world.crowd ? 25 : 1,
        streak: 3,
      };

const reply = (body: unknown, status = 200): Response => new Response(JSON.stringify(body), { status });
const refuse = (message: string, status: number): Response => reply({ status: 'error', message }, status);

const lock = (world: World, { round, answer }: LockRequest): Response => {
  const chart = charts.find((c) => c.kind === round);
  if (!chart) return refuse('Unknown round', 400);
  const hidden = hiddenIndexes(chart, 0);
  if (answer.length !== hidden.length || !answer.every(Number.isFinite)) return refuse('Bad answer', 400);
  if (world.rounds.some((r) => r.round === round)) return refuse('Already locked', 409);
  const truth = hiddenTruth(chart, hidden);
  const result: RoundResult = {
    round, answer, truth,
    score: score(chart, hidden, answer),
    max: MAX_SCORE[round],
    crowd: world.crowd ? { players: 25, mean: truth.map((v, i) => v + (i % 2 ? 3 : -3)) } : null,
  };
  const rounds = [...world.rounds, result];
  // Logged out: scored, not saved.
  if (!world.loggedOut) changeWorld({ rounds });
  const body: LockResponse = { result, summary: summaryOf({ ...world, rounds: world.loggedOut ? [] : rounds }) };
  return reply(body);
};

const handle = (path: string, body: string): Response => {
  const world = readWorld();
  if (world.loggedOut) world.rounds = [];
  switch (path) {
    case '/api/splash': {
      const out: SplashResponse = { day: DAY, players: 24, streak: 3, played: world.rounds.length === ROUNDS.length, total: world.rounds.length === ROUNDS.length ? world.rounds.reduce((s, r) => s + r.score, 0) : null, charts: charts.map(({ kind, title }) => ({ kind, title })), closed: world.closed };
      return reply(out);
    }
    case '/api/day': {
      const out: DayResponse = {
        day: DAY, charts: charts.map(publicChart), rounds: world.rounds,
        loggedIn: !world.loggedOut, streak: world.loggedOut ? 0 : 3, players: 24, shared: false, summary: summaryOf(world),
        recent: world.loggedOut ? null : { days: 6, best: 81, average: 58, bestStreak: 4 },
        closed: world.closed,
        answers: world.closed ? Object.fromEntries(charts.map((c) => [c.kind, hiddenTruth(c, hiddenIndexes(c, 0))])) : undefined,
      };
      return reply(out);
    }
    case '/api/lock':
      return lock(world, JSON.parse(body));
    case '/api/share': {
      const out: ShareResponse = { ok: true };
      return reply(out);
    }
    case '/api/previous': {
      const out: PreviousResponse = {
        days: [
          { day: DAY - 1, url: 'https://example.com/6', score: 71 },
          { day: DAY - 2, url: 'https://example.com/5', score: null },
        ],
      };
      return reply(out);
    }
    case '/api/leaderboard': {
      const me = summaryOf(world);
      const out: LeaderboardResponse = {
        day: DAY,
        rows: [
          { rank: 1, username: 'fixture_player_1', score: 91 },
          { rank: 2, username: 'fixture_player_2', score: 84 },
        ],
        me: me ? { rank: 3, username: 'harness_player', score: me.total } : null,
      };
      return reply(out);
    }
    default:
      return refuse('Not found', 404);
  }
};

const realFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const path = typeof input === 'string' ? input : '';
  if (!path.startsWith('/api/')) return realFetch(input, init);
  await new Promise((r) => setTimeout(r, 150));
  if (readWorld().offline) throw new TypeError('Harness: offline');
  return handle(path, typeof init?.body === 'string' ? init.body : '');
};
