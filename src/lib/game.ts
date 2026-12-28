// Sky Rush core game logic — pure, unit-tested, no DOM.
export type EntityKind = 'orb' | 'ring' | 'bug' | 'magnet' | 'shield' | 'slowmo';
export interface Entity { id: number; kind: EntityKind; lane: number; height: number; z: number; taken: boolean }
export interface RunStats { orbs: number; rings: number; perfectRings: number; bugsHit: number; bestCombo: number; powerups: number }

export const ROUND_SECONDS = 60;
export const BASE_POINTS: Record<string, number> = { orb: 100, ring: 250, perfectRing: 400 };

/** Deterministic RNG so the daily challenge is identical for every fan. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function dailySeed(date = new Date()): number {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let h = 2166136261;
  for (const c of key) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** Combo multiplier: x1 at 0-4 streak, +1 every 5, capped at x6. */
export function comboMultiplier(streak: number): number {
  return Math.min(6, 1 + Math.floor(Math.max(0, streak) / 5));
}
export function pointsFor(kind: 'orb' | 'ring' | 'perfectRing', streak: number): number {
  return BASE_POINTS[kind] * comboMultiplier(streak);
}
/** Speed ramps from 1x to 1.9x across the round. */
export function speedAt(elapsedSeconds: number): number {
  return 1 + 0.9 * Math.min(1, Math.max(0, elapsedSeconds) / ROUND_SECONDS);
}
/** Spawn mix shifts harder over time: more bugs late, rings stay rare and valuable. */
export function spawnKind(rng: () => number, elapsedSeconds: number): EntityKind {
  const late = Math.min(1, elapsedSeconds / ROUND_SECONDS);
  const roll = rng();
  const bugShare = 0.16 + 0.14 * late;
  if (roll < bugShare) return 'bug';
  if (roll < bugShare + 0.14) return 'ring';
  if (roll < bugShare + 0.20) return (['magnet', 'shield', 'slowmo'] as const)[Math.floor(rng() * 3)];
  return 'orb';
}
export function makeEntity(id: number, rng: () => number, elapsedSeconds: number): Entity {
  return { id, kind: spawnKind(rng, elapsedSeconds), lane: rng() * 2 - 1, height: rng() * 1.4 - 0.7, z: 1, taken: false };
}
/** Collision in lane/height space when the entity reaches the player plane. */
export function collides(e: Entity, px: number, py: number, magnet = false): boolean {
  const r = e.kind === 'ring' ? 0.34 : magnet && e.kind === 'orb' ? 0.55 : 0.30;
  return Math.abs(e.lane - px) < r && Math.abs(e.height - py) < r;
}
export function isPerfectRing(e: Entity, px: number, py: number): boolean {
  return e.kind === 'ring' && Math.hypot(e.lane - px, e.height - py) < 0.13;
}
export interface Mission { id: string; label: string; target: number; metric: keyof RunStats | 'score' }
export const MISSIONS: Mission[] = [
  { id: 'orbs25', label: 'Collect 25 energy orbs', target: 25, metric: 'orbs' },
  { id: 'rings5', label: 'Thread 5 target rings', target: 5, metric: 'rings' },
  { id: 'perfect3', label: 'Hit 3 perfect rings', target: 3, metric: 'perfectRings' },
  { id: 'combo15', label: 'Reach a 15x combo streak', target: 15, metric: 'bestCombo' },
  { id: 'score15k', label: 'Score 15,000 in one run', target: 15000, metric: 'score' },
  { id: 'clean', label: 'Finish with zero bug hits', target: 0, metric: 'bugsHit' },
];
export function missionDone(m: Mission, stats: RunStats, score: number): boolean {
  if (m.id === 'clean') return stats.bugsHit === 0 && score > 0;
  const v = m.metric === 'score' ? score : stats[m.metric as keyof RunStats];
  return v >= m.target;
}
export interface ScoreEntry { name: string; score: number; date: string; daily: boolean }
export function insertScore(board: ScoreEntry[], entry: ScoreEntry, limit = 10): ScoreEntry[] {
  return [...board, entry].sort((a, b) => b.score - a.score).slice(0, limit);
}
export function gradeFor(score: number): string {
  if (score >= 20000) return 'S — Sky Legend';
  if (score >= 14000) return 'A — Arena Ace';
  if (score >= 9000) return 'B — Cloud Runner';
  if (score >= 5000) return 'C — Rising Fan';
  return 'D — Warming Up';
}
