import { expect, test } from 'vitest';
import { startAnalysis } from '../src/audio/analysis.js';
import { coachReview, historyText, describe, rememberOffer, exportText } from '../src/history.js';

function analyze(notes, target = 196) {
  const run = startAnalysis(target, 0);
  notes.forEach((hz, i) => run.sample(hz, i * 70));
  return run.finish(notes.length * 70);
}
test('bounded report, octave equivalence, silence breaks hold', () => {
  const report = analyze([196, 392, 196, null, 196, 220]);
  expect(report).toMatchObject({ ms: 420, n: 6, v: 5, hold: 140, pct: 80, min: 196, max: 392 });
  expect(JSON.stringify(analyze(Array(850).fill(196))).length).toBeLessThan(140);
});
test('no target score for motifs or weak evidence', () => {
  expect(analyze([196, 196, null])).not.toHaveProperty('pct');
  expect(describe(analyze([196, 196, null]))).toContain('Trop peu');
  expect(analyze([196, 220, 440, 440, 392], null)).not.toHaveProperty('pct');
});
test('compare only identical exercises and targets, skip legacy sessions', () => {
  const item = { at: 0, exercise: 'first', report: analyze([196, 196, 196, 196, 220]) };
  const sessions = [
    { at: 0 },
    item,
    { ...item, exercise: 'justesse', report: analyze(Array(5).fill(220)) },
    { ...item, report: analyze(Array(5).fill(196), 175) },
    { ...item, report: analyze(Array(5).fill(196)) },
  ];
  expect(coachReview(sessions)).toContain('+20 points');
  expect(historyText(sessions).split('\n')).toHaveLength(4);
  expect(historyText(sessions)).toContain('Retrouver une note');
});

test('a coach offer cannot validate a lesson or level', () => {
  const p = { sessions: [], progress: [[], [], []], level: null };
  rememberOffer(p, 'justesse');
  rememberOffer(p, 'private raw chat');
  expect(exportText(p)).toContain('Tenir une note stable');
  expect(exportText(p)).toContain('Niveau à déterminer');
  expect(JSON.stringify(p)).not.toContain('private');
  p.level = 0;
  expect(exportText(p)).toContain('0/20');
  p.progress[0].push(0);
  expect(exportText(p)).toContain('1/20');
  expect(exportText(p)).toContain('Leçons terminées : Trouver ses appuis');
  expect(exportText(p)).toContain('Prochaine étape — Relâcher la mâchoire');
});
