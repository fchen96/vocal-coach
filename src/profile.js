import { lessonsByLevel } from './content/lessons.js';

const legacyKey = 'melody.vocal-coach.v1';
const key = 'melody.vocal-coach.v2';

// Frozen v1 order. Never derive this mapping from the current lesson order.
const legacyIds = ['lagon', 'pop', 'diva'].map((prefix) =>
  Array.from({ length: 20 }, (_, i) => prefix + '-' + String(i + 1).padStart(2, '0')),
);

function decode(rows, legacy) {
  return lessonsByLevel.map((lessons, level) => {
    const row = Array.isArray(rows?.[level]) ? rows[level] : [];
    const ids = new Set(legacy ? row.map((index) => legacyIds[level]?.[index]) : row);
    return lessons.filter((lesson) => ids.has(lesson.id)).map((lesson) => lesson.index);
  });
}

function encode(rows) {
  return lessonsByLevel.map((lessons, level) =>
    [...new Set(rows[level])].map((index) => lessons[index]?.id).filter(Boolean),
  );
}
export const practiceBeats = { lent: 56, naturel: 70, vif: 88 };

export function loadProfile() {
  let saved,
    legacy = false;
  try {
    const current = localStorage.getItem(key);
    legacy = current === null;
    saved = JSON.parse(current ?? localStorage.getItem(legacyKey));
  } catch {
    // Storage blocked or malformed.
  }
  return {
    ...saved,
    level: [0, 1, 2].includes(saved?.level) ? saved.level : null,
    visits: Array.isArray(saved?.visits) ? saved.visits : [],
    sessions: Array.isArray(saved?.sessions) ? saved.sessions : [],
    commitment: saved?.commitment ?? null,
    goalWins: saved?.goalWins ?? 0,
    progress: decode(saved?.progress, legacy),
    skipped: decode(saved?.skipped, legacy),
    rate: saved?.rate ?? (saved?.voice === 'naturel' ? 'naturel' : 'lent'),
    tone: saved?.tone ?? 'neutre',
    read: saved?.read ?? false,
    tempo: saved?.tempo ?? 'naturel',
    rhythm: saved?.rhythm ?? 3,
    time: saved?.time ?? '18:30',
  };
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ ...profile, progress: encode(profile.progress), skipped: encode(profile.skipped) }),
    );
    return true;
  } catch {
    return false;
  }
}
