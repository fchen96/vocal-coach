import {StudioAudio} from '../audio/studio.js';
import {recordTake, showTake} from '../audio/take.js';
import {speak, stopVoice} from '../audio/voice.js';
import {illustration} from '../assets.js';
import {animateMascot} from './mascot-motion.js';
import {practiceBeats} from '../profile.js';

const microphoneLabels = {
  muted: ['Micro coupé', 'Enregistrer ma voix'],
  loading: ['Activation du micro…', 'Annuler'],
  idle: ['Enregistrement en cours', 'Arrêter l’enregistrement'],
  stopping: ['Préparation de ta prise…', 'Activation…'],
  ready: ['Enregistrement prêt à écouter', 'Recommencer'],
  error: ['Micro indisponible', 'Réessayer le micro']
};

export function startSession(root, {level, lesson, profile, group, origin, onFinish, onSkip}) {
  const audio = new StudioAudio();
  const base = profile.preferredHz >= 100 && profile.preferredHz <= 350 ? profile.preferredHz : 196;
  const timed = lesson.kind === 'timer';
  const pitch = lesson.kind === 'pitch';
  const direction = lesson.kind === 'direction';
  const sing = pitch || lesson.kind === 'melody';
  const beats = lesson.kind === 'beat';
  const example = pitch || direction || beats || lesson.kind === 'melody';
  const rising = Math.random() >= 0.5;
  let mode = 'muted', listeningFeedback = '', previousSample = '', sampleCount = 0;
  let resultKind, capture, take, disposeTake, microEpoch = 0, capTime;
  let tick, soundEnd, running = false, didStart = false, disposed = false, playing = false, heard = false;
  let seconds = timed ? lesson.value : 0;
  const step = group.lessons.findIndex(item => item.index === lesson.index) + 1;
  root.innerHTML = `
    <section class="lesson surface">
      <header class="lesson-progress">
        <a class="quiet-link" href="#${origin}">‹ ${origin === 'accueil' ? 'Studio' : 'Parcours'}</a>
        ${origin === 'accueil' ? '<div><p>Exercice guidé</p></div>' : `
          <div><p>${group.title}</p><progress value="${step}" max="${group.lessons.length}" aria-label="Position dans le thème"></progress></div>
          <span>${step} / ${group.lessons.length}</span>`}
      </header>
      <div class="lesson-art">${illustration(level, pitch ? 'muted' : 'idle')}</div>
      <div class="lesson-body">

        <h1 class="page-title">${lesson.title}</h1>
        <p class="lesson-instruction">${lesson.instruction}</p>
        ${timed ? `<div class="timer"><progress aria-label="Temps d’exercice" max="${lesson.value}" value="0"></progress><output>${seconds} s</output></div>` : ''}
        ${example ? `<button id="example" class="button secondary">${beats ? 'Jouer les battements' : direction ? 'Écouter les deux notes' : pitch ? 'Écouter la note' : 'Écouter le motif'}</button>` : ''}
        ${direction ? '<div class="directions" hidden><button class="button secondary" data-answer="up">↑ Plus haute</button><button class="button secondary" data-answer="down">↓ Plus basse</button></div>' : ''}
        ${sing ? '<div class="mic-area" data-mic="muted"><span class="mic-state" role="status">Micro coupé</span><button class="button primary mic-button" id="mic" disabled>Enregistrer ma voix</button></div><div class="take-player"></div><button hidden class="quiet-link" id="hear-only" type="button">S’exercer à l’oreille</button>' : ''}
        ${example ? '<p class="live" id="feedback" role="status"></p>' : ''}
        <div class="lesson-actions">
          <button class="button primary" id="practice" ${(example && !direction) ? 'disabled' : ''}>${sing ? 'Terminer la leçon' : example ? 'Continuer' : 'Démarrer l’exercice'}</button>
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
    mic.disabled = state === 'stopping' || !heard || playing;
    mic.classList.toggle('danger', state === 'idle');
    select('#hear-only').hidden = state !== 'error';
    mic.textContent = action;
    exampleButton.disabled = ['loading','idle','stopping'].includes(state);
    previousSample = '';
    sampleCount = 0;
    feedback(message);
    pose(state === 'ready' || state === 'stopping' ? 'idle' : state);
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
  }

  function stopCapture() {
    microEpoch++;
    clearTimeout(capTime);
    capture?.stop();
    capture = null;
    audio.stop();
  }

  if (mic) {
    select('#hear-only').onclick = () => {
      resultKind = 'ear';
      micState('muted', 'Pratique à l’oreille. Tu peux écouter l’exemple à nouveau.');
      primary.disabled = false;
    };
    mic.onclick = async () => {
      if (mode === 'loading') { stopCapture(); micState('muted'); return; }
      if (mode === 'idle') {
        clearTimeout(capTime);
        micState('stopping');
        capture?.stop();
        return;
      }
      const retry = mode === 'error';
      stopExample();
      const version = ++microEpoch;
      resultKind = undefined;
      take = null;
      disposeTake?.();
      select('.take-player').replaceChildren();
      primary.disabled = true;
      micState('loading');
      try {
        if (!window.MediaRecorder) throw new Error('Enregistreur indisponible');
        const stream = await audio.listen(pitch ? listen : null, () => {
          if (!disposed && version === microEpoch) {
            stopCapture();
            micState('error', 'Le micro s’est déconnecté. Tu peux réessayer.');
          }
        }, {retry});
        if (disposed || version !== microEpoch || !stream) return;
        capture = recordTake(stream);
        micState('idle', pitch ? 'Fredonne quand tu es prêt.' : 'Reprends le motif avec ta voix.');
        capTime = setTimeout(() => mic.click(), 60000);
        const result = await capture.result;
        if (disposed || version !== microEpoch) return;
        stopCapture();
        if (!result) { micState('error', 'La prise est vide. Enregistre quelques secondes, puis réessaie.'); return; }
        take = result;
        disposeTake = showTake(select('.take-player'), take);
        micState('ready', pitch && resultKind === 'matched' ? 'Tu as trouvé la note !' : 'Réécoute ton essai et compare-le à l’exemple.');
        primary.disabled = false;
        primary.focus({preventScroll:true});
      } catch (error) {
        if (disposed || version !== microEpoch) return;
        stopCapture();
        const message = error.name === 'NotAllowedError' ? 'Vérifie les autorisations du site pour réessayer.' : 'Le micro est indisponible sur cet appareil.';
        micState('error', message);
      }
    };
  }

  function stopExample() {
    clearTimeout(soundEnd);
    audio.stop();
    playing = false;
    if (mic && heard) mic.disabled = ['stopping','idle'].includes(mode);
    if (exampleButton) exampleButton.textContent = originalExample;
  }

  if (exampleButton) exampleButton.onclick = async () => {
    if (playing) {
      stopExample();
      pose('idle');
      feedback('');
      return;
    }
    if (sing) micState(take ? 'ready' : 'muted');
    const notes = beats ? [0,0,0,0] : direction ? (rising ? [0,7] : [7,0]) : lesson.value;
    const frequencies = notes.map(note => (beats ? 720 : base) * 2 ** (note / 12));
    playing = true;
    if (mic) mic.disabled = true;
    pose('speaking');
    exampleButton.textContent = 'Arrêter l’écoute';
    feedback('');
    try {
      const duration = await audio.playNotes(frequencies, beats ? 60 / (practiceBeats[profile.tempo] ?? practiceBeats.naturel) : pitch ? 1.45 : 0.55);
      if (disposed || duration === null) return;
      soundEnd = setTimeout(() => {
        stopExample();
        pose('idle');
        heard = true;
        if (direction) select('.directions').hidden = false;
        else if (sing) mic.disabled = false;
        else primary.disabled = false;
      }, duration);
    } catch {
      if (disposed) return;
      stopExample();
      pose('idle');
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
    if (example || (didStart && (!timed || seconds === 0))) { onFinish(take, sing ? resultKind ?? (pitch ? 'silence' : 'recorded') : undefined); return; }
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
    const wasCapturing = ['loading','idle','stopping'].includes(mode);
    if (wasCapturing) stopCapture();
    stopExample();
    if (running) pauseTimer();
    if (sing) micState(take ? 'ready' : 'muted');
    else if (art.dataset.pose === 'speaking') pose('idle');
  }

  document.addEventListener('visibilitychange', onVisibilityChange);
  return () => {
    disposed = true;
    clearInterval(tick);
    clearTimeout(soundEnd);
    stopVoice();
    stopCapture();
    disposeTake?.();
    audio.close();
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
