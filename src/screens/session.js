import {StudioAudio} from '../audio/studio.js';
import {speak, stopVoice} from '../audio/voice.js';
import {illustration, mascot, preloadPoses, stages} from '../assets.js';
import {practiceBeats} from '../profile.js';

const microphoneLabels = {
  muted: ['Micro coupé', 'Activer le micro'],
  loading: ['Connexion au micro…', 'Activation…'],
  idle: ['Micro actif', 'Couper le micro'],
  error: ['Micro indisponible', 'Réessayer le micro']
};

export function startSession(root, {level, lesson, profile, onFinish}) {
  const audio = new StudioAudio();
  const base = profile.preferredHz >= 100 && profile.preferredHz <= 350 ? profile.preferredHz : 196;
  const timed = lesson.kind === 'timer';
  const pitch = lesson.kind === 'pitch';
  const direction = lesson.kind === 'direction';
  const beats = lesson.kind === 'beat';
  const example = pitch || direction || beats || lesson.kind === 'melody';
  const rising = Math.random() >= 0.5;
  let mode = 'muted', listeningFeedback = '', previousSample = '', sampleCount = 0;
  let tick, soundEnd, running = false, didStart = false, disposed = false, playing = false, heard = false;
  let seconds = timed ? lesson.value : 0;
  preloadPoses(level);
  root.innerHTML = `
    <section class="lesson surface">
      <div class="lesson-art">${illustration(level, pitch ? 'muted' : 'idle')}</div>
      <div class="lesson-body">
        <a class="quiet-link" href="#parcours">‹ Mon parcours</a>
        <p class="eyebrow">${stages[level].name} · Leçon ${lesson.index + 1} sur 20</p>
        <h1 class="page-title">${lesson.title}</h1>
        <p class="lesson-instruction">${lesson.instruction}</p>
        ${timed ? `<div class="timer"><progress aria-label="Temps d’exercice" max="${lesson.value}" value="0"></progress><output>${seconds} s</output></div>` : ''}
        ${example ? `<button id="example" class="button secondary">${beats ? 'Jouer les battements' : direction ? 'Écouter les deux notes' : pitch ? 'Écouter la note' : 'Écouter le motif'}</button>` : ''}
        ${direction ? '<div class="directions" hidden><button class="button secondary" data-answer="up">↑ Plus haute</button><button class="button secondary" data-answer="down">↓ Plus basse</button></div>' : ''}
        ${pitch ? '<div class="mic-area" data-mic="muted"><span class="mic-state" role="status">Micro coupé</span><button class="button mic-button" id="mic">Activer le micro</button></div>' : ''}
        ${example ? '<p class="live" id="feedback" role="status"></p>' : ''}
        <div class="lesson-actions">
          <button class="button primary" id="practice">${timed || !example ? 'Démarrer l’exercice' : 'J’ai fait l’exercice'}</button>
        </div>
      </div>
    </section>`;
  const select = selector => root.querySelector(selector);
  const primary = select('#practice');
  const mic = select('#mic');
  const exampleButton = select('#example');
  const originalExample = exampleButton?.textContent;
  const art = select('.art');

  function pose(state) {
    art.dataset.pose = state;
    art.querySelector('img').src = mascot(level, state);
  }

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
    if (sampleCount === 4) feedback(message);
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
        if (direction) {
          heard = true;
          select('.directions').hidden = false;
        }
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
        if (correct) pose('success');
        primary.hidden = false;
        primary.textContent = 'Continuer';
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
    if (running) { pauseTimer(); stopVoice(); return; }
    if (!didStart && profile.read) speak(lesson.instruction, profile);
    didStart = true;
    if (timed) runTimer();
    else primary.textContent = 'J’ai fait l’exercice';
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
