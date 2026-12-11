import {mascot, portrait, stages, stageIndex} from './assets.js';
import {startSession} from './screens/session.js';

const root = document.querySelector('#app');
const key = 'melody.vocal-coach.v1';
let profile = {goal:'',difficulty:0,motives:[],ready:false,sessions:0,voice:'calme',rhythm:3,time:'18:30',personal:[]};
try {Object.assign(profile, JSON.parse(localStorage.getItem(key)) || {});} catch {}
function save() {try {localStorage.setItem(key,JSON.stringify(profile));} catch {}}
const goals = ['Tenir une note','Préparer un morceau','Chanter par cœur'];
const levels = ['Je débute','Je chante un peu','Je chante souvent'];
const motives = ['Pour le plaisir','Chanter en public','Préparer un projet','Gagner en confiance'];
let cleanup, result;
const go = route => {location.hash = route;};
const el = id => document.getElementById(id);
function link(to, label, style='button primary') {return '<a class="'+style+'" href="#'+to+'">'+label+'</a>';}
function cards() {
  const current = stageIndex(profile.sessions);
  return '<div class="cards">' + stages.map((s,i) => `<article class="card ${current === i ? 'current' : ''}"><img src="${portrait(i)}" width="52" height="52" alt=""><h3>${s.name}</h3><p>Niveau ${i+1} · ${i === current ? 'En cours' : i < current ? 'Acquis' : s.sessions+' séances'}</p></article>`).join('') + '</div>';
}
function home() {
  const index = stageIndex(profile.sessions);
  root.innerHTML = `<section class="hero"><div><p class="eyebrow">Mon studio vocal</p><h1>À toi de <em>chanter.</em></h1>
    <p>${profile.ready ? 'Retrouve Mélodie pour ta prochaine séance de justesse.' : 'Écoute une note, chante-la et découvre comment ajuster ta voix avec Mélodie.'}</p>
    ${link(profile.ready?'studio':'objectif', profile.ready?'Reprendre ma séance →':'Commencer ma séance →')}</div>
    <div class="hero-art"><img src="${mascot(index)}" alt="Mélodie, ta coach vocale"></div></section><h2 class="section-title">L’évolution de Mélodie</h2>${cards()}`;
}
const quiz = {
  objectif:{title:'Que veux-tu travailler ?',options:goals,field:'goal',next:'niveau',back:'accueil'},
  niveau:{title:'Où en es-tu en chant ?',options:levels,field:'difficulty',next:'motivation',back:'objectif'},
  motivation:{title:'Pourquoi veux-tu chanter ?',options:motives,field:'motives',next:'depart',back:'niveau'}
};
function question(route) {
  const q = quiz[route], multiple = route === 'motivation';
  root.innerHTML = `<section class="panel">${link(q.back,'← Retour','back button')}<p class="eyebrow">Ton parcours · ${Object.keys(quiz).indexOf(route)+1} / 3</p><h1>${q.title}</h1>
    ${multiple?'<p>Plusieurs réponses possibles.</p>':''}<form id="choices">${q.options.map((label,i)=>{
      const checked = multiple ? profile.motives.includes(label) : route === 'niveau' ? profile.difficulty === i : profile.goal === label;
      return `<label class="option"><input type="${multiple?'checkbox':'radio'}" name="choice" value="${i}" ${checked?'checked':''}>${label}</label>`;
    }).join('')}<button class="primary">Continuer →</button></form></section>`;
  const form = el('choices');
  const validate = () => form.querySelector('button').disabled = !form.querySelector('input:checked');
  form.onchange = validate; validate();
  form.onsubmit = e => {
    e.preventDefault(); const values = [...new FormData(form).getAll('choice')].map(Number);
    profile[q.field] = multiple ? values.map(i=>q.options[i]) : route === 'niveau' ? values[0] : q.options[values[0]];
    save(); go(q.next);
  };
}
function depart() {
  root.innerHTML = `<section class="panel">${link('motivation','← Retour','back button')}<p class="eyebrow">Ta première séance</p><h1>Par où commencer ?</h1>
    <p>Commence avec une note guidée, ou chante une note confortable pour choisir ton point de départ.</p><div class="actions">${link('studio','Commencer par les bases')}${link('test','Tester ma voix','button')}</div>
    <div class="actions">${link('parcours','Je ne peux pas chanter maintenant','secondary-link')}</div></section>`;
}
function session(calibration) {
  if (!calibration) {profile.ready = true; save();}
  cleanup = startSession(root,{stage:stageIndex(profile.sessions),difficulty:profile.difficulty,voice:profile.voice,calibration,preferredHz:profile.preferredHz,
    onFinish(data) {
      if (calibration) {if (data.hz) profile.preferredHz = data.hz; save(); go('studio'); return;}
      result = data;
      if (data.completed > 0) profile.sessions++;
      profile.last = data; save(); go('bilan');
    }});
}
function summary() {
  const r = result || profile.last;
  if (!r) {go('accueil'); return;}
  root.innerHTML = `<section class="panel"><p class="eyebrow">Bilan de séance</p><h1>${r.completed?'Bien chanté !':'Ta séance en bref'}</h1>
    <p>${r.completed} exercice${r.completed>1?'s':''} validé${r.completed>1?'s':''}.</p>
    ${r.measured?'<p>Meilleure tenue juste <strong class="metric">'+r.best.toFixed(1).replace('.',',')+' s</strong></p>':'<p>Aucune note mesurée pendant cette séance.</p>'}
    <div class="actions">${link('rythme','Choisir mon rythme')}${link('accueil','Terminer','button')}</div></section>`;
}
function parcours() {
  root.innerHTML = `<h1 class="page-title">Mon parcours</h1>${cards()}<section class="panel section-title"><h2>Ma pratique</h2>
    <p><strong class="metric">${profile.sessions}</strong> séance(s) avec un exercice validé.</p>
    <p>Un exercice compte quand tu tiens la note cible pendant toute la durée demandée. Mélodie évolue après 3 puis 10 séances validées.</p>
    <div class="actions">${link(profile.ready?'studio':'objectif','Entrer au studio')}${link('objectif','Ajuster mon parcours','button')}</div>
    <h2>Mes objectifs</h2><ul id="goals"></ul><form id="add-goal"><label>Nouvel objectif <input maxlength="90" required id="new-goal"></label><button>Ajouter</button></form></section>`;
  const list = el('goals');
  if (profile.goal) {const li = document.createElement('li'); li.textContent = profile.goal; list.append(li);}
  profile.personal.forEach((g,i) => {
    const row = document.createElement('li'), label = document.createElement('label'), box = document.createElement('input');
    box.type='checkbox'; box.checked=g.done; box.onchange=()=>{profile.personal[i].done=box.checked;save();};
    label.append(box,document.createTextNode(' '+g.text)); row.append(label);list.append(row);
  });
  el('add-goal').onsubmit = event => {event.preventDefault();const text=el('new-goal').value.trim();if(text){profile.personal.push({text,done:false});save();parcours();}};
}
function rhythm() {
  root.innerHTML = `<section class="panel"><p class="eyebrow">Après la séance</p><h1>Mon rythme de pratique</h1><form id="schedule"><label>Fréquence <select id="freq"><option value="1">Une fois par semaine</option><option value="3">Trois fois par semaine</option><option value="7">Tous les jours</option></select></label>
    <label>Heure du rappel <input id="time" type="time" required></label><button class="primary">Enregistrer mon rythme</button><button type="button" id="calendar">Ajouter le rappel au calendrier</button></form><p id="saved" role="status"></p>${link('accueil','Retour au studio','secondary-link')}</section>`;
  el('freq').value=profile.rhythm;el('time').value=profile.time;
  function persist(){profile.rhythm=Number(el('freq').value);profile.time=el('time').value;save();}
  el('schedule').onsubmit=e=>{e.preventDefault();persist();go('accueil');};
  el('calendar').onclick=()=>{
    if(!el('schedule').reportValidity())return;
    persist();
    const start=new Date(), [hours,minutes]=profile.time.split(':').map(Number);
    start.setHours(hours,minutes,0,0);if(start<=new Date())start.setDate(start.getDate()+1);
    if(profile.rhythm===3)while(![1,3,5].includes(start.getDay()))start.setDate(start.getDate()+1);
    const pad=n=>String(n).padStart(2,'0');
    const date=start.getFullYear()+pad(start.getMonth()+1)+pad(start.getDate())+'T'+pad(hours)+pad(minutes)+'00';
    const rule=profile.rhythm===7?'DAILY':profile.rhythm===3?'WEEKLY;BYDAY=MO,WE,FR':'WEEKLY';
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Melody//Vocal Coach//FR','BEGIN:VEVENT','UID:practice-'+Date.now()+'@melody','DTSTAMP:'+stamp,'DTSTART:'+date,'DURATION:PT2M','RRULE:FREQ='+rule,'SUMMARY:Ma séance Melody','BEGIN:VALARM','TRIGGER:-PT5M','ACTION:DISPLAY','DESCRIPTION:Ma séance vocale','END:VALARM','END:VEVENT','END:VCALENDAR'];
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar'}));a.download='melody-seance.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    el('saved').textContent='Ouvre le fichier de calendrier pour enregistrer le rappel.';
  };
}
function settings() {
  root.innerHTML=`<section class="panel"><h1>Réglages</h1><h2>Voix du coach</h2><p>Choisis le débit de lecture des consignes.</p><select aria-label="Débit de la voix" id="voice"><option value="calme">Calme</option><option value="naturel">Naturel</option></select>
    <h2>Préférences</h2><div class="actions">${link('rythme','Rythme et rappels','button')}${link('objectif','Revoir mon profil','button')}</div>
    <details><summary>Installer sur iPhone</summary><p>Dans Safari, touche Partager, puis Sur l’écran d’accueil et Ajouter. Tu retrouveras le portrait vert de Mélodie.</p></details>
    <details><summary>Mes données</summary><p>La hauteur de ta voix est analysée sur cet appareil. Tes préférences et ta progression y sont enregistrées.</p></details>
    <details><summary>Outils de conception</summary><p><a class="secondary-link" href="./design/studio-simulator.html">Ouvrir le simulateur du studio</a></p><p><a class="secondary-link" href="./design/wireframes/parcours.html">Voir le wireframe</a></p></details></section>`;
  el('voice').value=profile.voice; el('voice').onchange=e=>{profile.voice=e.target.value;save();};
}
function render() {
  cleanup?.(); cleanup=null;
  const route=location.hash.slice(1)||'accueil';
  document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(quiz[route]) question(route);
  else ({accueil:home,depart,parcours,studio:()=>session(false),test:()=>session(true),bilan:summary,rythme:rhythm,reglages:settings}[route] || home)();
  window.scrollTo(0,0);root.focus({preventScroll:true});
}
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',()=>{cleanup?.();cleanup=null;});
window.addEventListener('pageshow',e=>{if(e.persisted)render();});
render();
