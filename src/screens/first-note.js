import {StudioAudio} from '../audio/studio.js';
import {illustration} from '../assets.js';
import {icon} from '../icons.js';
import {outcomes} from '../content/first-note.js';
import {animateMascot} from './mascot-motion.js';

const references = { medium: 196, lower: 174.61 };
const progressLabels = ['Écouter', 'Fredonner', 'Bilan'];

export function startFirstNote(root, {level, exercise, onFinish}) {
  const audio = new StudioAudio();
  const earOnly = exercise.notes.length > 1;
  let screen = 'listen', reference = 'medium', listened = false, playing = false, disposed = false;
  let epoch = 0, playbackEnd, micState = 'muted', lastResult, stableSince, samples = [];
  let setPose, feedbackText;
  const pick = selector => root.querySelector(selector);
  const control = (label, id, type, glyph) => `<button class="button ${type}" id="${id}" type="button">${glyph ? icon(glyph) : ''}<span>${label}</span></button>`;

  function stopAudio() {
    epoch++;
    clearTimeout(playbackEnd);
    playing = false;
    audio.stop();
  }

  function listenCard() {
    return `<div class="note-audio">
      <strong>${earOnly ? 'Motif de référence' : reference === 'lower' ? 'Note de référence plus grave' : 'Note de référence'}</strong>
      ${control(listened ? 'Réécouter' : 'Jouer l’exemple', 'reference', 'secondary', 'play')}
      <p class="note-audio-status" role="status"></p>
    </div>`;
  }

  function view(next) {
    stopAudio();
    screen = next;
    micState = 'muted';
    const steps = next === 'listen' ? 1 : 2;
    const views = {
      listen: ['Écoute l’exemple', 'Écoute une fois, puis imagine le son avant de fredonner.', listenCard(),
        control(earOnly ? 'Pratiquer à l’oreille' : 'Fredonner à mon tour', 'continue', 'primary', 'next') +
        (earOnly ? '' : control('Pratiquer à l’oreille', 'by-ear', 'subtle'))],
      mic: ['Activer le micro ?', 'Melody utilise le micro pendant ton essai pour estimer la hauteur de ta voix.', '',
        control('Activer le micro', 'mic', 'primary', 'mic') + control('Continuer à l’oreille', 'by-ear', 'subtle')],
      practice: ['Fredonne à ton tour', exercise.instruction,
        `<div class="note-meter">
          <div class="note-meter-band" aria-hidden="true"><span>Zone cible</span><i hidden></i></div>
          <div class="note-feedback" role="status">${icon('info')}<span>Approche-toi du micro et fredonne doucement.</span></div>
        </div>
        <div class="note-micro"><span class="note-micro-status" role="status"></span>${control('Activer le micro','mic','secondary','mic')}</div>
        ${control(reference === 'lower' ? 'Reprendre la note initiale' : 'Essayer une note plus grave', 'lower', 'subtle')}`,
        control('Terminer l’essai', 'finish', 'primary', 'next') + control('Continuer à l’oreille','by-ear','subtle')],
      denied: ['Le micro est indisponible', 'Vérifie le micro et les autorisations du site, puis réessaie.',
        '<p class="note-incident">Tu peux aussi poursuivre l’exercice à l’oreille.</p>',
        control('Réessayer le micro', 'mic', 'secondary', 'replay') + control('Continuer à l’oreille', 'by-ear', 'primary')],
      ear: ['Pratique à l’oreille', exercise.instruction, listenCard(),
        control('Terminer sans mesure', 'finish', 'primary', 'next') + (earOnly ? '' : control('Revenir au micro', 'to-mic', 'subtle'))]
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
    bind('back-note', () => next === 'listen' ? location.replace('#accueil') : view('listen'));
    bind('reference', play);
    bind('continue', () => view(earOnly ? 'ear' : 'mic'));
    bind('by-ear', () => view('ear'));
    bind('to-mic', () => view('mic'));
    bind('mic', toggleMicrophone);
    bind('lower', () => {
      reference = reference === 'lower' ? 'medium' : 'lower';
      listened = false; lastResult = undefined;
      view('listen');
    });
    bind('finish', () => {
      stopAudio();
      onFinish(screen === 'ear' ? 'ear' : lastResult ?? 'silence');
    });
    if (next === 'practice') updateMicrophone(micState);
    updateReferenceButtons();
  }

  function updateReferenceButtons() {
    for (const id of ['continue','to-mic']) {
      const button = pick('#' + id);
      if (button) button.disabled = !listened || playing;
    }
  }

  async function play() {
    const button = pick('#reference');
    const status = pick('.note-audio-status');
    if (playing) {
      stopAudio();
      button.querySelector('span').textContent = 'Réécouter';
      status.textContent = '';
      setPose('idle');
      updateReferenceButtons();
      return;
    }
    const version = ++epoch;
    playing = true;
    updateReferenceButtons();
    setPose('speaking');
    button.querySelector('span').textContent = 'Arrêter l’écoute';
    status.textContent = 'Écoute en cours…';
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
      status.textContent = 'Le son est indisponible. Réessaie ou poursuis à l’oreille.';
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
    status.innerHTML = mode === 'idle' ? icon('mic') + 'Micro actif' : mode === 'loading' ? 'Activation…' : icon('micOff') + 'Micro coupé';
    mic.querySelector('span').textContent = mode === 'idle' ? 'Couper le micro' : mode === 'loading' ? 'Activation…' : 'Activer le micro';
    mic.disabled = mode === 'loading';
    setPose(mode);
    if (mode === 'muted') signal('Écoute en pause', 'pause');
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

  async function toggleMicrophone() {
    if (micState === 'idle') {
      stopAudio();
      updateMicrophone('muted');
      return;
    }
    if (micState === 'loading') return;
    if (screen !== 'practice') view('practice');
    const version = ++epoch;
    samples = [];
    stableSince = undefined;
    updateMicrophone('loading');
    try {
      await audio.listen(sample, () => {
        if (disposed || version !== epoch) return;
        micState = 'muted';
        view('denied');
      });
      if (!disposed && version === epoch) updateMicrophone('idle');
    } catch {
      if (disposed || version !== epoch) return;
      micState = 'muted';
      view('denied');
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
    if (micState === 'idle' || micState === 'loading') {
      stopAudio();
      updateMicrophone('muted');
    }
  }

  document.addEventListener('visibilitychange',pause);
  view('listen');
  return () => {
    disposed = true;
    stopAudio();
    audio.close();
    document.removeEventListener('visibilitychange',pause);
  };
}
