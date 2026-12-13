import {StudioAudio} from '../audio/studio.js';
import {illustration} from '../assets.js';
import {icon} from '../icons.js';
import {outcomes} from '../content/first-note.js';
import {animateMascot} from './mascot-motion.js';
import {microphoneButton, reflectMicrophone} from './microphone-control.js';

const references = {medium:196, lower:174.61};

export function startFirstNote(root, {level, exercise, ear = false, returnTo = 'parcours', onFinish}) {
  const audio = new StudioAudio();
  const measuresPitch = exercise.notes.length === 1;
  const earOnly = ear || !measuresPitch;
  let reference = 'medium', listened = false, playing = false, disposed = false, requested = false;
  let epoch = 0, playbackEnd, micState = 'muted', lastResult, stableSince, samples = [], denied = false;
  let playingFirst = true, earPractice = earOnly;
  root.innerHTML = `<section class="note-flow surface voice-lesson">
    <header class="note-step"><a class="quiet-link" href="#${returnTo}">‹ Retour</a><div><span id="note-step-label">Écouter · 1 / 3</span><progress id="note-progress" aria-label="Progression de l’essai" value="1" max="3"></progress></div></header>
    <div class="note-main"><div class="note-art voice-art">${illustration(level, 'idle')}</div>
      <h1 class="page-title" tabindex="-1">${exercise.title}</h1>
      <p class="note-description">${exercise.instruction}</p>
      ${measuresPitch && !earOnly ? `<div class="note-meter">
        <div class="note-meter-band" aria-hidden="true"><span>Zone cible</span><i hidden></i></div>
        <div class="note-feedback" role="status"></div>
      </div>` : ''}
      <p class="note-audio-status" role="status"></p>
    </div>
    <div class="note-actions voice-controls">
      ${earOnly ? '' : `<div class="voice-mic"><p class="note-micro-status" id="note-mic-status" role="status">Micro coupé</p>${microphoneButton('mic')}<span id="mic-action">Activer le micro</span></div>`}
      <button class="button primary" id="reference" type="button">${icon('play')}<span>${earOnly ? 'Écouter l’exemple' : 'Démarrer la leçon'}</span></button>
      <button class="button primary" id="finish" type="button" hidden>${earOnly ? "Terminer sans mesure" : "Terminer l’essai"}</button>
      ${!ear && measuresPitch ? '<button class="quiet-link" id="lower" type="button">Essayer une note plus grave</button>' : ''}
      ${earOnly ? '' : '<button class="quiet-link" id="by-ear" type="button">S’exercer à l’oreille</button>'}
    </div>
  </section>`;
  const pick = selector => root.querySelector(selector);
  const pose = animateMascot(pick('.art'), level);
  const referenceButton = pick('#reference');
  const mic = pick('#mic');
  const finish = pick('#finish');
  const status = pick('.note-audio-status');
  const feedback = pick('.note-feedback');
  pick('h1').focus({preventScroll:true});

  function updateMicrophone(mode) {
    micState = mode;
    if (!mic) return;
    const on = mode === 'idle' || mode === 'loading' || (mode === 'example' && requested);
    reflectMicrophone(mic, on, 'note-mic-status');
    pick('#mic-action').textContent = on ? 'Couper le micro' : 'Activer le micro';
    pick('#note-mic-status').textContent = {
      muted: 'Micro coupé', idle: 'Melody écoute', loading: 'Activation du micro…',
      example: 'Melody joue l’exemple', error: 'Micro indisponible'
    }[mode];
  }

  function stopAudio() {
    epoch++;
    clearTimeout(playbackEnd);
    playing = false;
    audio.stop();
  }

  function showReferenceButton() {
    referenceButton.classList.toggle('primary', !listened);
    referenceButton.classList.toggle('secondary', listened);
    referenceButton.querySelector('span').textContent = playing ? 'Arrêter l’écoute' : listened ? 'Réécouter' : playingFirst && !earOnly ? 'Démarrer la leçon' : 'Écouter l’exemple';
  }

  function signal(label, glyph, kind = 'neutral', cents = null) {
    if (!feedback) return;
    if (feedback.textContent !== label) feedback.innerHTML = icon(glyph) + '<span>' + label + '</span>';
    feedback.dataset.kind = kind;
    const marker = pick('.note-meter-band i');
    marker.hidden = cents === null;
    if (cents !== null) marker.style.left = Math.max(4, Math.min(96, 50 + cents / 5)) + '%';
  }

  function sample(hz, now) {
    if (micState !== 'idle') return;
    if (!hz) {
      samples = [];
      stableSince = undefined;
      signal('Je n’entends pas encore ta note.', 'info');
      return;
    }
    const distance = Math.log2(hz / references[reference]);
    samples.push((distance - Math.round(distance)) * 1200);
    if (samples.length < 5) return;
    const cents = [...samples].sort((a,b) => a-b)[2];
    samples.shift();
    const inTarget = Math.abs(cents) < 38;
    if (!inTarget) stableSince = undefined;
    else stableSince ??= now;
    const kind = inTarget ? now - stableSince >= (exercise.hold ?? 0) ? 'matched' : 'near' : cents < 0 ? 'low' : 'high';
    if (lastResult !== 'matched') {
      lastResult = kind;
      if (kind === 'matched') pose('success');
    }
    const outcome = outcomes[kind];
    signal(outcome.label, outcome.icon, kind, cents);
  }

  function incident(error) {
    requested = false;
    denied = error.name === 'NotAllowedError';
    stopAudio();
    updateMicrophone('error');
    pose('error');
    status.textContent = denied ? 'Le site n’a pas accès au micro. Vérifie ses autorisations ou exerce-toi à l’oreille.' : 'Le micro est indisponible. Tu peux réessayer ou t’exercer à l’oreille.';
  }

  async function activate() {
    if (!requested || earOnly || playing || !listened) return;
    const version = ++epoch;
    samples = [];
    stableSince = undefined;
    updateMicrophone('loading');
    try {
      const input = await audio.listen(measuresPitch ? sample : null, () => {
        if (!disposed && version === epoch) incident(new Error());
      }, {retry:denied});
      if (disposed || version !== epoch || !input) return;
      denied = false;
      updateMicrophone('idle');
      status.textContent = measuresPitch ? 'À toi de fredonner.' : 'À toi de reprendre le motif.';
      pose('idle');
    } catch (error) {
      if (!disposed && version === epoch) incident(error);
    }
  }

  async function play() {
    if (playing) {
      stopAudio();
      showReferenceButton();
      finish.disabled = !listened;
      updateMicrophone('muted');
      pose('idle');
      status.textContent = 'Exemple arrêté.';
      void activate();
      return;
    }
    stopAudio();
    if (playingFirst && !earPractice) requested = true;
    playingFirst = false;
    const version = ++epoch;
    playing = true;
    updateMicrophone('example');
    showReferenceButton();
    finish.disabled = true;
    pose('speaking');
    status.textContent = 'Exemple en cours…';
    try {
      const notes = exercise.notes.map(offset => references[reference] * 2 ** (offset / 12));
      const duration = await audio.playNotes(notes, notes.length > 1 ? .55 : 1.05);
      if (disposed || version !== epoch || duration === null) return;
      playbackEnd = setTimeout(() => {
        playing = false;
        listened = true;
        pick('#note-progress').value = 2;
        pick('#note-step-label').textContent = 'Fredonner · 2 / 3';
        finish.disabled = false;
        finish.hidden = false;
        showReferenceButton();
        updateMicrophone('muted');
        pose('idle');
        status.textContent = earOnly ? 'Fredonne et compare avec l’exemple.' : 'Exemple terminé. À toi de fredonner.';
        void activate();
      },duration);
    } catch {
      if (disposed || version !== epoch) return;
      playing = false;
      updateMicrophone('muted');
      pose('idle');
      showReferenceButton();
      finish.disabled = !listened;
      status.textContent = 'Le son est indisponible. Réessaie pour écouter l’exemple.';
    }
  }

  referenceButton.onclick = play;
  if (mic) mic.onclick = () => {
    requested = !requested;
    if (requested) { earPractice = false; finish.textContent = 'Terminer l’essai'; }
    if (playing) { updateMicrophone('example'); return; }
    if (requested) {
      if (listened) void activate();
      else void play();
      return;
    }
    stopAudio();
    samples = [];
    stableSince = undefined;
    updateMicrophone('muted');
    signal('Écoute en pause.', 'info');
    status.textContent = '';
    pose('muted');
  };
  if (pick('#by-ear')) pick('#by-ear').onclick = () => {
    requested = false;
    earPractice = true;
    finish.textContent = 'Terminer sans mesure';
    if (playing) { updateMicrophone('example'); return; }
    stopAudio();
    updateMicrophone('muted');
    pose('muted');
    status.textContent = 'Pratique à l’oreille. Fredonne puis compare avec l’exemple.';
  };
  if (pick('#lower')) pick('#lower').onclick = () => {
    reference = reference === 'lower' ? 'medium' : 'lower';
    pick('#lower').textContent = reference === 'lower' ? 'Reprendre la note initiale' : 'Essayer une note plus grave';
    lastResult = undefined;
    listened = false;
    signal('', 'info');
    if (playing) stopAudio();
    void play();
  };
  finish.onclick = () => {
    if (!listened || playing) return;
    const result = earPractice || !measuresPitch ? 'ear' : lastResult ?? 'silence';
    stopAudio();
    onFinish(result);
  };

  function pause() {
    if (!document.hidden) return;
    requested = false;
    stopAudio();
    showReferenceButton();
    finish.disabled = !listened;
    updateMicrophone('muted');
    pose('muted');
    status.textContent = 'Micro coupé. Réactive-le pour reprendre.';
  }
  document.addEventListener('visibilitychange',pause);
  return () => {
    disposed = true;
    stopAudio();
    audio.close();
    document.removeEventListener('visibilitychange',pause);
  };
}
