import {portrait, stages} from '../assets.js';
import {programmesByLevel} from '../content/lessons.js';
import {earnedPoints, groupFor, nextLesson} from '../progress.js';

const anchorPoints = [50, 29, 42, 69, 72, 47, 28, 54];
const symbols = {done: '✓', current: '♪', skipped: '↻', locked: '·'};
const labels = {done: 'terminée', current: 'à faire', skipped: 'à reprendre', locked: 'à venir'};

function trailPoint(index, count) {
  return [anchorPoints[index], 9 + index * 80 / Math.max(1, count - 1)];
}

export function showJourney(root, profile, {level, selectedMap, fromLesson, onSelect}) {
  const stage = stages[level];
  const done = profile.progress[level];
  const skipped = profile.skipped[level];
  const next = nextLesson(profile, level);
  const untouched = nextLesson(profile, level, false);
  const groups = programmesByLevel[level];
  const latest = untouched ? groupFor(level, untouched.index) : groups.length - 1;
  const currentMap = next ? groupFor(level, next.index) : latest;
  const map = selectedMap === null ? currentMap : Math.min(latest, Math.max(0, selectedMap));
  const group = groups[map];
  const count = group.lessons.length;
  const passed = group.lessons.filter(lesson => done.includes(lesson.index)).length;
  const from = group.lessons.findIndex(lesson => lesson.index === fromLesson);
  const points = group.lessons.map((_, index) => trailPoint(index, count));
  const outline = points.map(([x, y]) => `${x - .85}% ${y}%`)
    .concat([...points].reverse().map(([x, y]) => `${x + .85}% ${y}%`)).join(', ');

  root.innerHTML = `
    <section class="journey theme-${stage.theme}">
      <header class="journey-head">
        <div><p class="eyebrow">${stage.name}</p><h1 class="page-title">Mon parcours</h1></div>
        <div class="journey-score"><span><strong>${done.length} / 20</strong> Leçons</span><span><strong>${earnedPoints(profile)}</strong> Points</span></div>
      </header>
      <section class="map-surface surface" aria-labelledby="map-title">
        <header class="map-head">
          <button type="button" class="map-arrow" id="previous-map" aria-label="Carte précédente" ${map === 0 ? 'disabled' : ''}>‹</button>
          <div><p>Carte ${map + 1} sur ${groups.length}</p><h2 id="map-title">${group.title}</h2></div>
          <button type="button" class="map-arrow" id="next-map" aria-label="Carte suivante" ${map === latest ? 'disabled' : ''}>›</button>
        </header>
        <div class="map-meter"><progress value="${passed}" max="${count}" aria-label="Leçons terminées sur cette carte"></progress><span>${passed} / ${count}</span></div>
        <ol class="map-field" style="--steps:${count}">
          <li class="map-trail" aria-hidden="true" style="clip-path:polygon(${outline})"></li>
          ${group.lessons.map((lesson, index) => {
            const status = done.includes(lesson.index) ? 'done' : lesson.index === next?.index ? 'current' : skipped.includes(lesson.index) ? 'skipped' : 'locked';
            const [x, y] = points[index];
            const label = `Leçon ${lesson.index + 1}, ${labels[status]}`;
            const node = status === 'locked'
              ? `<span class="map-node" aria-label="${label}">${symbols[status]}</span>`
              : `<a class="map-node" href="#lecon/${lesson.index}" ${status === 'current' ? 'aria-current="step"' : ''} aria-label="${label}">${symbols[status]}</a>`;
            return `<li class="map-stop is-${status}" style="--x:${x}%;--y:${y}%">${node}${status === 'current' ? `<span class="map-pointer" aria-hidden="true"><img src="${portrait(level)}" alt="" width="55" height="55"></span>` : ''}</li>`;
          }).join('')}
        </ol>
        <footer class="map-footer">
          ${group.lessons.some(lesson => skipped.includes(lesson.index)) ? '<small>↻ Leçon à reprendre</small>' : ''}
          <span class="map-dots" aria-hidden="true">${groups.map((_, index) => `<i ${index === map ? 'class="active"' : ''}></i>`).join('')}</span>
        </footer>
      </section>
    </section>`;

  root.querySelector('#previous-map').onclick = () => onSelect(map - 1);
  root.querySelector('#next-map').onclick = () => onSelect(map + 1);
  const pointer = root.querySelector('.map-pointer');
  if (!pointer || !pointer.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const destination = group.lessons.findIndex(lesson => lesson.index === next.index);
  if (from >= 0 && from !== destination) {
    const field = root.querySelector('.map-field').getBoundingClientRect();
    const [oldX, oldY] = points[from];
    const [newX, newY] = points[destination];
    const x = (oldX - newX) / 100 * field.width;
    const y = (oldY - newY) / 100 * field.height;
    pointer.animate([
      {transform: `translate(${x}px, ${y}px) scale(.9)`},
      {transform: `translate(${x * .35}px, ${y * .35 - 12}px) scale(1.05)`},
      {transform: 'none'}
    ], {duration: 750, easing: 'cubic-bezier(.27,.65,.36,1)'});
  } else if (fromLesson !== undefined) {
    pointer.animate([{opacity: 0, transform:'translateY(25px) scale(.82)'},{opacity:1,transform:'none'}], {duration:650,easing:'ease-out'});
  }
}
