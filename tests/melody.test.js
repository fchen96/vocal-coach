import { afterEach, expect, test, vi } from 'vitest';
import { levelFromAnswers } from '../src/content/diagnostic.js';
import { lessonsByLevel } from '../src/content/lessons.js';
import { loadProfile, saveProfile } from '../src/profile.js';
import { nextLesson, earnedPoints } from '../src/progress.js';
import { commitGoal, recordSession, streak } from '../src/activity.js';
import { pitchHz } from '../src/audio/pitch.js';
import { scrubEvent } from '../src/monitoring.js';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test.each([
  [0, 0],
  [7, 0],
  [8, 1],
  [14, 1],
  [15, 2],
  [21, 2],
])('diagnostic %i', (score, level) => {
  const answers = Array.from({ length: 7 }, (_, i) => Math.min(3, Math.max(0, score - i * 3)));
  expect(levelFromAnswers(answers)).toBe(level);
});

test('60 permanent unique IDs', () => {
  const ids = lessonsByLevel.flat().map((l) => l.id);
  expect(ids).toHaveLength(60);
  expect(new Set(ids).size).toBe(60);
  ids.forEach((id) => expect(id).toMatch(/^(lagon|pop|diva)-\d{2}$/));
});

test('v1 migration, points, replay and v2 reload', () => {
  const data = new Map();
  vi.stubGlobal('localStorage', { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) });
  const prefix = 'melody.vocal-coach.';
  const old = JSON.stringify({
    progress: [[0, 0], [1], [19]],
    skipped: [[2], [], []],
    level: 1,
    goalWins: 2,
  });
  data.set(prefix + 'v1', old);
  const p = loadProfile();
  expect(earnedPoints(p)).toBe(30);
  expect(nextLesson(p, 0).index).toBe(1);
  expect(saveProfile(p)).toBe(true);
  expect(data.get(prefix + 'v1')).toBe(old);
  expect(JSON.parse(data.get(prefix + 'v2'))).toMatchObject({
    progress: [['lagon-01'], ['pop-02'], ['diva-20']],
    skipped: [['lagon-03'], [], []],
  });
  expect(loadProfile()).toEqual(p);
});

test('streak and goal awarded once', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 1, 1, 12));
  const p = loadProfile();
  commitGoal(p, 'days', 2);
  recordSession(p);
  recordSession(p);
  expect(streak(p)).toBe(1);
  vi.setSystemTime(new Date(2026, 1, 2, 12));
  recordSession(p);
  recordSession(p);
  expect(p.goalWins).toBe(1);
});

test.each([44100, 48000])('silence and 440 Hz at %i', (rate) => {
  expect(pitchHz(new Float32Array(4096), rate)).toBeNull();
  const wave = Float32Array.from({ length: 4096 }, (_, i) => Math.sin((2 * Math.PI * 440 * i) / rate));
  expect(Math.abs(pitchHz(wave, rate) - 440)).toBeLessThan(1);
});

test('Sentry strips personal data', () => {
  const event = {
    user: { email: 'private' },
    breadcrumbs: ['private'],
    exception: {
      values: [
        {
          type: 'TypeError',
          value: 'private',
          stacktrace: { frames: [{ filename: 'https://private/app.js?private' }] },
        },
      ],
    },
  };
  expect(JSON.stringify(scrubEvent(event))).not.toContain('private');
  expect(scrubEvent({ message: 'private' })).toBeNull();
});

test('v2 follows a lesson when the catalogue order changes', () => {
  const row = lessonsByLevel[0];
  const [a, b] = row;
  const saved = JSON.stringify({ progress: [['lagon-01']], skipped: [['lagon-02']] });
  vi.stubGlobal('localStorage', { getItem: () => saved });
  try {
    row.splice(0, 2, { ...b, index: 0 }, { ...a, index: 1 });
    const p = loadProfile();
    expect(p.progress[0]).toEqual([1]);
    expect(p.skipped[0]).toEqual([0]);
  } finally {
    row.splice(0, 2, a, b);
  }
});
