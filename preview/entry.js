const arrowRight = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const logo = `<div class="entry-logo"><svg aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M3 14v5M9.5 9v14M16 4v24M22.5 10v12M29 14v4"/></svg>melody<span>.</span></div>`
const mascot = `<div class="entry-art" aria-hidden="true">
  <img src="../assets/mascot/lvl1_beginner/melodie_lvl1_idle.webp" alt="">
  <svg viewBox="0 0 300 300" fill="currentColor">
    <g transform="translate(37 64) rotate(-17)">
      <ellipse rx="7" ry="5"/><path d="M3 0v-26q14 6 11 16l-7-6V0Z"/>
    </g>
    <g transform="translate(249 47) rotate(13)" fill="#f57e54">
      <ellipse rx="7" ry="5"/><ellipse cx="22" cy="-6" rx="7" ry="5"/>
      <path d="M3 0v-26l26-8v28h-4v-20L7-20V0Z"/>
    </g>
    <path id="entry-star" fill="#efb43f" d="M64 219q2 12 12 14-10 2-12 14-2-12-12-14 10-2 12-14Z"/>
    <path d="M275 193q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Z"/>
  </svg>
</div>`
const guest = '<button type="button" data-entry="guest">Essayer en invité</button>'

export function entry(view, onEnter, initial = 'landing') {
  view.className = 'entry'
  let returning = initial === 'login'

  function show(step) {
    const home = step === 'landing'
    const verify = step === 'code'
    const email = returning ? 'lou@example.com' : 'alex@example.com'
    view.innerHTML = `<div class="entry-shell" data-step="${step}">
      <div class="entry-bar">
        ${home ? logo : `<button data-entry="back">${arrowRight} Retour</button>`}
        ${home ? '<button data-entry="login">Déjà membre ?</button>' : logo}
      </div>
      <div class="entry-body">
        ${mascot}
        ${home ? `<div class="entry-copy">
          <h1 tabindex="-1">Chante avec<br><span>confiance.</span></h1>
          <p>Entraîne ta voix à ton rythme avec des exercices guidés et des conseils de chant.</p>
          <button class="primary" data-entry="signup">Démarrer ${arrowRight}</button>
          ${guest}
        </div>` : `<form autocomplete="off" novalidate>
          <span class="entry-demo">Démonstration</span>
          <h1 tabindex="-1">${verify ? 'Entre le code' : returning ? 'Se connecter' : 'Créer un compte'}</h1>
          ${verify ? `<p>Code de démonstration pour ${email}</p>
            <strong>284 631</strong>
            <label for="entry-code">Code à 6 chiffres</label>
            <input id="entry-code" inputmode="numeric" placeholder="000 000" maxlength="7" aria-describedby="entry-error">
            <small id="entry-error" role="alert"></small>` : `<p>${returning ? 'Retrouve le parcours de Lou' : 'Découvre ton premier exercice'} avec un compte fictif. Aucun e-mail ne sera envoyé.</p>
            <label for="entry-email">Adresse e-mail fictive</label>
            <input id="entry-email" type="email" readonly value="${email}">`}
          <button class="primary" data-entry="continue">${verify ? (returning ? 'Se connecter' : 'Créer mon compte') : 'Afficher le code'} ${arrowRight}</button>
          ${verify ? '' : guest}
        </form>`}
      </div>
    </div>`
    view.scrollTop = 0
    view.querySelector(verify ? 'input' : 'h1').focus({preventScroll:true})
    view.querySelectorAll('button:not(.primary),[data-entry="signup"]').forEach(button => {
      button.onclick = () => {
        const action = button.dataset.entry
        if (action === 'guest') return onEnter('guest')
        if (action === 'back') return show(verify ? (returning ? 'login' : 'signup') : 'landing')
        returning = action === 'login'
        show(action)
      }
    })
    if (!home) view.querySelector('form').onsubmit = event => {
      event.preventDefault()
      if (!verify) return show('code')
      const input = view.querySelector('#entry-code')
      if (input.value.replace(/\s/g, '') !== '284631') {
        input.setAttribute('aria-invalid', 'true')
        view.querySelector('#entry-error').textContent = 'Code incorrect. Recopie les 6 chiffres affichés.'
        input.select()
        return
      }
      onEnter(returning ? 'returning' : 'new')
    }
  }

  show(initial)
}
