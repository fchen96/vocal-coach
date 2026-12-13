import { illustration, stages } from '../assets.js';
import { lessonsByLevel, programmesByLevel } from '../content/lessons.js';
import { earnedPoints, groupFor, nextLesson } from '../progress.js';
import { icon } from '../icons.js';

const states = {
  done: ['Terminée · À rejouer', 'check'],
  current: ['Disponible', 'note'],
  skipped: ['À reprendre', 'replay'],
  locked: ['À débloquer', 'lock']
};

export function showJourney(root, profile, {level, selectedMap, onSelect}) {
  const stage = stages[level];
  const done = profile.progress[level];
  const skipped = profile.skipped[level];
  const next = nextLesson(profile, level);
  const groups = programmesByLevel[level];
  const latest = next ? Math.max(groupFor(level, next.index), ...[...done, ...skipped].map(index => groupFor(level, index))) : groups.length - 1;
  const currentMap = next ? groupFor(level, next.index) : latest;
  const map = selectedMap === null ? currentMap : Math.min(latest, Math.max(0, selectedMap));
  const group = groups[map];
  const count = group.lessons.length;
  const passed = group.lessons.filter(lesson => done.includes(lesson.index)).length;
  root.innerHTML = `<section class="journey theme-${stage.theme}">
    <header class="v3-intro journey-intro"><div><p class="eyebrow">${stage.name}</p><h1>Mon parcours</h1><p>${stage.focus}.</p></div>
      <div class="journey-score"><span><strong>${done.length} / ${lessonsByLevel[level].length}</strong> Leçons</span><span><strong>${earnedPoints(profile)}</strong> Points</span></div></header>
    <div class="journey-layout">
      <section class="surface map-surface" aria-labelledby="map-title">
        <header class="map-head">
          <button type="button" class="map-arrow" id="previous-map" aria-label="Carte précédente" ${map === 0 ? 'disabled' : ''}>${icon('back')}</button>
          <div><p>Carte ${map + 1} sur ${groups.length}</p><h2 id="map-title">${group.title}</h2></div>
          <button type="button" class="map-arrow" id="next-map" aria-label="Carte suivante" ${map === latest ? 'disabled' : ''}>${icon('next')}</button>
        </header>
        <div class="map-meter"><progress value="${passed}" max="${count}" aria-label="Leçons terminées sur cette carte"></progress><span>${passed} / ${count}</span></div>
        <ol class="journey-list">${group.lessons.map(lesson => {
          const state = done.includes(lesson.index) ? 'done' : lesson.index === next?.index ? 'current' : skipped.includes(lesson.index) ? 'skipped' : 'locked';
          const [label, glyph] = states[state];
          const body = `<span class="node-dot">${icon(glyph)}</span><span><strong>${lesson.title}</strong><small>${label}</small></span>`;
          const row = state === 'locked' ? `<div class="path-node">${body}</div>`
            : `<a class="path-node" href="#lecon/${lesson.index}" ${state === 'current' ? 'aria-current="step"' : ''}>${body}${icon('chevron')}</a>`;
          return `<li class="is-${state}">${row}</li>`;
        }).join('')}</ol>
      </section>
      <aside class="surface journey-coach"><div>${illustration(level,'idle')}</div><h2>${stage.name}</h2><p>${stage.focus}.</p></aside>
    </div>
  </section>`;
  root.querySelector('#previous-map').onclick = () => onSelect(map - 1);
  root.querySelector('#next-map').onclick = () => onSelect(map + 1);
}
