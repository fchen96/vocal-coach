import './monitoring.js';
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
import {recordSession, trackVisit} from './activity.js';
import {activityBadges, showCommitment, showCommitmentWin, showProfile} from './screens/activity.js';
import {showConversation} from './screens/conversation.js';
import {stopMicrophone} from './audio/microphone.js';
import {describe} from './history.js';

const root = document.querySelector('#app');
const profile = loadProfile();
const thread = {messages:[]};
if (trackVisit(profile)) saveProfile(profile);
let cleanup;
let answers = [];
let questionIndex = 0;
let finishedLesson;
let selectedMap = null;
let noteResult;

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });

const visit = route => { location.hash = route; };
const action = (route, label, style = 'primary') => `<a href="#${route}" class="button ${style}">${label}</a>`;
const lessonRoute = (lesson, origin) => 'lecon/' + lesson.index + (origin === 'accueil' ? '?origine=studio' : '');
const lessonLink = (lesson, origin, label, style) => action(lessonRoute(lesson, origin), label, style);

function getProgress(level) {
  return profile.progress[level];
}

function showStudio() {
  const level = profile.level ?? 0;
  const lesson = nextLesson(profile, level);
  const useGuided = profile.voiceGoal || profile.level === null || !lesson;
  const suggested = !profile.firstNote ? firstNote : useGuided ? objectives[profile.voiceGoal] ?? objectives.justesse : lesson;
  const route = !profile.firstNote ? 'premiere-note' : useGuided ? 'essai-guide' : lessonRoute(lesson, 'accueil');

  root.innerHTML = `<header class="v3-intro"><h1>Ton studio vocal</h1><p>Écoute, essaie et progresse à ton rythme.</p></header>
    <div class="studio-main">
      <section class="coach-hero">
        <div class="coach-copy"><p class="eyebrow">${icon('spark')} Coaching vocal</p><h2>Chante avec Melody</h2>
          <p>Discute avec ta coach, lis ses consignes à l’écran et lance un exercice guidé.</p>
          ${action('conversation', icon('mic') + ' Lancer la conversation')}
        </div>
        <div class="coach-art">${illustration(0,'idle')}</div>
      </section>
      <section class="surface studio-direct"><span class="tool-icon peach">${icon('note')}</span>
        <div><h2>${suggested.title}</h2><p>${suggested === firstNote ? 'Exercice guidé · 1 min' : 'Exercice guidé'}</p></div>
        ${action(route, icon('next') + ' Commencer l’exercice', 'secondary')}
      </section>
    </div>`;
}

function showNote(practice, from, ear) {
  let finalized = false;
  const exercise = practice ? objectives[profile.voiceGoal] ?? objectives.justesse : firstNote;
  cleanup = startFirstNote(root, {level: profile.level ?? 0, exercise, ear, returnTo: from === 'conversation' ? 'conversation' : 'accueil', onFinish(result, report) {
    if (finalized) return;
    finalized = true;
    noteResult = {result, practice, report, hold:exercise.hold, activity:recordSession(profile, practice ? profile.voiceGoal || 'justesse' : 'first', report)};
    if (!practice || !profile.firstNote) profile.firstNote = result;
    saveProfile(profile);
    location.replace('#bilan-note');
  }});
}

function showNoteSummary() {
  const attempt = noteResult || (profile.firstNote ? {result:profile.firstNote, practice:false} : null);
  if (!attempt) { location.replace('#accueil'); return; }
  const outcome = outcomes[attempt.result] ?? outcomes.silence;
  const found = attempt.result === 'matched';
  const retry = attempt.practice ? 'essai-guide' : 'premiere-note';
  const next = nextLesson(profile, profile.level ?? 0);
  const followUp = found && attempt.practice && next ? lessonRoute(next, 'accueil') : 'essai-guide';
  const primary = found ? action(followUp, 'Essayer la prochaine compétence')
    : attempt.result === 'ear' ? action(retry + '?mode=oreille', 'Continuer à l’oreille')
    : action(retry, attempt.result === 'silence' ? 'Réessayer le micro' : 'Réessayer');
  const level = profile.level ?? 0;
  root.innerHTML = `
    <section class="note-flow surface note-summary">
      <header class="note-step"><a class="quiet-link" href="#accueil">‹ Studio</a><div><span>Bilan · 3 / 3</span><progress aria-label="Progression de l’essai" value="3" max="3"></progress></div></header>
      <div class="note-main"><div class="note-art">${illustration(level,'success')}</div>
        <h1 class="page-title">${found ? attempt.hold ? 'Tu as tenu la note !' : 'Tu as trouvé la note !' : 'Essai terminé !'}</h1>
        <p class="note-description">${found && attempt.hold ? 'Tu as gardé la hauteur de référence pendant la durée demandée.' : outcome.detail}</p>
        ${activityBadges(profile, attempt.activity)}
        <div class="voice-report"></div>
        <a href="#profil" class="quiet-link">Mes bilans vocaux</a>
        <div class="note-tip"><strong>Au prochain essai</strong><p>${outcome.tip}</p></div>
      </div>
      <div class="note-actions">${primary}
        ${action('objectif-vocal','Personnaliser ma pratique','subtle')}</div>
    </section>`;
  root.querySelector('.voice-report').textContent = describe(attempt.report);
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
      ${action('bilan-note','Plus tard','subtle')}
    </form>
  </section>`;
  root.querySelector('form').onsubmit = event => {
    event.preventDefault();
    profile.voiceGoal = new FormData(event.currentTarget).get('goal');
    saveProfile(profile);
    location.replace('#essai-guide');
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
      visit('parcours');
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
    finishedLesson = undefined;
    saveProfile(profile);
    location.replace('#resultat');
  };
  root.querySelector('h1').focus({preventScroll: true});
  window.scrollTo(0,0);
}

function showResult() {
  if (profile.level === null) { location.replace('#parcours'); return; }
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
  const level = profile.level ?? 0;
  showJourney(root, profile, {level, selectedMap, onSelect(map) {
    selectedMap = map;
    showPath();
    root.querySelector('#map-title').setAttribute('tabindex','-1');
    root.querySelector('#map-title').focus({preventScroll:true});
  }});
  root.insertAdjacentHTML('beforeend',
    `<aside class="surface suggestion-card"><div><h2>Affiner mon niveau</h2><p>Le diagnostic peut adapter le parcours à ta voix.</p></div>${action('diagnostic','Faire le diagnostic','secondary')}</aside>`);
}

function showLesson(index, origin) {
  const level = profile.level ?? 0;
  const lesson = lessonsByLevel[level][index];
  const next = nextLesson(profile, level);
  const available = lesson && (next?.index === index || getProgress(level).includes(index) || profile.skipped[level].includes(index));
  if (!available) { location.replace('#' + origin); return; }
  const group = programmesByLevel[level][groupFor(level,index)];
  const groupDone = () => group.lessons.filter(item => getProgress(level).includes(item.index)).length;
  const previous = getProgress(level).includes(index);
  let finalized = false;
  cleanup = startSession(root, {level, lesson, profile, group, origin, onSkip() {
    if (finalized) return;
    finalized = true;
    finishedLesson = undefined;
    if (!previous && !profile.skipped[level].includes(index)) profile.skipped[level].push(index);
    saveProfile(profile);
    selectedMap = null;
    location.replace('#' + origin);
  }, onFinish(report, result) {
    if (finalized) return;
    finalized = true;
    if (!previous) getProgress(level).push(index);
    profile.skipped[level] = profile.skipped[level].filter(item => item !== index);
    const activity = recordSession(profile, lesson.id, report);
    saveProfile(profile);
    selectedMap = null;
    finishedLesson = {lesson, group, completed: groupDone(), points: previous ? 0 : lessonPoints, activity, report, level, result, origin};
    location.replace(origin === 'accueil' ? '#bilan?origine=studio' : '#bilan');
  }});
}

function showSummary(origin) {
  if (!finishedLesson) { location.replace('#' + origin); return; }
  const {lesson, group, completed, points, activity, report, level, result, origin: returnTo} = finishedLesson;
  const next = nextLesson(profile, level);
  const inStudio = returnTo === 'accueil';
  const doneGroup = !inStudio && completed === group.lessons.length;
  root.innerHTML = `
    <section class="hero result celebration theme-${stages[level].theme}">
      <div class="hero-body">
        <p class="eyebrow">${inStudio ? 'Exercice du Studio' : group.title}</p>
        <h1>${doneGroup && points ? 'Carte terminée !' : 'Leçon terminée !'}</h1>
        <p>${lesson.title}</p>
        ${result ? `<div class="note-tip"><strong>${outcomes[result].detail}</strong><p>${outcomes[result].tip}</p></div>` : ''}
        ${activityBadges(profile, activity)}
        <div class="voice-report"></div>
        <a href="#profil" class="quiet-link">Mes bilans vocaux</a>
        ${inStudio ? '' : `<div class="celebration-stats"><span><strong>${completed} / ${group.lessons.length}</strong><small>Sur cette carte</small></span><span><strong>${points ? '+' + points : '✓'}</strong><small>${points ? 'Points' : 'Révision'}</small></span></div>`}
        <div class="hero-actions">
          ${next ? lessonLink(next, returnTo, 'Leçon suivante →') : ''}
          ${lessonLink(lesson, returnTo, 'Rejouer la leçon', 'secondary')}
          ${action(returnTo, inStudio ? 'Retour au Studio' : 'Retour au Parcours', 'subtle')}
        </div>
      </div>
      <div class="hero-art">${illustration(level,'success')}</div>
    </section>`;
  root.querySelector('.voice-report').textContent = describe(report);
}

let currentTab = 'accueil';
let previousRoute = '';
function render() {
  cleanup?.();
  cleanup = null;
  const [route = 'accueil', query] = (location.hash.slice(1) || 'accueil').split('?');
  const params = new URLSearchParams(query);
  const ear = params.get('mode') === 'oreille';
  const lessonOrigin = params.get('origine') === 'studio' ? 'accueil' : 'parcours';
  if (route === 'diagnostic' && previousRoute !== 'diagnostic') {
    answers = [];
    questionIndex = 0;
  }
  const from = previousRoute;
  document.body.dataset.view = route;
  document.body.classList.toggle('immersive', ['conversation','premiere-note','essai-guide','bilan-note','engagement','engagement-confirme','bilan'].includes(route) || route.startsWith('lecon/'));
  if (['profil','reglages','rythme','engagement','engagement-confirme'].includes(route)) currentTab = 'profil';
  else if (route.startsWith('lecon/') || route === 'bilan') currentTab = lessonOrigin;
  else if (['parcours','resultat','diagnostic'].includes(route)) currentTab = 'parcours';
  else currentTab = 'accueil';
  previousRoute = route;
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#' + currentTab) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  if (route.startsWith('lecon/')) showLesson(Number(route.slice(6)), lessonOrigin);
  else {
    switch (route) {
      case 'diagnostic': showQuestion(); return;
      case 'conversation': cleanup = showConversation(root, profile, thread, goal => {
        profile.voiceGoal = goal;
        saveProfile(profile);
      }, Boolean(from) && from !== 'conversation'); break;
      case 'profil': showProfile(root, profile, profile.progress.reduce((sum, items) => sum + items.length, 0)); break;
      case 'engagement': showCommitment(root, profile); break;
      case 'engagement-confirme': showCommitmentWin(root, profile); break;
      case 'premiere-note': showNote(false, from, ear); break;
      case 'essai-guide': showNote(true, from, ear); break;
      case 'bilan-note': showNoteSummary(); break;
      case 'objectif-vocal': showObjectives(); break;
      case 'resultat': showResult(); break;
      case 'parcours': showPath(); break;
      case 'bilan': showSummary(lessonOrigin); break;
      case 'reglages':
      case 'rythme': cleanup = showSettings(root, profile); break;
      default: showStudio();
    }
  }
  window.scrollTo(0,0);
  if (!root.contains(document.activeElement)) {
    const title = root.querySelector('h1');
    if (title) { title.tabIndex = -1; title.focus({preventScroll:true}); }
    else root.focus({preventScroll:true});
  }
}

window.addEventListener('hashchange',render);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopMicrophone();
  else if (trackVisit(profile)) saveProfile(profile);
});
window.addEventListener('pagehide', () => { cleanup?.(); cleanup = null; stopMicrophone(); });
window.addEventListener('pageshow', event => {
  if (trackVisit(profile)) saveProfile(profile);
  if (event.persisted) render();
});
render();
