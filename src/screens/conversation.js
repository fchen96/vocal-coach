import { personalReview, rememberOffer } from '../history.js';
import { Microphone } from '../audio/microphone.js';
import { canSpeak, speak, stopVoice } from '../audio/voice.js';
import { illustration, portrait } from '../assets.js';
import { icon } from '../icons.js';
import { firstNote, objectives } from '../content/first-note.js';
import { saveProfile } from '../profile.js';
import { animateMascot } from './mascot-motion.js';

const greeting = 'Salut, moi c’est Melody ! On commence par un exercice de chant. Tu veux travailler ta justesse, ton souffle ou une petite mélodie ? Tu peux aussi demander « Mon bilan ».';
const avatar = `<img class="chat-avatar" src="${portrait(0)}" alt="">`;

export function showConversation(root, profile, thread, choose, greet) {
  const recognitionType = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition, microphone, disposed = false, activation = false, epoch = 0, retry = false;
  let audioOn = profile.chatVoice !== false;
  let proposal = thread.proposal;
  root.innerHTML = `<div class="live-wrap">
    <section class="live-panel surface" aria-label="Conversation avec Melody">
      <header class="live-head"><a class="icon-button" href="#accueil" aria-label="Revenir au Studio">${icon('back')}</a>${avatar}
        <div class="live-title"><h1>Melody en direct</h1><p>Coach vocal · Démonstration</p></div>
        <button type="button" class="icon-button" id="voice-output"></button>
      </header>
      <div class="log" role="log" aria-live="polite" aria-label="Conversation écrite avec Melody"></div>
      <div class="composer"><p class="mic-status" role="status">Micro coupé</p>
        <div class="composer-actions">
          <button type="button" class="button primary" id="talk">${icon('mic')} Parler à Melody</button>
          <button type="button" class="button secondary" id="text" aria-expanded="false" aria-controls="text-entry">${icon('text')} Écrire</button>
        </div>
        <form class="text-entry" id="text-entry" hidden><input name="message" aria-label="Ta réponse" placeholder="Ta réponse…" maxlength="400" required><button type="submit" class="button secondary">Envoyer</button></form>
      </div>
    </section>
    <aside class="surface live-aside">
      <div class="aside-art">${illustration(0,'idle')}</div>
      <p class="eyebrow">Exercice suggéré</p><h2>${firstNote.title}</h2><p>${firstNote.instruction}</p>
      <a class="button secondary" href="#premiere-note">${icon('next')} Ouvrir la leçon</a>
    </aside>
  </div>`;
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
    const exercise = objectives[proposal] ?? firstNote;
    const aside = pick('.live-aside');
    aside.querySelector('h2').textContent = exercise.title;
    aside.querySelector('p:not(.eyebrow)').textContent = exercise.instruction;
    const asideLink = aside.querySelector('a');
    asideLink.href = suggestion.firstElementChild.href;
    suggestion.firstElementChild.onclick = asideLink.onclick = () => { if (proposal) choose(proposal); };
    log.append(suggestion);
    log.scrollTop = log.scrollHeight;
  }

  function say(text) {
    if (!audioOn || !canSpeak) return;
    pose('speaking');
    speak(text, profile, () => { if (!disposed && !recognition && !activation) pose('idle'); });
  }

  function reflectVoice() {
    const label = audioOn ? 'Couper la voix de Melody' : 'Activer la voix de Melody';
    voice.setAttribute('aria-label', label);
    voice.setAttribute('aria-pressed', String(audioOn));
    voice.innerHTML = icon(audioOn ? 'sound' : 'mute');
    voice.disabled = !canSpeak;
  }

  function openText() {
    form.hidden = false;
    pick('#text').setAttribute('aria-expanded', 'true');
    form.elements.message.focus();
  }

  function reply(value) {
    const text = value.trim().slice(0,400);
    if (!text) return;
    const normalized = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const wantsReview = /bilan|mes progres|ai.je progresse|historique|dernier essai|mes resultats|mon parcours|mon niveau|plus juste que/.test(normalized);
    proposal = wantsReview ? profile.lastOffer || profile.voiceGoal || '' : /melodi|trois|chanson|morceau/.test(normalized) ? 'chanson'
      : /souffle|confiance|aisance/.test(normalized) ? 'confiance'
      : /justesse|juste|tenue|tenir|stabili/.test(normalized) ? 'justesse' : '';
    if (!wantsReview && proposal) {
      rememberOffer(profile, proposal);
      saveProfile(profile);
    }
    thread.proposal = proposal;
    const exercise = objectives[proposal] ?? firstNote;
    const response = wantsReview ? personalReview(profile) : `Je te propose « ${exercise.title} ». ${exercise.instruction} Tu peux écouter l’exemple, puis analyser ton essai.`;
    suggestion?.remove();
    thread.messages.push({text, mine: true}, {text: response, mine: false});
    message(text, true);
    message(response);
    showSuggestion();
    say(response);
  }

  function status(text, error = false) {
    pick('.mic-status').textContent = text;
    pick('.mic-status').dataset.error = String(error);
  }

  function end() {
    epoch++;
    const active = recognition;
    recognition = null;
    if (active) {
      active.onend = null;
      active.abort();
    }
    microphone?.close();
    microphone = null;
    activation = false;
    draft?.remove();
    draft = null;
    mic.className = 'button primary';
    mic.innerHTML = icon('mic') + ' Parler à Melody';
    if (!disposed) pose('idle');
  }

  mic.onclick = async () => {
    if (activation) { end(); status('Micro coupé'); return; }
    if (recognition) { recognition.stop(); return; }
    stopVoice();
    if (!recognitionType || !('processLocally' in recognitionType.prototype)) {
      status('Dictée locale indisponible dans ce navigateur. Tu peux répondre par écrit.', true);
      openText();
      return;
    }
    const version = ++epoch;
    try {
      activation = true;
      status('Activation du micro…');
      pose('loading');
      mic.innerHTML = icon('stop') + ' Annuler';
      microphone = new Microphone();
      const stream = await microphone.open({retry});
      if (disposed || version !== epoch) return;
      retry = false;
      activation = false;
      const engine = new recognitionType();
      recognition = engine;
      let transcript = '', failed = false;
      engine.processLocally = true;
      engine.lang = 'fr-FR';
      engine.interimResults = true;
      engine.onstart = () => {
        if (recognition !== engine) return;
        pose('idle');
        mic.className = 'button danger';
        mic.innerHTML = icon('stop') + ' Arrêter l’écoute';
        status('Melody t’écoute…');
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
        if (recognition !== engine) return;
        failed = true;
        status(event.error === 'no-speech' ? 'Je n’ai pas entendu de réponse. Réessaie ou écris.' : 'La dictée est indisponible. Réessaie ou écris.', true);
      };
      engine.onend = () => {
        if (recognition !== engine) return;
        end();
        if (!failed) status(transcript ? 'Micro coupé' : 'Aucune parole détectée. Réessaie ou écris.', !transcript);
        if (transcript && !failed) reply(transcript);
        else { pose('error'); openText(); }
      };
      engine.start(stream.getAudioTracks()[0]);
    } catch (error) {
      if (disposed || version !== epoch) return;
      end();
      retry = true;
      const blocked = error.name === 'NotAllowedError';
      status(blocked ? 'Micro bloqué. Vérifie les autorisations du site ou réponds par écrit.' : 'Micro indisponible. Tu peux répondre par écrit.', true);
      pose('error');
      openText();
    }
  };
  voice.onclick = () => {
    audioOn = !audioOn;
    profile.chatVoice = audioOn;
    saveProfile(profile);
    reflectVoice();
    if (audioOn && !recognition && !activation) say(thread.messages.findLast(entry => !entry.mine)?.text);
    if (!audioOn) { stopVoice(); pose('idle'); }
  };
  pick('#text').onclick = openText;
  form.onsubmit = event => {
    event.preventDefault();
    end();
    status('Micro coupé');
    reply(form.elements.message.value);
    form.reset();
  };
  function hide() {
    if (document.hidden) { end(); stopVoice(); status('Micro coupé'); }
  }
  document.addEventListener('visibilitychange', hide);
  if (!thread.messages.length) thread.messages.push({text:greeting, mine:false});
  thread.messages.forEach(entry => message(entry.text, entry.mine));
  reflectVoice();
  showSuggestion();
  if (greet) say(thread.messages.findLast(entry => !entry.mine)?.text);
  return () => {
    disposed = true;
    document.removeEventListener('visibilitychange', hide);
    end();
    stopVoice();
  };
}
