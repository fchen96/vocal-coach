import { Microphone, stopMicrophone } from '../audio/microphone.js';
import { canSpeak, speak, stopVoice } from '../audio/voice.js';
import { illustration, portrait } from '../assets.js';
import { icon } from '../icons.js';
import { firstNote, objectives } from '../content/first-note.js';
import { saveProfile } from '../profile.js';
import { animateMascot } from './mascot-motion.js';
import { microphoneButton, reflectMicrophone } from './microphone-control.js';

const greeting = 'Salut, moi c’est Melody ! Tu veux travailler ta justesse, ton souffle ou une petite mélodie ?';
const avatar = `<img class="chat-avatar" src="${portrait(0)}" alt="">`;

export function showConversation(root, profile, thread, choose) {
  const recognitionType = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition, microphone, disposed = false, started = false, requested = false, speaking = false;
  let epoch = 0, speechEpoch = 0, nextTurn, retry = false;
  let audioOn = profile.chatVoice !== false;
  let proposal = thread.proposal;
  root.innerHTML = `<section class="live-panel live-simple surface" aria-label="Conversation avec Melody">
      <header class="live-head">
        <div class="live-title"><h1>Live avec Melody</h1><p>Coach vocal · Démonstration</p></div>
        <button type="button" class="icon-button" id="voice-output"></button>
        <button type="button" class="quiet-link" id="end-live" hidden>Terminer</button>
      </header>
      <div class="voice-art live-art">${illustration(0,'idle')}</div>
      <div class="log" role="log" aria-live="polite" aria-label="Conversation écrite avec Melody"></div>
      <div class="composer"><p class="mic-status" id="live-mic-status" role="status">Micro coupé</p>
        <div class="composer-actions">
          <button type="button" class="button primary" id="start-live">Lancer le live</button>
          ${microphoneButton('talk')}
          <button type="button" class="button secondary" id="text" aria-expanded="false" aria-controls="text-entry">${icon('text')} Écrire</button>
          <a class="quiet-link" id="ear-exercise" href="#premiere-note?mode=oreille" hidden>Pratiquer à l’oreille</a>
        </div>
        <form class="text-entry" id="text-entry" hidden><input name="message" aria-label="Ta réponse" placeholder="Ta réponse…" maxlength="400" required><button type="submit" class="button secondary">Envoyer</button></form>
      </div>
    </section>`;
  const pick = selector => root.querySelector(selector);
  const pose = animateMascot(pick('.art'), 0);
  const log = pick('.log');
  const mic = pick('#talk');
  const voice = pick('#voice-output');
  const form = pick('#text-entry');
  let draft;
  let suggestion;

  function message(text, mine = false, interim = false) {
    const row = document.createElement('div');
    row.className = 'message' + (mine ? ' mine' : '') + (interim ? ' draft' : '');
    if (interim) row.setAttribute('aria-live', 'off');
    if (!mine) row.innerHTML = avatar;
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text;
    row.append(bubble);
    log.append(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  function showSuggestion() {
    suggestion?.remove();
    if (proposal === undefined) return;
    suggestion = document.createElement('div');
    suggestion.className = 'log-cta';
    suggestion.innerHTML = `<a class="button secondary" href="#${proposal ? 'essai-guide' : 'premiere-note'}">${icon('next')} Ouvrir l’exercice</a>`;
    suggestion.firstElementChild.onclick = () => { if (proposal) choose(proposal); };
    log.append(suggestion);
    log.scrollTop = log.scrollHeight;
  }

  function reflectVoice() {
    voice.setAttribute('aria-label', audioOn ? 'Couper la voix de Melody' : 'Activer la voix de Melody');
    voice.setAttribute('aria-pressed', String(audioOn));
    voice.innerHTML = icon(audioOn ? 'sound' : 'mute');
    voice.disabled = !canSpeak;
  }

  function openText() {
    form.hidden = false;
    pick('#ear-exercise').hidden = false;
    pick('#text').setAttribute('aria-expanded', 'true');
    form.elements.message.focus();
  }

  function reply(value) {
    const text = value.trim().slice(0,400);
    if (!text) return '';
    const normalized = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    proposal = /melodi|trois|chanson|morceau/.test(normalized) ? 'chanson'
      : /souffle|confiance|aisance/.test(normalized) ? 'confiance'
      : /tenue|tenir|stabili/.test(normalized) ? 'justesse' : '';
    thread.proposal = proposal;
    const exercise = objectives[proposal] ?? firstNote;
    const response = `Je te propose « ${exercise.title} ». ${exercise.instruction} Tu peux écouter l’exemple puis pratiquer à ton rythme.`;
    suggestion?.remove();
    thread.messages.push({text, mine: true}, {text: response, mine: false});
    message(text, true);
    message(response);
    showSuggestion();
    return response;
  }

  function status(text, error = false) {
    pick('.mic-status').textContent = text;
    pick('.mic-status').dataset.error = String(error);
  }

  function reflect() {
    reflectMicrophone(mic, requested, 'live-mic-status');
    mic.hidden = !started;
    pick('#end-live').hidden = !started;
    pick('#start-live').hidden = started;
  }

  function stopTurn() {
    epoch++;
    clearTimeout(nextTurn);
    const active = recognition;
    recognition = null;
    if (active) {
      active.onend = null;
      active.abort();
    }
    microphone?.close();
    microphone = null;
    draft?.remove();
    draft = null;
  }

  function pause(text = 'Micro coupé', error = false) {
    requested = false;
    speechEpoch++;
    speaking = false;
    stopTurn();
    stopVoice();
    status(text, error);
    reflect();
    if (!disposed) pose(error ? 'error' : 'muted');
  }

  function respond(value) {
    const answer = reply(value);
    if (!answer || !audioOn || !canSpeak) {
      if (requested) nextTurn = setTimeout(listen, 300);
      return;
    }
    const turn = ++speechEpoch;
    status(requested ? 'Melody répond · écoute en pause' : 'Micro coupé');
    speaking = true;
    pose('speaking');
    speak(answer, profile, () => {
      if (turn !== speechEpoch || disposed) return;
      speaking = false;
      pose(requested ? 'idle' : 'muted');
      if (requested) nextTurn = setTimeout(listen, 200);
    });
  }

  async function listen() {
    if (!requested || disposed || document.hidden) return;
    const version = ++epoch;
    try {
      status('Activation du micro…');
      pose('loading');
      // Speech recognition defaults to a remote service on some browsers. Only use an
      // already-installed local language pack and explicitly enable local processing.
      const options = {langs:['fr-FR'], processLocally:true};
      const engine = recognitionType && new recognitionType();
      const available = engine && 'processLocally' in engine && typeof recognitionType.available === 'function'
        && await recognitionType.available(options) === 'available';
      if (disposed || version !== epoch) return;
      if (!available) {
        pause('La dictée locale est indisponible sur cet appareil. Tu peux écrire ou ouvrir un exercice à l’oreille.', true);
        openText();
        return;
      }
      microphone = new Microphone();
      const stream = await microphone.open({retry});
      if (disposed || version !== epoch) return;
      retry = false;
      recognition = engine;
      let transcript = '', failed = false;
      engine.lang = 'fr-FR';
      engine.processLocally = true;
      engine.interimResults = true;
      engine.onstart = () => {
        if (recognition !== engine) return;
        pose('idle');
        status('Melody écoute');
      };
      engine.onresult = event => {
        if (recognition !== engine) return;
        const results = Array.from(event.results);
        transcript = results.filter(result => result.isFinal).map(result => result[0].transcript).join(' ');
        const interim = results.map(result => result[0].transcript).join(' ');
        if (!draft) draft = message(interim, true, true);
        else draft.querySelector('.bubble').textContent = interim;
      };
      engine.onerror = event => {
        if (recognition === engine && event.error !== 'no-speech') failed = true;
      };
      engine.onend = () => {
        if (recognition !== engine) return;
        recognition = null;
        stopTurn();
        if (failed) {
          pause('La dictée locale s’est interrompue. Réessaie ou écris.', true);
          openText();
        } else if (transcript) respond(transcript);
        else if (requested) nextTurn = setTimeout(listen, 350);
      };
      engine.start(stream.getAudioTracks()[0]);
    } catch (error) {
      if (disposed || version !== epoch) return;
      retry = true;
      pause(error.name === 'NotAllowedError' ? 'Micro bloqué. Vérifie les autorisations du site ou réponds par écrit.' : 'Micro indisponible. Tu peux répondre par écrit.', true);
      openText();
    }
  }

  function start() {
    started = true;
    requested = true;
    reflect();
    void listen();
  }
  pick('#start-live').onclick = start;
  mic.onclick = () => { if (requested) pause(); else start(); };
  pick('#end-live').onclick = () => {
    started = false;
    pause('Live terminé. Le micro est coupé.');
    stopMicrophone();
    pick('#start-live').focus();
  };
  voice.onclick = () => {
    audioOn = !audioOn;
    profile.chatVoice = audioOn;
    saveProfile(profile);
    reflectVoice();
    if (!audioOn && speaking) {
      speechEpoch++;
      speaking = false;
      stopVoice();
      if (requested) void listen();
      else pose('muted');
    }
  };
  pick('#text').onclick = openText;
  form.onsubmit = event => {
    event.preventDefault();
    stopTurn();
    speechEpoch++;
    speaking = false;
    stopVoice();
    respond(form.elements.message.value);
    form.reset();
  };
  function hide() {
    if (document.hidden) pause();
  }
  document.addEventListener('visibilitychange', hide);
  if (!thread.messages.length) thread.messages.push({text:greeting, mine:false});
  thread.messages.forEach(entry => message(entry.text, entry.mine));
  reflectVoice();
  reflect();
  showSuggestion();
  return () => {
    disposed = true;
    document.removeEventListener('visibilitychange', hide);
    pause();
    stopMicrophone();
  };
}
