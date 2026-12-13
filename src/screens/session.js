import {StudioAudio} from '../audio/studio.js';
import {microphoneButton, reflectMicrophone} from './microphone-control.js';
import {speak, stopVoice} from '../audio/voice.js';
import {illustration} from '../assets.js';
import {animateMascot} from './mascot-motion.js';
import {practiceBeats} from '../profile.js';

const microphoneLabels = {
  muted: 'Micro coupé',
  loading: 'Activation du micro…',
  idle: 'Melody écoute',
  example: 'Melody joue l’exemple',
  error: 'Micro indisponible'
};

export function startSession(root, {level, lesson, profile, group, onFinish, onSkip}) {
  const audio = new StudioAudio();
  const base = profile.preferredHz >= 100 && profile.preferredHz <= 350 ? profile.preferredHz : 196;
  const timed = lesson.kind === 'timer';
  const pitch = lesson.kind === 'pitch';
  const direction = lesson.kind === 'direction';
  const melody = lesson.kind === 'melody';
  const sing = pitch;
  const beats = lesson.kind === 'beat';
  const example = pitch || direction || beats || melody;
  const rising = Math.random() >= 0.5;
  let mode = 'muted', listeningFeedback = '', previousSample = '', sampleCount = 0;
  let resultKind, microEpoch = 0, soundEpoch = 0, requested = false, autoMic = sing, denied = false;
  let tick, soundEnd, running = false, didStart = false, disposed = false, playing = false, heard = false;
  let seconds = timed ? lesson.value : 0;
  const step = group.lessons.findIndex(item => item.index === lesson.index) + 1;
  root.innerHTML = `
    <section class="lesson surface">
      <header class="lesson-progress">
        <a class="quiet-link" href="#parcours" aria-label="Retour au parcours">‹ Parcours</a>
        <div><p>${group.title}</p><progress value="${step}" max="${group.lessons.length}" aria-label="Position dans le thème"></progress></div>
        <span>${step} / ${group.lessons.length}</span>
      </header>
      <div class="lesson-art voice-art">${illustration(level, pitch ? 'muted' : 'idle')}</div>
      <div class="lesson-body">

        <h1 class="page-title">${lesson.title}</h1>
        <p class="lesson-instruction">${lesson.instruction}</p>
        ${timed ? `<div class="timer"><progress aria-label="Temps d’exercice" max="${lesson.value}" value="0"></progress><output>${seconds} s</output></div>` : ''}
        ${example ? `<button id="example" class="button secondary">${beats ? 'Jouer les battements' : direction ? 'Écouter les deux notes' : pitch ? 'Écouter la note' : 'Écouter le motif'}</button>` : ''}
        ${direction ? '<div class="directions" hidden><button class="button secondary" data-answer="up">↑ Plus haute</button><button class="button secondary" data-answer="down">↓ Plus basse</button></div>' : ''}
        ${sing ? `<div class="mic-area voice-mic" data-mic="muted"><span class="mic-state" id="lesson-mic-status" role="status">Micro coupé</span>${microphoneButton('mic')}<span id="mic-action">Activer le micro</span></div><button class="quiet-link" id="hear-only" type="button">S’exercer à l’oreille</button>` : ''}
        ${example ? '<p class="live" id="feedback" role="status"></p>' : ''}
        <div class="lesson-actions">
          <button class="button primary" id="practice" ${(example && !direction) ? 'disabled' : ''}>${sing || melody ? 'Terminer la leçon' : example ? 'Continuer' : 'Démarrer l’exercice'}</button>
          <button class="quiet-link skip-link" type="button" id="skip">Passer cet exercice</button>
        </div>
      </div>
    </section>`;
  const select = selector => root.querySelector(selector);
  const primary = select('#practice');
  const mic = select('#mic');
  const exampleButton = select('#example');
  const originalExample = exampleButton?.textContent;
  const art = select('.art');

  const pose = animateMascot(art, level);
  select('#skip').onclick = onSkip;

  function feedback(text) {
    if (text !== listeningFeedback) {
      select('#feedback').textContent = text;
      listeningFeedback = text;
    }
  }

  function micState(state, message = '') {
    mode = state;
    select('.mic-area').dataset.mic = state;
    select('.mic-state').textContent = microphoneLabels[state];
    const on = (requested && state === 'example') || ['loading','idle'].includes(state);
    reflectMicrophone(mic, on, 'lesson-mic-status');
    select('#mic-action').textContent = on ? 'Couper le micro' : 'Activer le micro';
    previousSample = '';
    sampleCount = 0;
    feedback(message);
    pose(state === 'example' ? 'speaking' : state);
  }

  function listen(hz) {
    if (mode !== 'idle') return;
    let kind = 'silence';
    let message = 'Je n’entends pas encore ta note.';
    if (hz) {
      const distance = Math.log2(hz / base);
      const cents = (distance - Math.round(distance)) * 1200;
      kind = Math.abs(cents) < 38 ? 'matched' : cents < 0 ? 'low' : 'high';
      message = Math.abs(cents) < 38 ? 'Tu as trouvé la note !' : cents < 0 ? 'Essaie un peu plus haut.' : 'Essaie un peu plus bas.';
    }
    sampleCount = message === previousSample ? sampleCount + 1 : 0;
    previousSample = message;
    if (sampleCount !== 4) return;
    if (kind === 'matched' && resultKind !== 'matched') {
      resultKind = kind;
      pose('success');
    } else if (message !== 'Tu as trouvé la note !' && art.dataset.pose === 'success') {
      pose('idle');
    }
    if (kind !== 'silence' && resultKind !== 'matched') resultKind = kind;
    feedback(message);
    if (kind !== 'silence') primary.disabled = false;
  }

  function stopMicro() {
    microEpoch++;
    audio.stop();
  }

  function incident(error) {
    requested = false;
    denied = error.name === 'NotAllowedError';
    stopMicro();
    micState('error', denied ? 'Vérifie les autorisations du site pour réessayer.' : 'Le micro est indisponible sur cet appareil.');
  }

  async function activate() {
    if (!requested || !heard || playing) return;
    const version = ++microEpoch;
    micState('loading');
    try {
      const input = await audio.listen(pitch ? listen : null, () => {
        if (!disposed && version === microEpoch) incident(new Error());
      }, {retry:denied});
      if (disposed || version !== microEpoch || !input) return;
      denied = false;
      micState('idle', pitch ? 'Fredonne quand tu es prêt.' : 'Reprends le motif avec ta voix.');
    } catch (error) {
      if (!disposed && version === microEpoch) incident(error);
    }
  }

  if (mic) {
    select('#hear-only').onclick = () => {
      requested = false;
      autoMic = false;
      resultKind = 'ear';
      if (playing) { micState('example'); return; }
      stopMicro();
      micState('muted', 'Pratique à l’oreille. Tu peux écouter l’exemple à nouveau.');
      primary.disabled = !heard || (sing && !resultKind);
    };
    mic.onclick = () => {
      requested = !requested;
      autoMic = false;
      if (requested && resultKind === 'ear') resultKind = undefined;
      if (playing) { micState('example'); return; }
      if (!requested) {
        stopMicro();
        micState('muted');
      } else if (heard) void activate();
      else exampleButton.click();
    };
  }

  function stopExample() {
    soundEpoch++;
    clearTimeout(soundEnd);
    audio.stop();
    playing = false;
    if (exampleButton) exampleButton.textContent = originalExample;
  }

  if (exampleButton) exampleButton.onclick = async () => {
    if (playing) {
      stopExample();
      primary.disabled = !heard || (sing && !resultKind);
      if (sing) { micState('muted'); void activate(); }
      else { pose('idle'); feedback(''); }
      return;
    }
    const version = ++soundEpoch;
    if (sing) {
      if (autoMic) { requested = true; autoMic = false; }
      stopMicro();
      micState('example');
    }
    const notes = beats ? [0,0,0,0] : direction ? (rising ? [0,7] : [7,0]) : lesson.value;
    const frequencies = notes.map(note => (beats ? 720 : base) * 2 ** (note / 12));
    playing = true;
    primary.disabled = true;
    pose('speaking');
    exampleButton.textContent = 'Arrêter l’écoute';
    feedback('');
    try {
      const duration = await audio.playNotes(frequencies, beats ? 60 / (practiceBeats[profile.tempo] ?? practiceBeats.naturel) : pitch ? 1.45 : 0.55);
      if (disposed || version !== soundEpoch || duration === null) return;
      soundEnd = setTimeout(() => {
        stopExample();
        heard = true;
        primary.disabled = sing && !resultKind;
        if (sing) { micState('muted'); void activate(); }
        else pose('idle');
        if (direction) select('.directions').hidden = false;
      }, duration);
    } catch {
      if (disposed || version !== soundEpoch) return;
      stopExample();
      primary.disabled = !heard || (sing && !resultKind);
      if (sing) micState('muted');
      else pose('idle');
      feedback('Le son n’a pas pu être lu. Tu peux réessayer.');
    }
  };

  if (direction) {
    primary.hidden = true;
    root.querySelectorAll('[data-answer]').forEach(button => {
      button.onclick = () => {
        if (!heard || playing) return;
        const correct = (button.dataset.answer === 'up') === rising;
        feedback(correct ? 'Bien entendu !' : rising ? 'La deuxième note était plus haute. Réécoute si tu veux.' : 'La deuxième note était plus basse. Réécoute si tu veux.');
        if (correct) {
          pose('success');
          primary.hidden = false;
        }
      };
    });
  }

  function showTimer() {
    select('output').value = seconds + ' s';
    select('.timer progress').value = lesson.value - seconds;
  }

  function pauseTimer() {
    clearInterval(tick);
    running = false;
    if (seconds > 0) primary.textContent = 'Reprendre l’exercice';
  }

  function runTimer() {
    running = true;
    primary.textContent = 'Mettre en pause';
    const end = performance.now() + seconds * 1000;
    tick = setInterval(() => {
      seconds = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      showTimer();
      if (seconds === 0) {
        pauseTimer();
        primary.textContent = 'Continuer';
        pose('success');
      }
    }, 100);
  }

  primary.onclick = () => {
    if (example || (didStart && (!timed || seconds === 0))) { onFinish(sing ? resultKind ?? 'silence' : melody ? 'ear' : undefined); return; }
    if (running) { pauseTimer(); stopVoice(); pose('idle'); return; }
    if (!didStart && profile.read) {
      pose('speaking');
      speak(lesson.instruction, profile, () => {
        if (!disposed && (!timed || seconds > 0) && !document.hidden) pose('idle');
      });
    }
    didStart = true;
    if (timed) runTimer();
    else primary.textContent = 'Continuer';
  };

  function onVisibilityChange() {
    if (!document.hidden) return;
    stopVoice();
    requested = false;
    autoMic = false;
    if (sing) stopMicro();
    stopExample();
    if (running) pauseTimer();
    if (example) primary.disabled = !heard || (sing && !resultKind);
    if (sing) micState('muted');
    else if (art.dataset.pose === 'speaking') pose('idle');
  }

  document.addEventListener('visibilitychange', onVisibilityChange);
  return () => {
    disposed = true;
    clearInterval(tick);
    clearTimeout(soundEnd);
    stopVoice();
    stopMicro();
    audio.close();
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
