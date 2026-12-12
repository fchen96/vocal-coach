import {illustration, portrait, stages} from './assets.js';
import {questions, levelFromAnswers} from './content/diagnostic.js';
import {lessonsByLevel, programmesByLevel} from './content/lessons.js';
import {loadProfile, saveProfile} from './profile.js';
import {startSession} from './screens/session.js';
import {showSettings} from './screens/settings.js';

const root = document.querySelector('#app');
const profile = loadProfile();
let cleanup;
let answers = [];
let questionIndex = 0;
let finishedLesson;

const visit = route => { location.hash = route; };
const action = (route, label, style = 'primary') => `<a href="#${route}" class="button ${style}">${label}</a>`;
const lessonLink = (lesson, label = 'Commencer la leçon') => action('lecon/' + lesson.index, label);

function getProgress(level) {
  return profile.progress[level];
}

function nextLesson(level) {
  return lessonsByLevel[level].find(lesson => !getProgress(level).includes(lesson.index));
}

function showStudio() {
  const level = profile.level ?? 0;
  const stage = stages[level];
  const lesson = nextLesson(level);
  const started = getProgress(level).length > 0;
  root.innerHTML = `
    <section class="hero theme-${stage.theme}">
      <div class="hero-body">
        ${ profile.level === null ? '' : `<p class="eyebrow"><img alt="" src="${portrait(level)}" width="32" height="32">${stage.name} · Niveau ${level + 1}</p>` }
        <h1>${profile.level === null ? 'Découvre<br>ta voix' : lesson ? lesson.title : 'Parcours terminé'}</h1>
        <p>${profile.level === null ? 'Fais le point sur ta voix avec Melody et découvre par où commencer.' : lesson ? lesson.group + ' · Leçon ' + (lesson.index + 1) + ' sur 20' : 'Retrouve tes leçons pour continuer à pratiquer.'}</p>
        <div class="hero-actions">${profile.level === null ? action('diagnostic','Faire mon diagnostic <span aria-hidden="true">→</span>') : lesson ? lessonLink(lesson, started ? 'Continuer mon parcours →' : 'Commencer ma première leçon →') : action('parcours','Revoir mes leçons →')}</div>
      </div>
      <div class="hero-art">${illustration(level, lesson || profile.level === null ? 'idle' : 'success')}</div>
    </section>`;
}

function showQuestion() {
  const question = questions[questionIndex];
  root.innerHTML = `
    <section class="surface diagnostic">
      <div class="diagnostic-top"><button id="back-question" class="quiet-link">${questionIndex ? '‹ Question précédente' : '‹ Annuler le diagnostic'}</button><span>Question ${questionIndex + 1} sur ${questions.length}</span></div>
      <progress value="${questionIndex + 1}" max="${questions.length}" aria-label="Progression du diagnostic"></progress>
      <p class="eyebrow">${question.topic}</p>
      <h1 class="page-title" tabindex="-1">${question.title}</h1>
      <form class="question-form">
        ${question.answers.map((answer,index) => `<label class="answer"><input type="radio" name="answer" value="${index}" ${answers[questionIndex] === index ? 'checked' : ''}><span>${answer}</span></label>`).join('')}
        <button class="button primary" ${answers[questionIndex] === undefined ? 'disabled' : ''}>${questionIndex === questions.length - 1 ? 'Voir mon parcours' : 'Question suivante'} <span aria-hidden="true">→</span></button>
      </form>
    </section>`;
  root.querySelector('#back-question').onclick = () => {
    if (!questionIndex) {
      visit(diagnosticOrigin);
      return;
    }
    questionIndex--;
    showQuestion();
  };
  const form = root.querySelector('form');
  const submit = form.querySelector('button');
  form.onchange = event => {
    answers[questionIndex] = Number(event.target.value);
    submit.disabled = false;
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (answers[questionIndex] === undefined) return;
    if (questionIndex < questions.length - 1) {
      questionIndex++;
      showQuestion();
      return;
    }
    profile.level = levelFromAnswers(answers);
    saveProfile(profile);
    location.replace('#resultat');
  };
  root.querySelector('h1').focus({preventScroll: true});
  window.scrollTo(0,0);
}

function showResult() {
  if (profile.level === null) { showStudio(); return; }
  const level = profile.level;
  const stage = stages[level];
  const lesson = nextLesson(level);
  root.innerHTML = `
    <section class="hero result theme-${stage.theme}">
      <div class="hero-body">
        <p class="eyebrow">Ton point de départ · Niveau ${level + 1}</p>
        <h1>${stage.name}</h1>
        <p>${stage.focus}.</p>
        <div class="hero-actions">${lesson ? lessonLink(lesson, 'Ouvrir ma prochaine leçon →') : action('parcours','Revoir mes leçons →')}</div>
      </div>
      <div class="hero-art">${illustration(level,'success')}</div>
    </section>`;
}

function showPath() {
  if (profile.level === null) {
    root.innerHTML = `<section class="surface empty"><h1 class="page-title">Mon parcours</h1><p>Le diagnostic te donne un point de départ adapté.</p>${action('diagnostic','Faire mon diagnostic →')}</section>`;
    return;
  }
  const level = profile.level;
  const stage = stages[level];
  const done = getProgress(level);
  const next = nextLesson(level);
  root.innerHTML = `
    <div class="path-head surface theme-${stage.theme}">
      <img alt="" src="${portrait(level)}" width="72" height="72">
      <div><h1 class="page-title">Mon parcours</h1><p>${stage.name} · ${done.length} / 20 leçons terminées</p></div>
      <progress value="${done.length}" max="20" aria-label="Leçons terminées"></progress>
    </div>
    <div class="path-groups">
      ${programmesByLevel[level].map((group,index) => `
        <details class="surface path-group" ${group.title === next?.group || (!next && index === 0) ? 'open' : ''}>
          <summary><span>${group.title}</span><small>${group.lessons.filter(lesson => done.includes(lesson.index)).length} / ${group.lessons.length}</small></summary>
          <ol start="${group.lessons[0].index + 1}">${group.lessons.map(lesson => {
            const completed = done.includes(lesson.index);
            const current = next?.index === lesson.index;
            const label = `<span class="lesson-index">${completed ? '✓' : lesson.index + 1}</span><span>${lesson.title}</span><small>${current ? 'À faire →' : completed ? 'Revoir →' : 'À venir'}</small>`;
            return completed || current ? `<li><a ${current ? 'aria-current="step"' : ''} href="#lecon/${lesson.index}">${label}</a></li>` : `<li><div class="upcoming">${label}</div></li>`;
          }).join('')}</ol>
        </details>
      `).join('')}
    </div>`;
}

function showLesson(index) {
  const level = profile.level;
  const lesson = level === null ? null : lessonsByLevel[level][index];
  if (!lesson || (nextLesson(level)?.index !== index && !getProgress(level).includes(index))) {
    showPath();
    return;
  }
  cleanup = startSession(root, {level, lesson, profile, onFinish() {
    if (!getProgress(level).includes(index)) getProgress(level).push(index);
    saveProfile(profile);
    finishedLesson = lesson;
    visit('bilan');
  }});
}

function showSummary() {
  if (!finishedLesson || profile.level === null) { showPath(); return; }
  const level = profile.level;
  const next = nextLesson(level);
  root.innerHTML = `
    <section class="hero result theme-${stages[level].theme}">
      <div class="hero-body">
        <p class="eyebrow">${stages[level].name} · ${getProgress(level).length} / 20</p>
        <h1>Leçon terminée</h1>
        <p>${finishedLesson.title}.</p>
        <div class="hero-actions">${next ? lessonLink(next,'Leçon suivante →') : ''}${action('parcours','Voir mon parcours',next ? 'secondary' : 'primary')}</div>
      </div>
      <div class="hero-art">${illustration(level,'success')}</div>
    </section>`;
}

let currentTab = 'accueil';
let previousRoute = '';
let diagnosticOrigin = 'accueil';
function render() {
  cleanup?.();
  cleanup = null;
  const route = location.hash.slice(1) || 'accueil';
  if (route === 'diagnostic' && previousRoute !== 'diagnostic') {
    diagnosticOrigin = currentTab;
    answers = [];
    questionIndex = 0;
  }
  if (route === 'reglages' || route === 'rythme') currentTab = 'reglages';
  else if (route === 'parcours' || route.startsWith('lecon/') || route === 'bilan') currentTab = 'parcours';
  else if (route !== 'diagnostic') currentTab = 'accueil';
  previousRoute = route;
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#' + currentTab) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  if (route.startsWith('lecon/')) showLesson(Number(route.slice(6)));
  else {
    switch (route) {
      case 'diagnostic': showQuestion(); return;
      case 'resultat': showResult(); break;
      case 'parcours': showPath(); break;
      case 'bilan': showSummary(); break;
      case 'reglages':
      case 'rythme': cleanup = showSettings(root, profile); break;
      default: showStudio();
    }
  }
  window.scrollTo(0,0);
  root.focus({preventScroll:true});
}

window.addEventListener('hashchange',render);
window.addEventListener('pagehide',() => { cleanup?.(); cleanup = null; });
window.addEventListener('pageshow', event => { if (event.persisted) render(); });
render();
