import { describe, expect, it } from 'vitest';
import { collides, comboMultiplier, dailySeed, gradeFor, insertScore, isPerfectRing, makeEntity, missionDone, MISSIONS, mulberry32, pointsFor, spawnKind, speedAt, type RunStats } from './game';

describe('combo + scoring', () => {
  it('multiplier steps every 5 streak, capped x6', () => {
    expect(comboMultiplier(0)).toBe(1); expect(comboMultiplier(4)).toBe(1);
    expect(comboMultiplier(5)).toBe(2); expect(comboMultiplier(25)).toBe(6); expect(comboMultiplier(99)).toBe(6);
  });
  it('points scale with combo; perfect ring beats ring beats orb', () => {
    expect(pointsFor('orb', 0)).toBe(100); expect(pointsFor('orb', 10)).toBe(300);
    expect(pointsFor('perfectRing', 0)).toBeGreaterThan(pointsFor('ring', 0));
  });
});
describe('seeded daily challenge', () => {
  it('same seed -> identical spawn sequence', () => {
    const a = mulberry32(42), b = mulberry32(42);
    const seqA = Array.from({ length: 20 }, (_, i) => makeEntity(i, a, i).kind);
    const seqB = Array.from({ length: 20 }, (_, i) => makeEntity(i, b, i).kind);
    expect(seqA).toEqual(seqB);
  });
  it('daily seed stable within a day, changes next day', () => {
    expect(dailySeed(new Date(2026, 11, 28, 9))).toBe(dailySeed(new Date(2026, 11, 28, 21)));
    expect(dailySeed(new Date(2026, 11, 28))).not.toBe(dailySeed(new Date(2026, 11, 29)));
  });
});
describe('difficulty ramp', () => {
  it('speed rises 1x -> 1.9x', () => { expect(speedAt(0)).toBe(1); expect(speedAt(60)).toBeCloseTo(1.9); expect(speedAt(999)).toBeCloseTo(1.9); });
  it('bugs get more common late in the round', () => {
    const count = (t: number) => { const r = mulberry32(7); return Array.from({ length: 2000 }, () => spawnKind(r, t)).filter(k => k === 'bug').length; };
    expect(count(60)).toBeGreaterThan(count(0));
  });
});
describe('collision', () => {
  const ring = { id: 1, kind: 'ring' as const, lane: 0, height: 0, z: 0, taken: false };
  it('ring hit + perfect centre detection', () => {
    expect(collides(ring, 0.2, 0)).toBe(true); expect(collides(ring, 0.6, 0)).toBe(false);
    expect(isPerfectRing(ring, 0.05, 0.05)).toBe(true); expect(isPerfectRing(ring, 0.25, 0)).toBe(false);
  });
  it('magnet widens orb pickup', () => {
    const orb = { ...ring, kind: 'orb' as const };
    expect(collides(orb, 0.45, 0)).toBe(false); expect(collides(orb, 0.45, 0, true)).toBe(true);
  });
});
describe('missions, leaderboard, grade', () => {
  const stats: RunStats = { orbs: 30, rings: 6, perfectRings: 3, bugsHit: 0, bestCombo: 16, powerups: 2 };
  it('missions evaluate from stats + score', () => {
    expect(MISSIONS.every(m => missionDone(m, stats, 16000))).toBe(true);
    expect(missionDone(MISSIONS[5], { ...stats, bugsHit: 1 }, 16000)).toBe(false);
  });
  it('leaderboard sorts desc and caps at 10', () => {
    const board = insertScore(Array.from({ length: 10 }, (_, i) => ({ name: 'P' + i, score: i * 100, date: '', daily: false })), { name: 'YOU', score: 5000, date: '', daily: true });
    expect(board).toHaveLength(10); expect(board[0].name).toBe('YOU');
  });
  it('grades by score band', () => { expect(gradeFor(21000)).toContain('S'); expect(gradeFor(100)).toContain('D'); });
});
