import {mascot as mascotImage} from '../src/assets.js'
const classicUrl = document.documentElement.hasAttribute('data-preview') ? '../classique.html' : './classique.html'

const arrowRight = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const logo = `<div class="entry-logo"><svg aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M3 14v5M9.5 9v14M16 4v24M22.5 10v12M29 14v4"/></svg>melody<span>.</span></div>`
const mascot = `<div class="entry-art" aria-hidden="true">
  <img src="${mascotImage(0)}" alt="">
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
import {profileId,exists} from './settings.js'

export function entry(view,onEnter,initial='landing'){
  view.className='entry'
  let value=''
  function show(step){
    const landing=step==='landing', login=step==='login'
    view.innerHTML=`<div class="entry-shell" data-step="${step}">
      <div class="entry-bar">
        ${landing?logo:'<button data-entry="back">'+arrowRight+' Retour</button>'}
        ${landing?'<button data-entry="login">Se connecter</button>':logo}
      </div>
      <div class="entry-body">
        ${mascot}
        ${landing?`<div class="entry-copy">
          <h1 tabindex="-1">Chante avec<br><span>confiance.</span></h1>
          <p>Écoute Melody, essaie à ton rythme et reprends ta leçon quand tu veux.</p>
          <button class="primary" data-entry="signup">Chanter une leçon ${arrowRight}</button>
          <button data-entry="guest">Explorer le studio</button>
          <a href="${classicUrl}">Ouvrir mon ancien parcours</a>
        </div>`:`<form novalidate>
          <h1 tabindex="-1">${login?'Retrouve ton studio':'Crée ton profil'}</h1>
          <p>${login?'Utilise la même adresse que lors de ta première visite sur cet appareil.':'Garde ta progression dans ce navigateur pour reprendre ta prochaine leçon.'}</p>
          <label for="entry-email">Adresse e-mail</label>
          <input type="email" id="entry-email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" required aria-describedby="entry-help entry-error">
          <small id="entry-error" role="alert"></small>
          <small id="entry-help">Profil local, sans vérification d’identité. Aucun e-mail envoyé. Toute personne connaissant ton adresse sur cet appareil peut ouvrir ce profil.</small>
          <button class="primary" type="submit">${login?'Se connecter':'Créer mon profil'} ${arrowRight}</button>
          <button type="button" data-entry="${login?'signup':'login'}">${login?'Créer un profil':'J’ai déjà un profil'}</button>
          <button type="button" data-entry="guest">Continuer en invité</button>
        </form>`}
      </div></div>`
    view.scrollTop=0
    view.querySelector('h1').focus({preventScroll:true})
    const input=view.querySelector('input')
    view.querySelectorAll('[data-entry]').forEach(b=>b.onclick=()=>{
      if(input)value=input.value
      const action=b.dataset.entry
      if(action==='guest')return onEnter('guest')
      show(action==='back'?'landing':action)
    })
    if(!input)return
    input.value=value
    const form=view.querySelector('form')
    function error(text){
      view.querySelector('#entry-error').textContent=text
      input.setAttribute('aria-invalid','true')
      input.focus()
    }
    input.oninput=()=>{input.removeAttribute('aria-invalid');view.querySelector('#entry-error').textContent=''}
    form.onsubmit=async e=>{
      e.preventDefault()
      if(!input.validity.valid||!input.value.split('@')[1]?.includes('.'))return error('Saisis une adresse complète avec un @ et un nom de domaine.')
      const email=input.value
      try{
        const id=await profileId(email)
        if(!form.isConnected||input.value!==email)return
        const known=exists(id)
        if(login&&!known)return error('Aucun profil trouvé dans ce navigateur. Tu peux créer un profil avec cette adresse.')
        if(!login&&known)return error('Ce profil existe déjà sur cet appareil. Choisis « J’ai déjà un profil ».')
        onEnter(id)
      }catch{error('Le stockage local est indisponible. Essaie en invité.')}
    }
  }
  show(initial)
}
