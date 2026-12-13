import {lessonsByLevel, programmesByLevel} from './content/lessons.js';

export const lessonPoints = 10;

export function nextLesson(profile, level) {
  return lessonsByLevel[level].find(lesson => !profile.progress[level].includes(lesson.index));
}

export function groupFor(level, lessonIndex) {
  return programmesByLevel[level].findIndex(group => group.lessons.some(lesson => lesson.index === lessonIndex));
}

export function earnedPoints(profile) {
  return profile.progress.reduce((sum, items) => sum + new Set(items).size * lessonPoints, 0);
}
