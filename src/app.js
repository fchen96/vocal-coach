import './screens/lagon-mascot.js';
import {illustration, stages} from './assets.js';
import {questions, levelFromAnswers} from './content/diagnostic.js';
import {lessonsByLevel, programmesByLevel} from './content/lessons.js';
import {loadProfile, saveProfile} from './profile.js';
import {startSession} from './screens/session.js';
import {showSettings} from './screens/settings.js';
import {showJourney} from './screens/journey.js';
import {groupFor, lessonPoints, nextLesson} from './progress.js';
import {firstNote, objectives, outcomes} from './content/first-note.js';
import {startFirstNote} from './screens/first-note.js';
import {icon} from './icons.js';

const root = document.querySelector('#app');
const profile = loadProfile();
let cleanup;
let answers = [];
let questionIndex = 0;
let finishedLesson;
let selectedMap = null;
let mascotFrom;
let noteResult;

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });

const visit = route => { location.hash = route; };
const action = (route, label, style = 'primary') => `<a href="#${route}" class="button ${style}">${label}</a>`;
const lessonLink = (lesson, label = 'Commencer la leçon') => action('lecon/' + lesson.index, label);

function getProgress(level) {
  return profile.progress[level];
}

function showStudio() {
  const level = profile.level ?? 0;
  const stage = stages[level];
  const lesson = nextLesson(profile, level);
  const started = profile.level !== null;
  const tried = Boolean(profile.firstNote);
  const goal = objectives[profile.voiceGoal];
  const title = started ? lesson ? 'À toi de chanter' : 'Parcours terminé' : tried ? 'À toi de chanter' : 'Trouve ta première note';
  const subtitle = started ? lesson ? 'Reprends tes leçons à ton rythme.' : 'Retrouve tes leçons pour continuer à pratiquer.' : tried && goal ? goal.title : 'Écoute une note, fredonne-la et découvre quoi ajuster avec Melody.';
  const primary = started
    ? lesson ? lessonLink(lesson, 'Travailler ma voix →') : action('parcours','Revoir mes leçons →')
    : tried && goal ? action('essai-guide','Démarrer ma prochaine séance →') : action('premiere-note',tried ? 'Refaire un essai →' : 'Essayer ma première note →');
  let secondary = '';
  if (started) secondary = action(goal ? 'essai-guide' : 'premiere-note',goal ? goal.title : 'Retrouver une note','secondary');
  else if (tried) secondary = action('diagnostic','Déterminer mon niveau','secondary');
  root.innerHTML = `
    <section class="hero landing theme-${stage.theme}">
      <div class="hero-body">
        ${started ? `<p class="eyebrow">${stage.name}</p>` : ''}
        <h1>${title}</h1>
        <p>${subtitle}</p>
        <div class="hero-actions">${primary}${secondary}</div>
      </div>
      <div class="hero-art">${illustration(level, started && !lesson ? 'success' : 'idle')}</div>
    </section>`;
}

function showNote(practice) {
  const exercise = practice && objectives[profile.voiceGoal] ? objectives[profile.voiceGoal] : firstNote;
  cleanup = startFirstNote(root, {level: profile.level ?? 0, exercise, onFinish(result) {
    noteResult = {result, practice};
    if (!practice || !profile.firstNote) profile.firstNote = result;
    saveProfile(profile);
    location.replace('#bilan-note');
  }});
}

function showNoteSummary() {
  const attempt = noteResult || (profile.firstNote ? {result:profile.firstNote, practice:false} : null);
  if (!attempt) { location.replace('#accueil'); return; }
  const outcome = outcomes[attempt.result];
  const found = attempt.result === 'matched';
  const level = profile.level ?? 0;
  root.innerHTML = `
    <section class="note-flow surface note-summary">
      <header class="note-step"><a class="quiet-link" href="#accueil">‹ Studio</a><div><span>Bilan · 3 / 3</span><progress aria-label="Progression de l’essai" value="3" max="3"></progress></div></header>
      <div class="note-main"><div class="note-art">${illustration(level,found ? 'success' : 'idle')}</div>
        <h1 class="page-title">${found ? 'Tu as trouvé la note !' : 'Ton essai est terminé'}</h1>
        <p class="note-description">${outcome.detail}</p>
        <div class="note-tip"><strong>Au prochain essai</strong><p>${outcome.tip}</p></div>
      </div>
      <div class="note-actions">${action(attempt.practice ? 'essai-guide' : 'premiere-note','Réessayer')}${action('objectif-vocal','Personnaliser mon parcours','secondary')}${action('parcours','Voir mon parcours','subtle')}</div>
    </section>`;
}

function showObjectives() {
  const active = profile.voiceGoal ?? 'justesse';
  root.innerHTML = `<section class="surface diagnostic">
    <a class="quiet-link" href="#bilan-note">‹ Retour au bilan</a>
    <h1 class="page-title">Que veux-tu travailler ?</h1>
    <form class="question-form">
      ${Object.entries(objectives).map(([id, choice]) => `<label class="answer">
        <input type="radio" name="goal" value="${id}" ${active === id ? 'checked' : ''}>
        <span><strong>${choice.label}</strong><small>${choice.detail}</small></span>
      </label>`).join('')}
      <button class="button primary">Voir ma séance proposée →</button>
      ${action('parcours','Plus tard','subtle')}
    </form>
  </section>`;
  root.querySelector('form').onsubmit = event => {
    event.preventDefault();
    profile.voiceGoal = new FormData(event.currentTarget).get('goal');
    saveProfile(profile);
    location.replace('#parcours');
  };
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
    selectedMap = null;
    mascotFrom = undefined;
    finishedLesson = undefined;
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
  root.innerHTML = `
    <section class="hero result theme-${stage.theme}">
      <div class="hero-body">
        <p class="eyebrow">Ton point de départ · Niveau ${level + 1}</p>
        <h1>${stage.name}</h1>
        <p>${stage.focus}.</p>
        <div class="hero-actions">${action('parcours','Voir mon parcours →')}</div>
      </div>
      <div class="hero-art">${illustration(level,'success')}</div>
    </section>`;
}

function showPath() {
  const goal = objectives[profile.voiceGoal];
  const suggestion = goal ? `<aside class="surface suggestion-card"><div><p class="eyebrow">Séance proposée</p><h2>${goal.title}</h2></div>${action('essai-guide','Pratiquer →')}</aside>` : '';
  if (profile.level === null) {
    root.innerHTML = `<section class="surface empty"><h1 class="page-title">Mon parcours</h1>
      <p>${profile.firstNote ? 'Ton premier essai est enregistré. Le diagnostic te donne un point de départ pour les leçons.' : 'Essaie ta première note pour commencer.'}</p>
      ${profile.firstNote ? action('diagnostic','Déterminer mon niveau →',goal ? 'secondary' : 'primary') : action('premiere-note','Essayer ma première note →')}
    </section>${suggestion}`;
    return;
  }
  const fromLesson = mascotFrom;
  mascotFrom = undefined;
  showJourney(root, profile, {level: profile.level, selectedMap, fromLesson, onSelect(map) {
    selectedMap = map;
    showPath();
    root.querySelector('#map-title').setAttribute('tabindex','-1');
    root.querySelector('#map-title').focus({preventScroll:true});
  }});
  if (suggestion) root.insertAdjacentHTML('beforeend', suggestion);
}

function showLesson(index) {
  const level = profile.level;
  const lesson = level === null ? null : lessonsByLevel[level][index];
  const next = level === null ? null : nextLesson(profile, level);
  const available = lesson && (next?.index === index || getProgress(level).includes(index) || profile.skipped[level].includes(index));
  if (!available) { location.replace('#accueil'); return; }
  const group = programmesByLevel[level][groupFor(level,index)];
  const groupDone = () => group.lessons.filter(item => getProgress(level).includes(item.index)).length;
  const previous = getProgress(level).includes(index);
  cleanup = startSession(root, {level, lesson, profile, group, onSkip() {
    finishedLesson = undefined;
    if (!previous && !profile.skipped[level].includes(index)) profile.skipped[level].push(index);
    saveProfile(profile);
    selectedMap = null;
    mascotFrom = index;
    const following = nextLesson(profile, level, false);
    location.replace(!previous && following && following.index !== index ? '#lecon/' + following.index : '#parcours');
  }, onFinish() {
    if (!previous) getProgress(level).push(index);
    profile.skipped[level] = profile.skipped[level].filter(item => item !== index);
    saveProfile(profile);
    selectedMap = null;
    mascotFrom = index;
    finishedLesson = {lesson, group, completed: groupDone(), points: previous ? 0 : lessonPoints};
    location.replace('#bilan');
  }});
}

function showSummary() {
  if (!finishedLesson || profile.level === null) { location.replace('#accueil'); return; }
  const level = profile.level;
  const {lesson, group, completed, points} = finishedLesson;
  const next = nextLesson(profile, level);
  const doneGroup = completed === group.lessons.length;
  root.innerHTML = `
    <section class="hero result celebration theme-${stages[level].theme}">
      <div class="hero-body">
        <p class="eyebrow">${group.title}</p>
        <h1>${doneGroup && points ? 'Carte terminée !' : 'Bravo !'}</h1>
        <p>${lesson.title} · Leçon terminée</p>
        <div class="celebration-stats"><span><strong>${completed} / ${group.lessons.length}</strong><small>Sur cette carte</small></span><span><strong>${points ? '+' + points : '✓'}</strong><small>${points ? 'Points' : 'Révision'}</small></span></div>
        <div class="hero-actions">${next ? lessonLink(next,'Leçon suivante →') : ''}${action('parcours','Voir ma carte',next ? 'secondary' : 'primary')}</div>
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
  else if (route === 'parcours' || route === 'resultat') currentTab = 'parcours';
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
      case 'premiere-note': showNote(false); break;
      case 'essai-guide': showNote(true); break;
      case 'bilan-note': showNoteSummary(); break;
      case 'objectif-vocal': showObjectives(); break;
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
