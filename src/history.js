import { stages } from './assets.js';
import { nextLesson } from './progress.js';
import { lessonsByLevel } from './content/lessons.js';
import { firstNote, objectives } from './content/first-note.js';

const titles = new Map(lessonsByLevel.flat().map((lesson) => [lesson.id, lesson.title]));
titles.set('first', firstNote.title);
for (const [id, exercise] of Object.entries(objectives)) titles.set(id, exercise.title);
const seconds = (ms) => (ms / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' s';

export function describe(report) {
  if (!report) return '';
  const duration = 'Écoute de ' + seconds(report.ms) + '. ';
  if (report.v < 5) return duration + 'Trop peu de son périodique pour estimer la hauteur.';
  const range =
    'Hauteurs détectées de ' +
    report.min +
    ' à ' +
    report.max +
    ' Hz sur ' +
    report.v +
    '/' +
    report.n +
    ' mesures. ';
  if (!report.hz) return duration + range + 'Motif libre, sans score de justesse.';
  return (
    duration +
    range +
    'Cible ' +
    report.hz +
    ' Hz, octaves équivalentes. ' +
    report.pct +
    ' % des hauteurs dans la cible (±38 cents). Écart absolu moyen de ' +
    report.err +
    ' cents. Meilleure tenue de ' +
    seconds(report.hold) +
    '.'
  );
}

export function coachReview(sessions) {
  const latest = sessions.findLast((s) => s.report);
  if (!latest) return 'Termine un exercice au micro pour obtenir ton premier bilan.';
  const { exercise, report } = latest;
  const summary = (titles.get(exercise) ?? 'Exercice') + ' — ' + describe(report);
  if (report.v < 5) return summary + ' Réessaie dans un endroit calme.';
  if (!report.hz) return summary + ' Essaie une note tenue pour mesurer ta justesse.';
  const prior = sessions.findLast(
    (s) => s !== latest && s.exercise === exercise && s.report?.hz === report.hz && s.report.v >= 5,
  );
  const delta = prior ? report.pct - prior.report.pct : null;
  const comparison = prior
    ? ' Évolution depuis le dernier essai comparable : ' +
      (delta > 0 ? '+' : '') +
      delta +
      ' points de pourcentage.'
    : '';
  return (
    summary +
    comparison +
    (report.pct < 70
      ? ' Réécoute la référence puis fredonne doucement.'
      : ' Essaie de tenir la note une seconde de plus, sans forcer.')
  );
}

// Retain the latest supported request only. An offer never updates lesson progress.
export function rememberOffer(profile, goal) {
  if (Object.hasOwn(objectives, goal)) profile.lastOffer = goal;
}

export function journeySummary(profile) {
  const { level, progress, lastOffer, voiceGoal } = profile;
  const lines = [];
  if (objectives[voiceGoal]?.label) lines.push('Objectif choisi — ' + objectives[voiceGoal].label + '.');
  if (objectives[lastOffer]?.title) {
    const offer = objectives[lastOffer];
    lines.push('Dernier besoin évoqué — ' + offer.label + '. Melody a proposé « ' + offer.title + ' ».');
  }
  if (level == null) lines.push('Niveau à déterminer avec le diagnostic.');
  else {
    const next = nextLesson(profile, level);
    lines.push(
      stages[level].name +
        ' · ' +
        progress[level].length +
        '/' +
        lessonsByLevel[level].length +
        ' leçons terminées.',
    );
    lines.push(
      next ? 'Prochaine étape — ' + next.title + '.' : 'Toutes les leçons de ce niveau sont terminées.',
    );
  }
  return lines.join(' ');
}

export function personalReview(profile) {
  return journeySummary(profile) + ' ' + coachReview(profile.sessions);
}

export function historyText(sessions) {
  return sessions
    .filter((s) => titles.has(s.exercise))
    .map((s) => {
      const goal = objectives[s.exercise]?.label;
      const label = (goal ? goal + ' · ' : '') + titles.get(s.exercise);
      return (
        new Date(s.at).toISOString() +
        ' · ' +
        label +
        ' · ' +
        (s.report ? describe(s.report) : 'Pratique sans mesure vocale.')
      );
    })
    .join('\n');
}

export function exportText(profile) {
  const completed = lessonsByLevel.flatMap((lessons, level) => {
    const done = lessons.filter((l) => profile.progress[level].includes(l.index));
    return done.length
      ? [stages[level].name + ' — Leçons terminées : ' + done.map((l) => l.title).join(', ') + '.']
      : [];
  });
  return [journeySummary(profile), ...completed, historyText(profile.sessions)].filter(Boolean).join('\n');
}

export function showHistory(root, profile) {
  root.querySelector('#review').textContent = personalReview(profile);
  const button = root.querySelector('#export-history');
  button.onclick = () => {
    const file = new Blob([exportText(profile)], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'melody-bilans.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  };
}
