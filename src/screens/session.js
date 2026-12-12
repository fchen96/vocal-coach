import {StudioAudio} from '../audio/studio.js';
import {speak, stopVoice} from '../audio/voice.js';
import {illustration} from '../assets.js';
import {animateMascot} from './mascot-motion.js';
import {practiceBeats} from '../profile.js';

const microphoneLabels = {
  muted: ['Micro coupé', 'Activer le micro'],
  loading: ['Connexion au micro…', 'Activation…'],
  idle: ['Micro actif', 'Couper le micro'],
  error: ['Micro indisponible', 'Réessayer le micro']
};

export function startSession(root, {level, lesson, profile, group, onFinish, onSkip}) {
  const audio = new StudioAudio();
  const base = profile.preferredHz >= 100 && profile.preferredHz <= 350 ? profile.preferredHz : 196;
  const timed = lesson.kind === 'timer';
  const pitch = lesson.kind === 'pitch';
  const direction = lesson.kind === 'direction';
  const beats = lesson.kind === 'beat';
  const example = pitch || direction || beats || lesson.kind === 'melody';
  const rising = Math.random() >= 0.5;
  let mode = 'muted', listeningFeedback = '', previousSample = '', sampleCount = 0;
  let matched = false;
  let tick, soundEnd, running = false, didStart = false, disposed = false, playing = false, heard = false;
  let seconds = timed ? lesson.value : 0;
  const step = group.lessons.findIndex(item => item.index === lesson.index) + 1;
  root.innerHTML = `
    <section class="lesson surface">
      <header class="lesson-progress">
        <a class="quiet-link" href="#accueil" aria-label="Retour au studio">‹ Studio</a>
        <div><p>${group.title}</p><progress value="${step}" max="${group.lessons.length}" aria-label="Position dans le thème"></progress></div>
        <span>${step} / ${group.lessons.length}</span>
      </header>
      <div class="lesson-art">${illustration(level, pitch ? 'muted' : 'idle')}</div>
      <div class="lesson-body">

        <h1 class="page-title">${lesson.title}</h1>
        <p class="lesson-instruction">${lesson.instruction}</p>
        ${timed ? `<div class="timer"><progress aria-label="Temps d’exercice" max="${lesson.value}" value="0"></progress><output>${seconds} s</output></div>` : ''}
        ${example ? `<button id="example" class="button secondary">${beats ? 'Jouer les battements' : direction ? 'Écouter les deux notes' : pitch ? 'Écouter la note' : 'Écouter le motif'}</button>` : ''}
        ${direction ? '<div class="directions" hidden><button class="button secondary" data-answer="up">↑ Plus haute</button><button class="button secondary" data-answer="down">↓ Plus basse</button></div>' : ''}
        ${pitch ? '<div class="mic-area" data-mic="muted"><span class="mic-state" role="status">Micro coupé</span><button class="button mic-button" id="mic">Activer le micro</button></div>' : ''}
        ${example ? '<p class="live" id="feedback" role="status"></p>' : ''}
        <div class="lesson-actions">
          <button class="button primary" id="practice" ${pitch || (example && !direction) ? 'disabled' : ''}>${example ? 'Continuer' : 'Démarrer l’exercice'}</button>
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
    const [label, action] = microphoneLabels[state];
    select('.mic-area').dataset.mic = state;
    select('.mic-state').textContent = label;
    mic.disabled = state === 'loading';
    mic.textContent = action;
    exampleButton.disabled = state === 'loading';
    previousSample = '';
    sampleCount = 0;
    feedback(message);
    pose(state);
  }

  function listen(hz) {
    if (mode !== 'idle') return;
    let message = 'Fredonne sur une hauteur confortable.';
    if (hz) {
      const distance = Math.log2(hz / base);
      const cents = (distance - Math.round(distance)) * 1200;
      message = Math.abs(cents) < 38 ? 'Tu as trouvé la note !' : cents < 0 ? 'Essaie un peu plus haut.' : 'Essaie un peu plus bas.';
    }
    sampleCount = message === previousSample ? sampleCount + 1 : 0;
    previousSample = message;
    if (sampleCount !== 4) return;
    if (message === 'Tu as trouvé la note !' && !matched) {
      matched = true;
      primary.disabled = false;
      pose('success');
    } else if (message !== 'Tu as trouvé la note !' && art.dataset.pose === 'success') {
      pose('idle');
    }
    feedback(message);
  }

  if (mic) mic.onclick = async () => {
    if (mode === 'idle') {
      audio.stop();
      micState('muted');
      return;
    }
    stopExample();
    micState('loading');
    try {
      await audio.listen(listen, () => {
        if (!disposed) { audio.stop(); micState('error', 'Le micro s’est déconnecté. Tu peux réessayer.'); }
      });
      if (!disposed && mode === 'loading') micState('idle', 'Je t’écoute. Fredonne quand tu es prêt.');
    } catch (error) {
      if (disposed || mode !== 'loading') return;
      audio.stop();
      const message = error.name === 'NotAllowedError' ? 'Autorise le micro dans les réglages du site pour obtenir un retour.' : 'Vérifie ton micro ou poursuis l’exercice à l’oreille.';
      micState('error', message);
    }
  };

  function stopExample() {
    clearTimeout(soundEnd);
    audio.stop();
    playing = false;
    if (exampleButton) exampleButton.textContent = originalExample;
  }

  if (exampleButton) exampleButton.onclick = async () => {
    if (playing) {
      stopExample();
      pose(pitch ? mode : 'idle');
      feedback('');
      return;
    }
    if (pitch) micState('muted');
    const notes = beats ? [0,0,0,0] : direction ? (rising ? [0,7] : [7,0]) : lesson.value;
    const frequencies = notes.map(note => (beats ? 720 : base) * 2 ** (note / 12));
    playing = true;
    pose('speaking');
    exampleButton.textContent = 'Arrêter l’écoute';
    feedback('');
    try {
      const duration = await audio.playNotes(frequencies, beats ? 60 / (practiceBeats[profile.tempo] ?? practiceBeats.naturel) : pitch ? 1.45 : 0.55);
      if (disposed || duration === null) return;
      soundEnd = setTimeout(() => {
        stopExample();
        pose(pitch ? 'muted' : 'idle');
        heard = true;
        if (direction) select('.directions').hidden = false;
        else if (!pitch) primary.disabled = false;
      }, duration);
    } catch {
      if (disposed) return;
      stopExample();
      pose(pitch ? 'muted' : 'idle');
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
    select('progress').value = lesson.value - seconds;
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
    if (example || (didStart && (!timed || seconds === 0))) { onFinish(); return; }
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
    stopExample();
    if (running) pauseTimer();
    if (pitch) micState('muted');
    else if (art.dataset.pose === 'speaking') pose('idle');
  }

  document.addEventListener('visibilitychange', onVisibilityChange);
  return () => {
    disposed = true;
    clearInterval(tick);
    clearTimeout(soundEnd);
    stopVoice();
    audio.close();
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
