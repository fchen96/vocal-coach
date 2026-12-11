import {StudioAudio} from '../audio/studio.js';
import {mascot, preloadPoses} from '../assets.js';

const noteNames = ['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];
function noteName(hz) {
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  return noteNames[midi % 12] + (Math.floor(midi / 12) - 1);
}
export function startSession(root, {stage, difficulty, calibration, preferredHz, voice, onFinish}) {
  const audio = new StudioAudio();
  const required = [2,3,4][difficulty] || 2;
  const targets = [preferredHz || [261.63,329.63,392][difficulty] || 261.63, 329.63, 392, 440];
  let step = 0, mode = 'muted', since = null, previousTime = null, best = 0, measured = false;
  let completed = 0, disposed = false, stablePitch = [], lastPhrase = '', toneTimeout;
  preloadPoses(stage);
  root.innerHTML = `<section class="panel studio"><p class="eyebrow" id="step"></p><h1 id="exercise"></h1>
    <p id="instruction"></p><img class="mascot" alt="Mélodie" width="220" height="220">
    <div class="status" id="feedback" aria-live="polite"></div><div class="meter" aria-hidden="true"><i hidden></i></div>
    <div class="mono" id="reading"></div><progress id="hold" value="0" max="${required}" aria-label="Durée de tenue"></progress>
    <div class="actions"><button id="reference">♪ Écouter la note</button><button class="primary" id="mic">Activer le micro</button></div>
    <div class="actions"><button id="finish" class="back"></button><button id="coach" class="back">Écouter la consigne</button></div></section>`;
  const el = id => root.querySelector('#' + id);
  const marker = root.querySelector('.meter i');
  function feedback(phrase) {
    if (phrase !== lastPhrase) {el('feedback').textContent = phrase; lastPhrase = phrase;}
  }
  function state(next, phrase) {
    mode = next;
    root.querySelector('.mascot').src = mascot(stage,next);
    feedback(phrase);
    el('mic').disabled = next === 'loading';
    el('reference').disabled = el('coach').disabled = ['success','loading','speaking'].includes(next);
    el('mic').textContent = {idle:'Couper le micro', loading:'Activation…',error:'Réessayer le micro',success:calibration?'Garder cette note':'Continuer'}[next] || 'Activer le micro';
    if (next !== 'idle') {
      since = previousTime = null; marker.hidden = true;
      if (next !== 'success') {el('reading').textContent = ''; el('hold').value = 0;}
    }
  }
  function intro() {
    el('step').textContent = calibration ? 'Point de départ' : 'Studio vocal · ' + (step + 1) + ' / 4';
    el('exercise').innerHTML = calibration ? 'Trouve ta note de départ' : 'Tiens un <span class="target">' + noteName(targets[step]) + '</span>';
    el('instruction').textContent = calibration ? 'Chante un « ah » confortable et régulier pendant une seconde.' : 'Écoute la note, puis tiens-la pendant ' + required + ' secondes.';
    el('reference').hidden = calibration;
    el('hold').max = calibration ? 1 : required;
    el('finish').textContent = calibration ? 'Passer le test' : 'Terminer la séance';
    state('muted','Micro coupé');
  }
  function sample(hz, now) {
    if (disposed || mode !== 'idle') return;
    if (!hz) {
      feedback('J’écoute… Chante une note.');
      el('reading').textContent = ''; marker.hidden = true; el('hold').value = 0;
      since = previousTime = null; stablePitch = []; return;
    }
    measured = true;
    const target = calibration ? stablePitch[0] || hz : targets[step];
    const cents = Math.round(1200 * Math.log2(hz / target));
    const good = Math.abs(cents) <= (calibration ? 35 : 25);
    marker.hidden = false; marker.style.left = Math.max(1,Math.min(99,50 + cents / 2)) + '%';
    el('reading').textContent = noteName(hz) + ' · ' + Math.round(hz) + ' Hz' + (calibration ? '' : ' · ' + (cents > 0 ? '+' : '') + cents + ' cents');
    feedback(good ? 'Garde cette note' : calibration ? 'Tiens la même hauteur' : cents < 0 ? 'Monte légèrement' : 'Descends légèrement');
    if (!good || (previousTime && now - previousTime > 240)) {since = null; stablePitch = [];}
    previousTime = now;
    if (calibration) stablePitch.push(hz);
    if (good) since ??= now;
    const held = since === null ? 0 : (now - since) / 1000;
    el('hold').value = held; best = Math.max(best,held);
    if (held < el('hold').max) return;
    if (!calibration) completed++;
    audio.stop();
    state('success',calibration ? 'Note de départ trouvée' : 'Bravo, note tenue !');
  }
  function silence() {
    clearTimeout(toneTimeout); audio.stop();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  async function microphone() {
    if (mode === 'success') {
      if (calibration) {
        const hz = stablePitch.reduce((a,b) => a+b,0) / stablePitch.length;
        onFinish({hz:440 * 2 ** (Math.round(12 * Math.log2(hz / 440)) / 12)}); return;
      }
      if (++step === targets.length) {onFinish({best, completed, measured}); return;}
      intro(); return;
    }
    if (mode === 'idle') {silence(); state('muted','Micro coupé'); return;}
    silence(); stablePitch = [];
    state('loading','Ouverture du micro…');
    try {
      await audio.listen(sample, () => {if (!disposed) {audio.stop(); state('error','Micro déconnecté. Rebranche-le puis réessaie.');}});
      if (!disposed && mode === 'loading') state('idle','J’écoute… Chante une note.');
    } catch (error) {
      if (disposed || mode !== 'loading') return;
      audio.stop();
      state('error', error.name === 'NotAllowedError' ? 'Micro bloqué. Autorise le micro dans les réglages du site, puis réessaie.' : 'Micro indisponible. Vérifie ton appareil puis réessaie.');
    }
  }
  el('mic').onclick = microphone;
  el('finish').onclick = () => onFinish(calibration ? {} : {best,completed,measured});
  el('reference').onclick = async () => {
    if (mode === 'success' || mode === 'loading') return;
    silence(); state('speaking','Écoute la note de référence');
    try {await audio.reference(targets[step]);} catch {if (!disposed) state('error','Lecture audio indisponible.'); return;}
    if (!disposed && mode === 'speaking') toneTimeout = setTimeout(() => state('muted','À toi de chanter'),1250);
  };
  if (!('speechSynthesis' in window)) el('coach').hidden = true;
  el('coach').onclick = () => {
    if (mode === 'success' || mode === 'loading') return;
    silence(); state('speaking','Mélodie parle');
    const utterance = new SpeechSynthesisUtterance(el('exercise').textContent + '. ' + el('instruction').textContent);
    utterance.lang = 'fr-FR'; utterance.rate = voice === 'calme' ? 0.85 : 1;
    utterance.onend = utterance.onerror = () => {if (!disposed && mode === 'speaking') state('muted','À toi de chanter');};
    speechSynthesis.speak(utterance);
  };
  function pause() {
    if (document.hidden && mode !== 'success') {silence(); state('muted','Micro en pause');}
  }
  document.addEventListener('visibilitychange',pause);
  intro();
  return () => {disposed = true; document.removeEventListener('visibilitychange',pause); silence(); audio.close();};
}
