import { commitGoal, goalCount, practiceWeek, streak } from '../activity.js';
import { illustration } from '../assets.js';
import { icon } from '../icons.js';
import { showHistory } from '../history.js';
import { saveProfile } from '../profile.js';

const dayName = new Intl.DateTimeFormat('fr-FR', {weekday:'short'});
const fullName = new Intl.DateTimeFormat('fr-FR', {dateStyle:'long'});
const targets = {days:[3,7,14], sessions:[2,3,5]};
const goalLabel = goal => goal.target + (goal.type === 'days' ? ' jours de pratique d’affilée' : ' séances terminées');
const link = (route, label, glyph, style = 'secondary') =>
  `<a href="#${route}" class="button ${style}">${icon(glyph)} ${label}</a>`;
const badge = (label, glyph) => `<span class="win">${icon(glyph)} ${label}</span>`;

export function activityBadges(profile, activity) {
  if (!activity) return '';
  const count = streak(profile);
  return `<div class="wins">${activity.newDay ? badge(count + (count === 1 ? ' jour de série' : ' jours de série'), 'flame') : ''}
    ${activity.goalWin ? badge('Objectif atteint !', 'target') : ''}</div>`;
}

export function showProfile(root, profile, lessonsDone) {
  const count = goalCount(profile);
  const goal = profile.commitment;
  const stats = [[streak(profile),'Jours de série','flame'],[profile.sessions.length,'Séances suivies','note'],[profile.visits.length,'Jours de visite','cal']];
  root.innerHTML = `<header class="v3-intro"><h1 id="profile-title">Mon profil</h1><p>Retrouve ta série, tes réussites et ton objectif.</p></header>
    <div class="statstrip">${stats.map(([value, label, glyph]) => `<div class="surface stat"><span class="tool-icon">${icon(glyph)}</span><div><strong>${value}</strong><small>${label}</small></div></div>`).join('')}</div>
    <div class="profile-layout">
      <section class="surface"><h2>Ma série</h2><p>Termine une leçon ou un essai guidé pour valider un jour de pratique.</p>
        <ol class="week" aria-label="Pratique sur les sept derniers jours">${practiceWeek(profile).map(({date, practiced, today}) => `
          <li class="${practiced ? 'done' : ''} ${today ? 'today' : ''}" aria-label="${fullName.format(date)} · ${practiced ? 'Pratiqué' : 'Sans séance'}">
            <span>${dayName.format(date)}</span><b>${practiced ? icon('check') : date.getDate()}</b></li>`).join('')}</ol>
      </section>
      <section class="surface"><h2>Mon objectif</h2>${goal ? `<p>${goalLabel(goal)}</p>
        <div class="progress-line"><span>${goal.earned ? 'Objectif atteint' : 'Progression'}</span><strong>${count} / ${goal.target}</strong></div>
        <progress value="${count}" max="${goal.target}" aria-label="Progression de l’objectif"></progress>`
        : '<p>Choisis un nombre de jours ou de séances pour donner un cap à ta pratique.</p>'}
        ${link('engagement', goal ? 'Modifier mon objectif' : 'Fixer mon objectif', 'target', goal ? 'secondary' : 'primary')}
      </section>
      <section class="surface"><h2>Mes réussites</h2>
        ${lessonsDone || profile.firstNote || goal ? `<div class="wins">
          ${profile.firstNote ? badge('Premier essai terminé', 'note') : ''}
          ${lessonsDone ? badge(lessonsDone + (lessonsDone === 1 ? ' leçon terminée' : ' leçons terminées'), 'check') : ''}
          ${goal && !goal.earned ? badge('Objectif confirmé', 'target') : ''}
          ${profile.goalWins ? badge(profile.goalWins + (profile.goalWins === 1 ? ' objectif atteint' : ' objectifs atteints'), 'trophy') : ''}
        </div>` : '<p>Ta première réussite s’affichera après une leçon ou un engagement.</p>'}
      </section>
      <section class="surface"><h2>Mon bilan vocal</h2>
        <p id="review"></p><p>Besoins, conseils et parcours sur cet appareil. Aucun audio conservé.</p>
        <button class="button secondary" id="export-history" type="button">Télécharger mes bilans (.txt)</button>
      </section>
      <section class="surface"><h2>Mes préférences</h2><p>Voix, tempo et rythme de pratique.</p>
        ${link('reglages', 'Ouvrir les réglages', 'settings')}</section>
    </div>`;
  showHistory(root, profile);
  if (typeof profile.name === 'string' && profile.name) root.querySelector('#profile-title').textContent = 'Profil de ' + profile.name;
}

export function showCommitment(root, profile) {
  let type = profile.commitment?.type ?? 'days';
  root.innerHTML = `<section class="surface diagnostic commitment"><a class="quiet-link" href="#profil">‹ Profil</a>
    <span class="tool-icon">${icon('target')}</span><h1 class="page-title">Fixe ton objectif</h1>
    <p>Choisis un nombre de jours ou de séances.</p>
    <div class="goal-type">
      <button type="button" class="button secondary" data-type="days">${icon('cal')} Jours de pratique</button>
      <button type="button" class="button secondary" data-type="sessions">${icon('note')} Séances</button>
    </div>
    <form class="question-form">
      <fieldset class="goal-options"></fieldset>
      ${profile.commitment && !profile.commitment.earned ? '<p>Confirmer remplace l’objectif en cours et relance son compteur.</p>' : ''}
      <button class="button primary" type="submit">${icon('check')} Confirmer mon objectif</button>
      ${link('profil', 'Plus tard', 'back', 'subtle')}
    </form></section>`;
  const form = root.querySelector('form');
  const submit = form.querySelector('[type=submit]');
  const choices = root.querySelector('.goal-options');
  const toggles = [...root.querySelectorAll('[data-type]')];
  function renderChoices() {
    toggles.forEach(button => button.setAttribute('aria-pressed', String(type === button.dataset.type)));
    const unit = type === 'days' ? 'jours d’affilée' : 'séances';
    const title = type === 'days' ? 'Combien de jours de suite ?' : 'Combien de séances ?';
    choices.innerHTML = `<legend>${title}</legend>${targets[type].map(value =>
      `<label class="answer"><input name="target" type="radio" value="${value}" required><span>${value} ${unit}</span></label>`
    ).join('')}`;
    submit.disabled = true;
  }
  toggles.forEach(button => { button.onclick = () => {
    if (type !== button.dataset.type) { type = button.dataset.type; renderChoices(); }
  }; });
  form.onchange = () => { submit.disabled = false; };
  form.onsubmit = event => {
    event.preventDefault();
    const target = Number(new FormData(form).get('target'));
    if (!targets[type].includes(target)) return;
    commitGoal(profile, type, target);
    saveProfile(profile);
    location.replace('#engagement-confirme');
  };
  renderChoices();
}

export function showCommitmentWin(root, profile) {
  if (!profile.commitment) { location.replace('#profil'); return; }
  root.innerHTML = `<section class="surface diagnostic commitment goal-confirm">
    <div class="note-art">${illustration(0,'success')}</div>
    <p class="eyebrow">${icon('target')} Nouvel engagement</p><h1 class="page-title">Objectif confirmé !</h1>
    <p>Ton objectif · ${goalLabel(profile.commitment)}.</p>
    <div class="note-tip"><strong>${goalCount(profile)} / ${profile.commitment.target}</strong><p>Retrouve ta progression dans ton profil.</p></div>
    <div class="question-form">${link('profil','Retour au Profil','back','primary')}</div>
  </section>`;
}
