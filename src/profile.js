const key = 'melody.vocal-coach.v1';
export const practiceBeats = { lent: 56, naturel: 70, vif: 88 };

export function loadProfile() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  return {
    ...saved,
    level: [0,1,2].includes(saved?.level) ? saved.level : null,
    visits: Array.isArray(saved?.visits) ? saved.visits : [],
    sessions: Array.isArray(saved?.sessions) ? saved.sessions : [],
    commitment: saved?.commitment ?? null,
    goalWins: saved?.goalWins ?? 0,
    progress: saved?.progress ?? [[],[],[]],
    skipped: saved?.skipped ?? [[],[],[]],
    rate: saved?.rate ?? (saved?.voice === 'naturel' ? 'naturel' : 'lent'),
    tone: saved?.tone ?? 'neutre',
    read: saved?.read ?? false,
    tempo: saved?.tempo ?? 'naturel',
    rhythm: saved?.rhythm ?? 3,
    time: saved?.time ?? '18:30'
  };
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(key, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}
