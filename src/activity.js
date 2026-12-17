function day(date = new Date()) {
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function trackVisit(profile) {
  const today = day();
  if (profile.visits.includes(today)) return false;
  profile.visits.push(today);
  return true;
}

function relativeDay(offset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - offset);
  return date;
}

export function practiceWeek(profile) {
  const days = new Set(profile.sessions.map(session => session.day));
  return Array.from({ length: 7 }, (_, index) => {
    const date = relativeDay(6 - index);
    return { date, practiced: days.has(day(date)), today: index === 6 };
  });
}

export function streak(profile, since = '') {
  const days = new Set(profile.sessions.map(session => session.day));
  const start = days.has(day()) ? 0 : 1;
  let length = 0;
  while (true) {
    const previous = day(relativeDay(start + length));
    if (previous < since || !days.has(previous)) return length;
    length++;
  }
}

export function goalCount(profile) {
  const goal = profile.commitment;
  if (!goal) return 0;
  if (goal.earned) return goal.target;
  return goal.type === 'days' ? streak(profile, goal.day)
    : goal.startSessionCount === undefined
      ? profile.sessions.filter(session => session.at >= goal.at).length
      : Math.max(0, profile.sessions.length - goal.startSessionCount);
}

export function commitGoal(profile, type, target) {
  const now = new Date();
  profile.commitment = { type, target, at: now.getTime(), day: day(now), startSessionCount: profile.sessions.length, earned: false };
}

export function recordSession(profile, exercise, report) {
  const today = day();
  const newDay = !profile.sessions.some(session => session.day === today);
  profile.sessions.push({ day: today, at: Date.now(), exercise, report: report ?? undefined });
  const goal = profile.commitment;
  const goalWin = Boolean(goal && !goal.earned && goalCount(profile) >= goal.target);
  if (goalWin) {
    goal.earned = true;
    profile.goalWins++;
  }
  return { newDay, goalWin };
}
