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
import {recordSession, goalCount, streak, trackVisit} from './activity.js';
import {activityBadges, showCommitment, showCommitmentWin, showProfile} from './screens/activity.js';
import {showConversation} from './screens/conversation.js';
import {stopMicrophone} from './audio/microphone.js';
import {showTake} from './audio/take.js';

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
const lessonLink = (lesson, label = 'Commencer la leçon') => action('lecon/' + lesson.index, label);

function getProgress(level) {
  return profile.progress[level];
}

function showStudio() {
  const level = profile.level ?? 0;
  const done = getProgress(level);
  const lesson = nextLesson(profile, level);
  const goal = profile.commitment;
  const run = streak(profile);
  const choices = lessonsByLevel[level];
  const index = Math.max(0, choices.indexOf(lesson));
  const suggested = !profile.firstNote ? firstNote : objectives[profile.voiceGoal] ?? lesson;
  const route = !profile.firstNote ? 'premiere-note' : profile.voiceGoal ? 'essai-guide' : lesson ? 'lecon/' + lesson.index : 'parcours';
  const display = choices.slice(Math.min(index, Math.max(0, choices.length - 3)), Math.min(index, Math.max(0, choices.length - 3)) + 3);
  const goalStatus = goal ? goal.earned ? 'Objectif atteint' : `Objectif · ${goalCount(profile)} / ${goal.target}` : 'Fixer un objectif';

  root.innerHTML = `<header class="v3-intro studio-intro"><div><h1>Ton studio vocal</h1><p>Écoute, essaie et progresse à ton rythme.</p></div>
    <div class="activity-row"><a href="#profil">${icon('flame')} ${run} ${run === 1 ? 'jour de série' : 'jours de série'}</a>
    <a href="#${goal ? 'profil' : 'engagement'}">${icon('target')} ${goalStatus}</a></div></header>
    <div class="studio-grid">
      <div class="studio-main"><section class="coach-hero">
        <div class="coach-copy"><p class="eyebrow">${icon('spark')} Coaching vocal</p><h2>Chante avec Melody</h2>
          <p>Discute avec ta coach, lis ses consignes à l’écran et lance un exercice guidé.</p>
          ${action('conversation', icon('mic') + ' Lancer la conversation')}
        </div>
        <div class="coach-art">${illustration(0,'idle')}</div>
      </section>
      <section class="surface studio-direct"><span class="tool-icon peach">${icon('note')}</span>
        <div><h2>${suggested?.title ?? 'Parcours terminé'}</h2><p>${suggested === firstNote ? 'Exercice guidé · 1 min' : suggested ? 'Exercice guidé' : 'Rejoue une leçon à ton rythme'}</p></div>
        ${action(route, icon('next') + (suggested ? ' Commencer l’exercice' : ' Revoir les leçons'), 'secondary')}
      </section></div>
      <section class="surface path-panel"><h2>Mon parcours</h2>
        <div class="progress-line"><span>Leçons terminées</span><strong>${done.length} / ${choices.length}</strong></div>
        <progress value="${done.length}" max="${choices.length}" aria-label="Leçons terminées"></progress>
        <ol>${display.map(item => {
          const finished = done.includes(item.index);
          const skipped = profile.skipped[level].includes(item.index);
          const current = item === lesson;
          const available = finished || current || skipped;
          const body = `<span class="node-dot">${finished ? icon('check') : current ? icon('note') : skipped ? icon('replay') : icon('lock')}</span><span>
            <strong>${item.title}</strong><small>${finished ? 'Terminée · À rejouer' : current ? 'Disponible' : skipped ? 'À reprendre' : 'À débloquer'}</small></span>${available ? icon('chevron') : ''}`;
          return `<li>${available ? `<a class="path-node" href="#lecon/${item.index}">${body}</a>` : `<div class="path-node">${body}</div>`}</li>`;
        }).join('')}</ol>
        ${action('parcours', icon('route') + ' Voir le parcours','subtle')}
      </section>
    </div>`;
}

function showNote(practice, from) {
  const exercise = practice && objectives[profile.voiceGoal] ? objectives[profile.voiceGoal] : firstNote;
  cleanup = startFirstNote(root, {level: profile.level ?? 0, exercise, returnTo: from === 'conversation' ? 'conversation' : 'accueil', onFinish(result, take) {
    noteResult = {result, practice, take, activity:recordSession(profile)};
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
  const level = profile.level ?? 0;
  root.innerHTML = `
    <section class="note-flow surface note-summary">
      <header class="note-step"><a class="quiet-link" href="#accueil">‹ Studio</a><div><span>Bilan · 3 / 3</span><progress aria-label="Progression de l’essai" value="3" max="3"></progress></div></header>
      <div class="note-main"><div class="note-art">${illustration(level,'success')}</div>
        <h1 class="page-title">${found ? 'Tu as trouvé la note !' : 'Essai terminé !'}</h1>
        <p class="note-description">${outcome.detail}</p>
        ${activityBadges(profile, attempt.activity)}
        <div class="take-player"></div>
        <div class="note-tip"><strong>Au prochain essai</strong><p>${outcome.tip}</p></div>
      </div>
      <div class="note-actions">${action('parcours','Voir mon parcours')}${action(attempt.practice ? 'essai-guide' : 'premiere-note','Rejouer l’exercice','secondary')}
        ${action(profile.commitment ? 'profil' : 'engagement', profile.commitment ? 'Voir mon profil' : 'Fixer un objectif','subtle')}
        ${action('objectif-vocal','Personnaliser ma pratique','subtle')}</div>
    </section>`;
  cleanup = showTake(root.querySelector('.take-player'), attempt.take);
  noteResult = attempt.take ? {...attempt, take:null} : noteResult;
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
  const level = profile.level ?? 0;
  showJourney(root, profile, {level, selectedMap, onSelect(map) {
    selectedMap = map;
    showPath();
    root.querySelector('#map-title').setAttribute('tabindex','-1');
    root.querySelector('#map-title').focus({preventScroll:true});
  }});
  if (suggestion) root.insertAdjacentHTML('beforeend', suggestion);
  if (profile.level === null) root.insertAdjacentHTML('beforeend',
    `<aside class="surface suggestion-card"><div><h2>Affiner mon niveau</h2><p>Le diagnostic peut adapter le parcours à ta voix.</p></div>${action('diagnostic','Faire le diagnostic','secondary')}</aside>`);
}

function showLesson(index) {
  const level = profile.level ?? 0;
  const lesson = lessonsByLevel[level][index];
  const next = nextLesson(profile, level);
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
    const following = nextLesson(profile, level, false);
    location.replace(!previous && following && following.index !== index ? '#lecon/' + following.index : '#parcours');
  }, onFinish(take) {
    if (!previous) getProgress(level).push(index);
    profile.skipped[level] = profile.skipped[level].filter(item => item !== index);
    const activity = recordSession(profile);
    saveProfile(profile);
    selectedMap = null;
    finishedLesson = {lesson, group, completed: groupDone(), points: previous ? 0 : lessonPoints, activity, take, level};
    location.replace('#bilan');
  }});
}

function showSummary() {
  if (!finishedLesson) { location.replace('#accueil'); return; }
  const {lesson, group, completed, points, activity, take, level} = finishedLesson;
  const next = nextLesson(profile, level);
  const doneGroup = completed === group.lessons.length;
  root.innerHTML = `
    <section class="hero result celebration theme-${stages[level].theme}">
      <div class="hero-body">
        <p class="eyebrow">${group.title}</p>
        <h1>${doneGroup && points ? 'Carte terminée !' : 'Leçon terminée !'}</h1>
        <p>${lesson.title}</p>
        ${activityBadges(profile, activity)}
        <div class="take-player"></div>
        <div class="celebration-stats"><span><strong>${completed} / ${group.lessons.length}</strong><small>Sur cette carte</small></span><span><strong>${points ? '+' + points : '✓'}</strong><small>${points ? 'Points' : 'Révision'}</small></span></div>
        <div class="hero-actions">${next ? lessonLink(next,'Leçon suivante →') : ''}${action('parcours','Voir ma carte',next ? 'secondary' : 'primary')}
          ${action(profile.commitment ? 'profil' : 'engagement',profile.commitment ? 'Voir mon profil' : 'Fixer un objectif','subtle')}</div>
      </div>
      <div class="hero-art">${illustration(level,'success')}</div>
    </section>`;
  cleanup = showTake(root.querySelector('.take-player'), take);
  finishedLesson.take = null;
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
  const from = previousRoute;
  document.body.dataset.view = route;
  document.body.classList.toggle('immersive', ['conversation','premiere-note','essai-guide','bilan-note','engagement','engagement-confirme','bilan'].includes(route) || route.startsWith('lecon/'));
  if (['profil','reglages','rythme','engagement','engagement-confirme'].includes(route)) currentTab = 'profil';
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
      case 'conversation': cleanup = showConversation(root, profile, thread, goal => {
        profile.voiceGoal = goal;
        saveProfile(profile);
      }, Boolean(from) && from !== 'conversation'); break;
      case 'profil': showProfile(root, profile, profile.progress.reduce((sum, items) => sum + items.length, 0)); break;
      case 'engagement': showCommitment(root, profile); break;
      case 'engagement-confirme': showCommitmentWin(root, profile); break;
      case 'premiere-note': showNote(false, from); break;
      case 'essai-guide': showNote(true, from); break;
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
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMicrophone(); });
window.addEventListener('pagehide', () => { cleanup?.(); cleanup = null; stopMicrophone(); });
window.addEventListener('pageshow', event => { if (event.persisted) render(); });
render();
