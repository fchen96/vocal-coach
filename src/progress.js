import {lessonsByLevel, programmesByLevel} from './content/lessons.js';

export const lessonPoints = 10;

export function nextLesson(profile, level, includeSkipped = true) {
  const done = profile.progress[level];
  const skipped = profile.skipped[level];
  const remaining = lessonsByLevel[level].filter(lesson => !done.includes(lesson.index));
  return remaining.find(lesson => !skipped.includes(lesson.index)) ?? (includeSkipped ? remaining[0] : undefined);
}

export function groupFor(level, lessonIndex) {
  return programmesByLevel[level].findIndex(group => group.lessons.some(lesson => lesson.index === lessonIndex));
}

export function earnedPoints(profile) {
  return profile.progress.reduce((sum, items) => sum + new Set(items).size * lessonPoints, 0);
}
