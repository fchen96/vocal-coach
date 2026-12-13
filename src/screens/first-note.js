import {StudioAudio} from '../audio/studio.js';
import {recordTake, showTake} from '../audio/take.js';
import {illustration} from '../assets.js';
import {icon} from '../icons.js';
import {outcomes} from '../content/first-note.js';
import {animateMascot} from './mascot-motion.js';

const references = { medium: 196, lower: 174.61 };
const progressLabels = ['Écouter', 'Fredonner', 'Bilan'];

export function startFirstNote(root, {level, exercise, ear = false, returnTo = 'accueil', onFinish}) {
  const audio = new StudioAudio();
  const measuresPitch = exercise.notes.length === 1;
  let screen = 'listen', reference = 'medium', listened = false, playing = false, disposed = false;
  let epoch = 0, playbackEnd, micState = 'muted', lastResult, stableSince, samples = [];
  let setPose, feedbackText, capture, take, disposeTake, clock, startedAt;
  let incidentMessage;
  const pick = selector => root.querySelector(selector);
  const control = (label, id, type, glyph) => `<button class="button ${type}" id="${id}" type="button">${glyph ? icon(glyph) : ''}<span>${label}</span></button>`;

  function stopAudio() {
    epoch++;
    clearTimeout(playbackEnd);
    clearInterval(clock);
    capture?.stop();
    capture = null;
    playing = false;
    audio.stop();
  }

  function listenCard() {
    return `<div class="note-audio">
      <strong>${!measuresPitch ? 'Motif de référence' : reference === 'lower' ? 'Note de référence plus grave' : 'Note de référence'}</strong>
      ${control(listened ? 'Réécouter' : 'Jouer l’exemple', 'reference', 'secondary', 'play')}
      <p class="note-audio-status" role="status"></p>
    </div>`;
  }

  function view(next) {
    stopAudio();
    disposeTake?.();
    take = null;
    screen = next;
    micState = 'muted';
    const steps = next === 'listen' ? 1 : 2;
    const views = {
      listen: ['Écoute l’exemple', 'Écoute une fois, puis imagine le son avant de fredonner.', listenCard(),
        control('Je suis prêt à chanter', 'continue', 'primary', 'next') + control('S’exercer à l’oreille', 'by-ear', 'subtle')],
      practice: ['À toi de chanter', exercise.instruction,
        `<div class="note-micro" data-mic="muted">
          <span class="note-micro-status" role="status">Micro coupé</span>
          <time class="take-clock" aria-hidden="true">0:00</time>
        </div>
        ${measuresPitch ? `<div class="note-meter">
          <div class="note-meter-band" aria-hidden="true"><span>Zone cible</span><i hidden></i></div>
          <div class="note-feedback" role="status"></div>
        </div>` : ''}
        <div class="take-player"></div>
        ${measuresPitch ? control(reference === 'lower' ? 'Reprendre la note initiale' : 'Essayer une note plus grave', 'lower', 'subtle') : ''}`,
        control('Enregistrer ma voix','mic','primary','mic') + control('S’exercer à l’oreille', 'by-ear', 'subtle') + '<div id="take-actions" hidden>' +
        control('Terminer l’essai', 'finish', 'primary', 'next') + control('Recommencer', 'retry', 'secondary', 'replay') + '</div>'],
      denied: ['Le micro est indisponible', incidentMessage,
        '<p class="note-incident">Tu peux aussi poursuivre l’exercice à l’oreille.</p>',
        control('Réessayer le micro', 'mic', 'primary', 'replay') + control('S’exercer à l’oreille', 'by-ear', 'subtle')],
      ear: ['Pratique à l’oreille', exercise.instruction, listenCard(),
        control('Terminer sans mesure', 'finish', 'primary', 'next') + control('Revenir au micro', 'to-mic', 'subtle')]
    };
    const [title, description, body, buttons] = views[next];
    const pose = next === 'denied' ? 'error' : next === 'practice' ? micState : 'idle';
    root.innerHTML = `<section class="note-flow surface">
      <header class="note-step"><button id="back-note" class="quiet-link" type="button">‹ Retour</button><div><span>${progressLabels[steps-1]} · ${steps} / 3</span><progress aria-label="Progression de l’essai" value="${steps}" max="3"></progress></div></header>
      <div class="note-main"><div class="note-art">${illustration(level, pose)}</div>
        <h1 class="page-title" tabindex="-1">${title}</h1><p class="note-description">${description}</p>${body}
      </div>
      <div class="note-actions">${buttons}</div>
    </section>`;
    setPose = animateMascot(pick('.art'), level);
    feedbackText = '';
    pick('h1').focus({preventScroll:true});
    const bind = (id, fn) => {const button = pick('#' + id); if (button) button.onclick = fn;};
    bind('back-note', () => next === 'listen' ? location.replace('#' + returnTo) : view('listen'));
    bind('reference', play);
    bind('continue', () => view('practice'));
    bind('by-ear', () => view('ear'));
    bind('to-mic', () => view('practice'));
    bind('mic', () => toggleMicrophone(next === 'denied'));
    bind('retry', () => { view('practice'); void toggleMicrophone(); });
    bind('lower', () => {
      reference = reference === 'lower' ? 'medium' : 'lower';
      listened = false; lastResult = undefined;
      view('listen');
    });
    bind('finish', () => {
      if (screen === 'ear' ? !listened || playing : !take) return;
      stopAudio();
      onFinish(screen === 'ear' ? 'ear' : measuresPitch ? lastResult ?? 'silence' : 'recorded', take);
    });
    if (next === 'practice') updateMicrophone(micState);
    updateReferenceButtons();
  }

  function updateReferenceButtons() {
    for (const id of ['continue','to-mic','by-ear', ...(screen === 'ear' ? ['finish'] : [])]) {
      const button = pick('#' + id);
      if (button) button.disabled = !listened || playing;
    }
  }

  async function play() {
    const button = pick('#reference');
    const status = pick('.note-audio-status');
    if (playing) {
      stopAudio();
      button.querySelector('span').textContent = listened ? 'Réécouter' : 'Jouer l’exemple';
      status.textContent = 'Exemple arrêté.';
      setPose('idle');
      updateReferenceButtons();
      return;
    }
    const version = ++epoch;
    playing = true;
    updateReferenceButtons();
    setPose('speaking');
    button.querySelector('span').textContent = 'Arrêter l’écoute';
    status.textContent = 'Exemple en cours…';
    try {
      const notes = exercise.notes.map(offset => references[reference] * 2 ** (offset / 12));
      const duration = await audio.playNotes(notes, notes.length > 1 ? .55 : 1.05);
      if (disposed || version !== epoch || duration === null) return;
      playbackEnd = setTimeout(() => {
        playing = false;
        listened = true;
        button.querySelector('span').textContent = 'Réécouter';
        status.textContent = 'Exemple terminé.';
        setPose('idle');
        updateReferenceButtons();
      },duration);
    } catch {
      if (disposed || version !== epoch) return;
      playing = false;
      button.querySelector('span').textContent = 'Réessayer';
      status.textContent = 'Le son est indisponible. Réessaie pour écouter l’exemple.';
      setPose('idle');
      updateReferenceButtons();
    }
  }

  function updateMicrophone(mode) {
    micState = mode;
    const mic = pick('#mic');
    const status = pick('.note-micro-status');
    const block = pick('.note-micro');
    if (!status || !mic) return;
    block.dataset.mic = mode;
    const entries = {
      muted: ['Micro coupé', 'Enregistrer ma voix', 'mic'],
      loading: ['Activation du micro…', 'Annuler', 'stop'],
      idle: ['Enregistrement en cours', 'Arrêter l’enregistrement', 'stop'],
      stopping: ['Préparation de ta prise…', 'Enregistrement en cours de préparation', 'stop'],
      ready: ['Enregistrement prêt à écouter', 'Enregistrer ma voix', 'mic']
    };
    const [label, action, glyph] = entries[mode];
    status.textContent = label;
    mic.innerHTML = icon(glyph) + '<span>' + action + '</span>';
    mic.disabled = mode === 'stopping';
    if (pick('#by-ear')) pick('#by-ear').hidden = !['muted','loading'].includes(mode);
    mic.hidden = mode === 'ready';
    mic.classList.toggle('danger', mode === 'idle');
    if (pick('#lower')) pick('#lower').hidden = mode !== 'muted';
    setPose(['stopping','ready'].includes(mode) ? 'idle' : mode);
  }

  function signal(label, glyph, kind = 'neutral', cents = null) {
    const line = pick('.note-feedback');
    if (!line) return;
    if (feedbackText !== label) {
      line.innerHTML = icon(glyph) + '<span>' + label + '</span>';
      feedbackText = label;
    }
    line.dataset.kind = kind;
    const marker = pick('.note-meter-band i');
    marker.hidden = cents === null;
    if (cents !== null) marker.style.left = Math.max(4, Math.min(96, 50 + cents / 5)) + '%';
  }

  function sample(hz, now) {
    if (screen !== 'practice' || micState !== 'idle') return;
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
      if (kind === 'matched') setPose('success');
    }
    const outcome = outcomes[kind];
    signal(outcome.label, outcome.icon, kind, cents);
  }

  async function toggleMicrophone(retry = false) {
    if (micState === 'idle') {
      clearInterval(clock);
      updateMicrophone('stopping');
      capture?.stop();
      return;
    }
    if (micState === 'loading') { stopAudio(); updateMicrophone('muted'); return; }
    if (micState === 'stopping') return;
    if (screen !== 'practice') view('practice');
    const version = ++epoch;
    samples = [];
    stableSince = undefined;
    lastResult = undefined;
    updateMicrophone('loading');
    try {
      if (!window.MediaRecorder) throw new Error('Enregistreur indisponible');
      const stream = await audio.listen(measuresPitch ? sample : null, () => {
        if (!disposed && version === epoch) { incidentMessage = 'Le micro s’est déconnecté. Rebranche-le puis réessaie.'; view('denied'); }
      }, {retry});
      if (disposed || version !== epoch || !stream) return;
      capture = recordTake(stream);
      updateMicrophone('idle');
      startedAt = performance.now();
      clock = setInterval(() => {
        const seconds = Math.floor((performance.now() - startedAt) / 1000);
        pick('.take-clock').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
        if (seconds >= 60) void toggleMicrophone();
      }, 200);
      const result = await capture.result;
      if (disposed || version !== epoch) return;
      stopAudio();
      if (!result) {
        incidentMessage = 'La prise est vide. Enregistre quelques secondes, puis réessaie.';
        view('denied');
        return;
      }
      take = result;
      disposeTake = showTake(pick('.take-player'), take);
      updateMicrophone('ready');
      pick('#take-actions').hidden = false;
      pick('#finish').focus({preventScroll: true});
    } catch (error) {
      if (!disposed && version === epoch) {
        incidentMessage = error.name === 'NotAllowedError' ? 'Le micro est bloqué. Vérifie les autorisations du site.' : 'Le micro ou l’enregistrement est indisponible sur cet appareil.';
        view('denied');
      }
    }
  }

  function pause() {
    if (!document.hidden) return;
    if (playing) {
      stopAudio();
      pick('#reference span').textContent = listened ? 'Réécouter' : 'Jouer l’exemple';
      pick('.note-audio-status').textContent = '';
      setPose('idle');
      updateReferenceButtons();
    }
    if (['idle','loading','stopping'].includes(micState)) {
      stopAudio();
      updateMicrophone('muted');
      pick('.note-micro-status').textContent = 'Micro coupé. Relance l’enregistrement pour reprendre.';
    }
  }

  document.addEventListener('visibilitychange',pause);
  view(ear ? 'ear' : 'listen');
  return () => {
    disposed = true;
    stopAudio();
    audio.close();
    disposeTake?.();
    document.removeEventListener('visibilitychange',pause);
  };
}
