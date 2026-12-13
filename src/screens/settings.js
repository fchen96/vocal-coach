import {canSpeak, speak, stopVoice} from '../audio/voice.js';
import {stages} from '../assets.js';
import {practiceBeats, saveProfile} from '../profile.js';

const speeds = {lent: 'Lent', naturel: 'Naturel', vif: 'Vif'};
const tones = {doux: 'Doux', neutre: 'Neutre', lumineux: 'Lumineux'};
const schedule = {'1': '1 fois', '3': '3 fois', '7': 'Tous les jours'};

function choices(name, title, values, active) {
  return `<fieldset class="choices"><legend>${title}</legend><div class="segments">${Object.entries(values).map(([value,label]) =>
    `<label><input type="radio" name="${name}" value="${value}" ${String(active) === value ? 'checked' : ''}><span>${label}</span></label>`
  ).join('')}</div></fieldset>`;
}

function createReminder(profile) {
  const startsAt = new Date();
  const [hours, minutes] = profile.time.split(':').map(Number);
  startsAt.setHours(hours, minutes, 0, 0);
  if (startsAt <= new Date()) startsAt.setDate(startsAt.getDate() + 1);
  if (profile.rhythm === 3) {
    while (![1,3,5].includes(startsAt.getDay())) startsAt.setDate(startsAt.getDate() + 1);
  }
  const pad = number => String(number).padStart(2, '0');
  const date = startsAt.getFullYear() + pad(startsAt.getMonth() + 1) + pad(startsAt.getDate()) + 'T' + pad(hours) + pad(minutes) + '00';
  const rule = profile.rhythm === 7 ? 'DAILY' : profile.rhythm === 3 ? 'WEEKLY;BYDAY=MO,WE,FR' : 'WEEKLY';
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Melody//Vocal Coach//FR',
    'BEGIN:VEVENT','UID:practice-' + Date.now() + '@melody','DTSTAMP:' + stamp,
    'DTSTART:' + date,'DURATION:PT5M','RRULE:FREQ=' + rule,'SUMMARY:Ma séance Melody',
    'BEGIN:VALARM','TRIGGER:-PT5M','ACTION:DISPLAY','DESCRIPTION:Ma séance vocale',
    'END:VALARM','END:VEVENT','END:VCALENDAR',''
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], {type:'text/calendar'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'melody-seance.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function showSettings(root, profile) {
  root.innerHTML = `
    <div class="page-head"><a class="quiet-link" href="#profil">‹ Profil</a><h1 class="page-title">Mes réglages</h1></div>
    <form id="preferences"><div class="settings-grid">
      <section class="surface settings-card">
        <h2>Mon profil</h2>
        <label class="switch-row"><span>Prénom</span><input type="text" name="name" maxlength="32" autocomplete="given-name" placeholder="Facultatif"></label>
        <label class="switch-row"><span>Lire les messages de la conversation</span><input type="checkbox" name="chatVoice" ${profile.chatVoice !== false ? 'checked' : ''} ${canSpeak ? '' : 'disabled'}></label>
      </section>
      <section class="surface settings-card">
        <h2>Voix de Melody</h2>
        ${choices('rate','Débit de parole',speeds,profile.rate)}
        ${choices('tone','Ton de la voix',tones,profile.tone)}
        <label class="switch-row"><span>Lire les consignes des exercices guidés</span><input type="checkbox" name="read" ${profile.read ? 'checked' : ''} ${canSpeak ? '' : 'disabled'}></label>
        ${canSpeak ? '<button class="button secondary" id="preview" type="button">♪ Écouter un aperçu</button>' : '<p>La voix de synthèse est indisponible sur cet appareil.</p>'}
      </section>
      <section class="surface settings-card">
        <h2>Mon rythme</h2>
        ${choices('tempo','Tempo des battements', Object.fromEntries(Object.entries(speeds).map(([key,label]) => [key,label + ' · ' + practiceBeats[key]])),profile.tempo)}
        ${choices('rhythm','Séances par semaine',schedule,profile.rhythm)}
        <label class="switch-row"><span>Heure de pratique</span><input type="time" name="time" required></label>
        <button class="button secondary" id="calendar" type="button">Ajouter au calendrier</button>
        <p class="settings-message" id="calendar-message" role="status"></p>
      </section>
      <section class="surface settings-card level-setting">
        <div><h2>Mon niveau</h2><p>${profile.level === null ? 'Fais le diagnostic pour trouver ton point de départ.' : stages[profile.level].name + ' · Niveau ' + (profile.level + 1)}</p></div>
        <a href="#diagnostic" class="button secondary">${profile.level === null ? 'Faire le diagnostic' : 'Refaire le diagnostic'}</a>
      </section>
    </div>
    <div class="hero-actions"><button type="submit" class="button primary">Enregistrer les réglages</button></div>
    <p class="settings-message" id="settings-message" role="status"></p></form>`;
  const time = root.querySelector('[name="time"]');
  time.value = profile.time;
  root.querySelector('[name="name"]').value = profile.name ?? '';
  const form = root.querySelector('#preferences');
  function values() {
    const data = Object.fromEntries(new FormData(form));
    return {
      ...profile, ...data, name: data.name.trim(), rhythm: Number(data.rhythm),
      chatVoice: canSpeak ? Boolean(data.chatVoice) : profile.chatVoice,
      read: canSpeak ? Boolean(data.read) : profile.read
    };
  }
  form.onsubmit = event => {
    event.preventDefault();
    Object.assign(profile, values());
    root.querySelector('#settings-message').textContent = saveProfile(profile)
      ? 'Réglages enregistrés.' : 'Réglages appliqués pour cette visite.';
  };
  const preview = root.querySelector('#preview');
  if (preview) {
    let playing = false;
    preview.onclick = () => {
      if (playing) { stopVoice(); preview.textContent = '♪ Écouter un aperçu'; playing = false; return; }
      playing = true;
      preview.textContent = 'Arrêter l’aperçu';
      speak('Salut, je suis Melody. Relâche les épaules et respire tranquillement.', values(), () => {
        playing = false;
        preview.textContent = '♪ Écouter un aperçu';
      });
    };
  }
  root.querySelector('#calendar').onclick = () => {
    if (!time.reportValidity()) return;
    createReminder(values());
    root.querySelector('#calendar-message').textContent = 'Ouvre le fichier pour importer le rappel dans ton calendrier.';
  };
  return stopVoice;
}
