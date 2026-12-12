'use strict';

const screen = document.querySelector('#screen');
const scenarioPicker = document.querySelector('#scenario');
const assets = {
  avatar: '../../assets/icons/melody-lagon-avatar.svg',
  idle: '../../assets/mascot/lvl1_beginner/melody_lvl1_idle.svg',
  success: '../../assets/mascot/lvl1_beginner/melody_lvl1_success.svg',
};

const drawings = {
  studio: '<path d="M3 12c2.3 0 2.4-5.8 4.5-5.8S9 18 11.6 18s2.7-12 5-12 1.8 6 4.4 6"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6.5a3 3 0 0 0 0-6h-5a3 3 0 0 1 0-6H16"/>',
  settings: '<path d="M4 6h8m4 0h4M4 12h3m4 0h9M4 18h10m4 0h2"/><circle cx="14" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  ear: '<path d="M3.5 12v-1a8.5 8.5 0 0 1 17 0v1M7 12H5a1.5 1.5 0 0 0-1.5 1.5v3A1.5 1.5 0 0 0 5 18h2zm10 0h2a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 19 18h-2z"/>',
  play: '<path d="M9 5.3 19 12 9 18.7z"/>',
  pause: '<path d="M9 6v12m6-12v12"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5v.7a6.5 6.5 0 0 0 13 0v-.7M12 19v3m-3 0h6"/>',
  up: '<path d="M12 19V5m-5 5 5-5 5 5"/>',
  down: '<path d="M12 5v14m-5-5 5 5 5-5"/>',
  check: '<path d="m5 12 4 4 10-9"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5m0 4h.01"/>',
  replay: '<path d="M4.5 7.5V12H9m-4.5 0a7.5 7.5 0 1 1 2.2 5.3"/>',
  next: '<path d="M4.5 12h14m-5-5 5 5-5 5"/>',
};

const outcomes = {
  low: {label: 'Un peu plus haut', icon: 'up', dot: 'pitch-low', detail: 'Tu étais légèrement sous la note.', tip: 'Commence un peu plus haut, puis garde la note stable.'},
  high: {label: 'Un peu plus bas', icon: 'down', dot: 'pitch-high', detail: 'Tu étais légèrement au-dessus de la note.', tip: 'Commence un peu plus bas, puis garde la note stable.'},
  matched: {label: 'Dans la cible', icon: 'check', dot: 'pitch-good', detail: 'Tu as trouvé la note de référence.', tip: 'Refais le même son et essaie de le tenir un peu plus longtemps.'},
  silence: {label: 'Signal insuffisant', icon: 'info', detail: 'Le signal était trop faible pour estimer ta note.', tip: 'Approche-toi un peu du micro, puis essaie de nouveau à un volume confortable.'},
  ear: {label: 'Essai à l’oreille terminé', detail: 'Tu as pratiqué à l’oreille.', tip: 'Réécoute la note, fredonne, puis compare ce que tu entends.'},
};

const objectives = {
  justesse: {label: 'Chanter plus juste', detail: 'Retrouver et stabiliser une hauteur.', lesson: 'Tenir une note stable', instruction: 'Fredonne la note sur « mou », puis essaie de la garder stable.'},
  chanson: {label: 'Préparer un morceau', detail: 'Travailler d’abord un motif court.', lesson: 'Reprendre trois notes', instruction: 'Écoute les trois notes, puis reprends-les sur « nou ».'},
  confiance: {label: 'Chanter avec plus d’aisance', detail: 'Commencer par un son facile.', lesson: 'Démarrer un son en douceur', instruction: 'Fredonne doucement, en gardant la mâchoire relâchée.'},
};

const notes = {
  accueil: ['Faire entendre la promesse', 'La première action donne accès à un exercice vocal. Le compte, le questionnaire et les rappels viennent après le premier essai.'],
  ecouter: ['Donner une référence', 'Un son court et rejouable précède la pratique. Le choix de la note reste réversible si la hauteur est inconfortable.'],
  micro: ['Expliquer avant la permission', 'Le micro sert à estimer la hauteur au moment de pratiquer. Le même écran présente une voie à l’oreille.'],
  'micro-bloque': ['Récupérer après un refus', 'Le refus interrompt la mesure. L’utilisateur peut refaire une demande ou poursuivre l’exercice sans analyse.'],
  fredonner: ['Donner un repère à la fois', 'La flèche, le libellé et la position indiquent la même correction. La mesure de hauteur doit rester disponible indépendamment du coach conversationnel.'],
  oreille: ['Garder une séance accessible', 'Une séance à l’oreille reste utile quand on ne peut pas activer le micro. Le bilan décrit la pratique réalisée.'],
  bilan: ['Transformer le retour en geste', 'Le bilan donne une observation et un ajustement concret. Le coach peut reformuler ce conseil entre deux essais, selon les données disponibles.'],
  objectif: ['Personnaliser après l’essai', 'Une seule question facultative suffit si la réponse change réellement la séance proposée.'],
  parcours: ['Rendre la suite lisible', 'Le parcours met en avant une compétence et une action. Les thèmes futurs apparaissent dans le contexte des exercices.'],
  reglages: ['Choisir son rythme', 'La fréquence et l’heure de pratique restent des préférences modifiables. Une notification demanderait une autorisation séparée.'],
};

function initialState() {
  return {scenario: 'low', reference: 'medium', result: 'low', attemptFinished: false, objective: 'justesse', frequency: '3', time: '18:30', practice: 'first', micOn: true};
}

let state = initialState();
let activeScreen = 'accueil';
let audio = null;

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[name]}</svg>`;
}

function button(label, action, style = '', glyph = '') {
  return `<button type="button" class="button ${style}" data-action="${action}">${glyph ? icon(glyph) : ''}${label}</button>`;
}

function link(label, target, style = '', glyph = '') {
  return `<a class="button ${style}" href="#${target}" data-screen="${target}">${glyph ? icon(glyph) : ''}${label}</a>`;
}

function view(label, content, actions, {step = 0, back = '', nav = '', intro = false} = {}) {
  const productNav = [
    ['accueil', 'Studio', 'studio'],
    ['parcours', 'Parcours', 'route'],
    ['reglages', 'Réglages', 'settings'],
  ];
  return `
    <div class="device-view">
      <header class="device-bar">
        ${back ? `<button class="back" type="button" data-screen="${back}">${icon('next')}Retour</button>` :
          `<div class="device-brand"><img src="${assets.avatar}" width="30" height="30" alt="">Melody</div>`}
        ${step ? `<div class="with-progress"><span>Étape ${step} sur 3</span><progress aria-label="Progression de l’exercice" value="${step}" max="3"></progress></div>` : ''}
      </header>
      <div class="device-content ${intro ? 'intro' : ''}">${label ? `<h2 tabindex="-1">${label}</h2>` : ''}${content}</div>
      ${actions ? `<div class="device-actions">${actions}</div>` : ''}
      ${nav ? `<nav class="device-nav" aria-label="Navigation Melody">${productNav.map(([id, name, glyph]) =>
        `<a href="#${id}" data-screen="${id}" ${nav === id ? 'aria-current="page"' : ''}>${icon(glyph)}${name}</a>`).join('')}</nav>` : ''}
    </div>`;
}

function image(name, compact = false) {
  return `<div class="hero-visual ${compact ? 'compact' : ''}"><img src="${assets[name]}" width="640" height="640" alt=""></div>`;
}

function soundCard() {
  return `<div class="play-card">
    <strong>${state.practice === 'next' && state.objective === 'chanson' ? 'Motif de référence' : 'Note de référence'}</strong>
    ${button('Jouer l’exemple', 'sound', 'secondary', 'play')}
    <p class="audio-state" role="status"></p>
  </div>`;
}

function lessonName() {
  return state.practice === 'next' ? objectives[state.objective].lesson : 'Retrouver une note';
}

function firstHome() {
  const completed = state.attemptFinished;
  return view('', `
    ${image('idle')}
    <p class="kicker">${completed ? 'Ta prochaine séance' : 'Première séance · Environ 1 min'}</p>
    <h2 tabindex="-1">${completed ? 'À toi de chanter' : 'Trouve ta première note'}</h2>
    <p class="description">${completed ? objectives[state.objective].lesson : 'Écoute une note, fredonne-la et découvre quoi ajuster avec Melody.'}</p>`,
    completed ? button('Démarrer ma prochaine séance', 'next-practice', '', 'next') + link('Voir mon parcours', 'parcours', 'subtle') :
      button('Essayer ma première note', 'first-practice', '', 'next'), {nav: 'accueil', intro: true});
}

function listen() {
  return view('Écoute l’exemple', `
    <p class="description">Écoute à un volume confortable. Quand tu es prêt, essaie de retrouver le son.</p>
    ${soundCard()}
    <div class="callout goal">${icon('ear')}<p><strong>${lessonName()}</strong><br>${state.reference === 'lower' ? 'Référence plus grave sélectionnée.' : 'Tu pourras essayer une note plus grave.'}</p></div>`,
    link('Fredonner à mon tour', 'micro', '', 'next') + link('Pratiquer à l’oreille', 'oreille', 'subtle'), {step: 1, back: 'accueil'});
}

function microphone() {
  return view('Activer le micro ?', `
    <p class="description">Melody utilise le micro pendant l’essai pour estimer la hauteur de ta voix.</p>
    <div class="callout goal">${icon('mic')}<p>Tu peux couper le micro à tout moment. La pratique à l’oreille reste disponible.</p></div>`,
    button('Activer le micro', 'enable', '', 'mic') + link('Continuer à l’oreille', 'oreille', 'subtle'), {step: 2, back: 'ecouter'});
}

function denied() {
  return view('Le micro est bloqué', `
    <p class="description">Pour obtenir un retour de justesse, autorise le micro dans les réglages du site, puis réessaie.</p>
    <div class="callout incident goal">${icon('info')}<p>Tu peux aussi poursuivre l’exercice à l’oreille.</p></div>`,
    button('Réessayer le micro', 'retry-mic', 'secondary', 'replay') + link('Continuer à l’oreille', 'oreille'), {step: 2, back: 'ecouter'});
}

function hum() {
  const result = outcomes[state.result] ?? outcomes.low;
  const paused = !state.micOn;
  const situation = paused ? {label: 'Écoute en pause', icon: 'pause'} : result;
  const instructions = state.practice === 'next' ? objectives[state.objective].instruction : 'Garde un volume confortable. Reste sur une hauteur facile.';
  return view('Fredonne sur « mou »', `
    <p class="description">${instructions}</p>
    <div class="meter">
      <div class="meter-area" aria-hidden="true">
        <span class="meter-caption">Zone cible</span><div class="meter-band"></div>
        ${!paused && result.dot ? `<span class="pitch-dot ${result.dot}"></span>` : ''}
      </div>
      <div class="feedback-line ${paused || state.result === 'silence' ? 'neutral' : state.result === 'matched' ? 'good' : ''}" role="status">${icon(situation.icon)}${situation.label}</div>
    </div>
    <div class="controls-inline">
      <span class="micro-status">${icon('mic')}${paused ? 'Micro coupé' : 'Micro actif'}</span>
      <button class="text-button" type="button" data-action="toggle-mic">${paused ? 'Réactiver le micro' : 'Couper le micro'}</button>
    </div>
    <button class="text-button" type="button" data-action="lower-note">${state.reference === 'lower' ? 'Reprendre la note initiale' : 'Essayer une note plus grave'}</button>`,
    button('Terminer l’essai', 'finish', '', 'next') + link('Continuer à l’oreille', 'oreille', 'subtle'), {step: 2, back: 'ecouter'});
}

function byEar() {
  return view('Pratique à l’oreille', `
    <p class="description">Écoute la note, fredonne-la doucement si tu le peux, puis réécoute pour faire la comparaison.</p>
    ${soundCard()}
    <p class="description">Si tu es dans un endroit où tu dois rester silencieux, imagine simplement le son.</p>`,
    button('Terminer sans mesure', 'finish-ear', '', 'next') + link('Revenir au micro', 'micro', 'subtle'), {step: 2, back: 'ecouter'});
}

function summary() {
  const outcome = outcomes[state.result] ?? outcomes.low;
  const matched = state.result === 'matched';
  return view('', `
    ${image(matched ? 'success' : 'idle', true)}
    <h2 tabindex="-1">${matched ? 'Tu as trouvé la note !' : 'Ton essai est terminé'}</h2>
    <p class="description">${outcome.detail}</p>
    <div class="callout">
      <strong>Au prochain essai</strong><p>${outcome.tip}</p>
    </div>`,
    link('Réessayer', 'ecouter', '', 'replay') + link('Personnaliser mon parcours', 'objectif', 'secondary') + link('Voir mon parcours', 'parcours', 'subtle'),
    {step: 3, back: state.result === 'ear' ? 'oreille' : 'fredonner'});
}

function chooseGoal() {
  return view('Que veux-tu travailler ?', `
    <p class="description">Choisis la compétence à travailler dans ta prochaine séance.</p>
    <fieldset class="choice-list" aria-label="Objectif vocal">${Object.entries(objectives).map(([id, choice]) => `
      <label class="choice">
        <input type="radio" name="objective" value="${id}" ${state.objective === id ? 'checked' : ''}>
        <span><strong>${choice.label}</strong><small>${choice.detail}</small></span>
      </label>`).join('')}</fieldset>`,
    button('Voir ma séance proposée', 'apply-goal', '', 'next') + link('Plus tard', 'parcours', 'subtle'), {back: state.attemptFinished ? 'bilan' : 'parcours'});
}

function journey() {
  const next = objectives[state.objective];
  return view('Mon parcours', `
    <p class="description">Une compétence à la fois, à ton rythme.</p>
    <div class="lesson-stack">
      <div class="lesson-item ${state.attemptFinished ? '' : 'current'}"><h3>Retrouver une note</h3><span class="lesson-meta">${state.attemptFinished ? 'Exercice essayé' : 'À faire · Environ 1 min'}</span></div>
      <div class="lesson-item ${state.attemptFinished ? 'current' : ''}"><h3>${next.lesson}</h3><span class="lesson-meta">${state.attemptFinished ? 'Séance proposée · Environ 1 min' : 'Prochaine compétence'}</span></div>
      <div class="lesson-item"><h3>Enchaîner une phrase musicale</h3><span class="lesson-meta">À venir</span></div>
    </div>`,
    state.attemptFinished ? button('Démarrer ma prochaine séance', 'next-practice', '', 'next') + link('Changer mon objectif', 'objectif', 'subtle') :
      button('Essayer ma première note', 'first-practice', '', 'next'), {nav: 'parcours'});
}

function settings() {
  return view('Mes réglages', `
    <p class="description">Choisis un rythme de pratique que tu peux garder.</p>
    <div class="settings-field">
      <label class="field-label" for="frequency">Séances par semaine</label>
      <select id="frequency">${['1','3','5'].map(n => `<option value="${n}" ${state.frequency === n ? 'selected' : ''}>${n} ${n === '1' ? 'séance' : 'séances'}</option>`).join('')}</select>
    </div>
    <div class="settings-field">
      <label class="field-label" for="time">Heure de pratique</label>
      <input type="time" id="time" value="${state.time}" required>
    </div>
    <p class="settings-result" role="status"></p>`,
    button('Enregistrer mon rythme', 'save-preferences', 'secondary', 'check'), {nav: 'reglages'});
}

const screens = {
  accueil: firstHome, ecouter: listen, micro: microphone, 'micro-bloque': denied,
  fredonner: hum, oreille: byEar, bilan: summary, objectif: chooseGoal, parcours: journey, reglages: settings,
};

function show(id, focus = true) {
  stopAudio();
  activeScreen = Object.hasOwn(screens, id) ? id : 'accueil';
  if (activeScreen === 'fredonner' && !outcomes[state.result]?.icon) state.result = 'low';
  screen.innerHTML = screens[activeScreen]();
  const note = notes[activeScreen];
  document.querySelector('#note-heading').textContent = note[0];
  document.querySelector('#note-body').textContent = note[1];
  document.querySelectorAll('.step-navigation [data-screen]').forEach(item => {
    if (item.dataset.screen === activeScreen) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  if (focus) screen.querySelector('h2').focus();
}

function go(id) {
  if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
  show(id);
}

function stopAudio() {
  if (!audio) return;
  const ctx = audio;
  audio = null;
  void ctx.close().catch(() => {});
}

function updateSound(playing, status) {
  const play = screen.querySelector('[data-action="sound"]');
  if (play) {
    play.innerHTML = playing ? icon('pause') + 'Arrêter l’écoute' : icon('play') + 'Jouer l’exemple';
    screen.querySelector('.audio-state').textContent = status;
  }
}

async function playReference() {
  if (audio) {
    stopAudio();
    updateSound(false, 'Écoute arrêtée.');
    return;
  }
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) {
    updateSound(false, 'Le son est indisponible sur ce navigateur.');
    return;
  }
  let ctx;
  try {
    ctx = new Audio();
    audio = ctx;
    await ctx.resume();
    if (audio !== ctx) return;
    updateSound(true, 'Lecture de l’exemple…');
    const base = state.reference === 'lower' ? 174.61 : 196;
    const offsets = state.practice === 'next' && state.objective === 'chanson' ? [0, 4, 7] : [0];
    const start = ctx.currentTime + 0.035;
    offsets.forEach((offset, index) => {
      const oscillator = ctx.createOscillator(), gain = ctx.createGain();
      const onset = start + index * 0.42, end = onset + (offsets.length === 1 ? 0.86 : 0.40);
      oscillator.frequency.value = base * 2 ** (offset / 12);
      oscillator.connect(gain); gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0, onset); gain.gain.linearRampToValueAtTime(0.13, onset + 0.04);
      gain.gain.linearRampToValueAtTime(0, end);
      oscillator.start(onset); oscillator.stop(end);
      if (index === offsets.length - 1) oscillator.onended = () => {
        if (audio === ctx) {
          stopAudio();
          updateSound(false, 'Exemple terminé. Tu peux le réécouter.');
        }
      };
    });
  } catch {
    if (!ctx || audio === ctx) {
      stopAudio();
      updateSound(false, 'Le son est indisponible sur ce navigateur.');
    }
  }
}

function simulatedResult() {
  return Object.hasOwn(outcomes, state.scenario) ? state.scenario : 'low';
}

const actions = {
  'first-practice'() { state.practice = 'first'; go('ecouter'); },
  'next-practice'() { state.practice = 'next'; go('ecouter'); },
  sound: playReference,
  enable() {
    state.micOn = true;
    state.result = simulatedResult();
    go(state.scenario === 'denied' ? 'micro-bloque' : state.scenario === 'no-mic' ? 'oreille' : 'fredonner');
  },
  'retry-mic'() {
    state.scenario = 'low';
    scenarioPicker.value = 'low';
    go('micro');
  },
  'lower-note'() {
    state.reference = state.reference === 'lower' ? 'medium' : 'lower';
    go('ecouter');
  },
  'toggle-mic'(control) {
    state.micOn = !state.micOn;
    show('fredonner', false);
    screen.querySelector(`[data-action="${control.dataset.action}"]`).focus({preventScroll:true});
  },
  finish() {
    state.attemptFinished = true;
    go('bilan');
  },
  'finish-ear'() {
    state.result = 'ear';
    state.attemptFinished = true;
    go('bilan');
  },
  'apply-goal'() {
    state.objective = screen.querySelector('[name="objective"]:checked').value;
    go('parcours');
  },
  'save-preferences'() {
    state.frequency = screen.querySelector('#frequency').value;
    const time = screen.querySelector('#time');
    if (!time.value || !time.checkValidity()) { time.reportValidity(); return; }
    state.time = time.value;
    screen.querySelector('.settings-result').textContent = 'Rythme enregistré pour ce prototype.';
  },
};

document.addEventListener('click', event => {
  const route = event.target.closest('[data-screen]');
  if (route) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(route.dataset.screen);
    return;
  }
  const control = event.target.closest('[data-action]');
  if (control && Object.hasOwn(actions, control.dataset.action)) void actions[control.dataset.action](control);
});

scenarioPicker.addEventListener('change', () => { state.scenario = scenarioPicker.value; });
document.querySelector('#show-scenario').addEventListener('click', () => {
  state.micOn = true;
  state.result = simulatedResult();
  go(state.scenario === 'denied' ? 'micro-bloque' : state.scenario === 'no-mic' ? 'oreille' : 'fredonner');
});
document.querySelector('#reset').addEventListener('click', () => {
  state = initialState();
  scenarioPicker.value = state.scenario;
  go('accueil');
});
window.addEventListener('popstate', () => show(location.hash.slice(1)));
window.addEventListener('pagehide', stopAudio);
show(location.hash.slice(1), false);
