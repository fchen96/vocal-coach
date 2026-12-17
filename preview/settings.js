import {icon} from '../src/icons.js'
export let user
export const prefs={}
const store='melody.preview8.'
export function load(){
 try{return localStorage.getItem(store+'session')}catch{return null}
}
export function localDay(offset=0){
 const d=new Date();d.setDate(d.getDate()+offset)
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
export function account(id,reset=false){
 user=id
 if(!id){try{localStorage.removeItem(store+'session')}catch{/* Stockage indisponible. */};return}
 const fresh={level:0,goal:3,voice:true,rate:1,gap:1,dictate:false,still:false,large:false,done:[],dates:[],last:null,days:[],inProgress:null,reports:[]}
 let previous
 try{previous=JSON.parse(localStorage.getItem(store+id))}catch{/* Stockage indisponible. */}
 for(const key of Object.keys(prefs))delete prefs[key]
 Object.assign(prefs,fresh,reset?{}:previous)
 visit();display()
}
export function visit(){
 if(!user)return
 if(!prefs.days.includes(localDay()))prefs.days.push(localDay())
 save()
}
const $=s=>document.querySelector(s)
export function save(){
 try{localStorage.setItem(store+user,JSON.stringify(prefs));localStorage.setItem(store+'session',user)}catch{document.body.dataset.temporary='true'}
}
export function display(){
 document.body.classList.toggle('large',prefs.large)
 document.body.classList.toggle('still',prefs.still)
}
display()
export const rates=[.85,1,1.12],gaps=[700,1050,1600]
const speeds=['Lent','Normal','Rapide'], pauses=['Courte','Naturelle','Longue']
export function weekly(){
 const start=new Date()
 start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7)
 return prefs.dates.filter(t=>t>=start.getTime()).length
}
const btn=(label,action,cl='')=>'<button class="'+cl+'" onclick="'+action+'">'+label+'</button>'
const link=(ic,label,value,id)=>btn(icon(ic)+'<b>'+label+'</b><span>'+value+'</span>'+icon('chevron'),'page(2,'+id+')','item').replace('<button','<button data-section='+id)
const group=(title,...rows)=>'<h2>'+title+'</h2><section>'+rows.join('')+'</section>'
const toggle=(label,k,desc='')=>'<button role=switch aria-checked="'+prefs[k]+'" class=item onclick="flip(this.dataset.key)" data-key="'+k+'"><b>'+label+(desc?'<small>'+desc+'</small>':'')+'</b><i></i></button>'
function choices(k,options,caption=[]){
 return '<section>'+options.map((v,i)=>'<button data-key="'+k+'" class="item choice" aria-pressed="'+(prefs[k]===i)+'" onclick="selectPref(this.dataset.key,'+i+')"><b>'+v+(caption[i]?'<small>'+caption[i]+'</small>':'')+'</b>'+icon('check')+'</button>').join('')+'</section>'
}
const titles=['Réglages','Niveau','Objectif de la semaine','','Voix de Melody','Micro et écoute','Accessibilité','Données et confidentialité','Aide','Commandes vocales']
export function settings(id,{profile,levels,row,recognition,done}){
 const view=$('article')
 view.className='settings'
 let html=(id?btn(icon('back')+'Réglages','page(2)','back'):'')+'<h1>'+titles[id]+'</h1>'
 const n=weekly(),goal=prefs.goal
 const intro='<div class=summary><div class=ring style="--pct:'+Math.min(100,n/goal*100)+'%">'+icon(n>=goal?'check':'target')+'</div><div><b>'+n+' / '+goal+' séance'+(goal>1?'s':'')+'</b><small>Cette semaine · '+done+' / 9 leçons validées</small></div></div>'
 if(!id)html+='<button class=account-link onclick="document.querySelector(&quot;.account-action&quot;).focus()">'+icon('profile')+(user==='guest'?'Invité':'Profil local')+' · Compte '+icon('chevron')+'</button>'+intro+
 group('Ma pratique',link('profile','Niveau',profile,1),link('target','Objectif',goal+' / semaine',2))+
 group('Voix et son',link('sound','Voix de Melody',prefs.voice?speeds[prefs.rate]:'Coupée',4),link('mic','Micro et écoute','Tester',5),link('studio','Commandes vocales',recognition?(prefs.dictate?'Activée':'Désactivée'):'Indisponible',9))+
 group('Préférences',link('text','Accessibilité','',6),link('lock','Données et confidentialité','',7),link('info','Aide','',8))+group('Compte',btn(icon('profile')+(user==='guest'?'Quitter le mode invité':'Se déconnecter'),'logout()','item account-action'))
 if(id===1)html+='<p>Le niveau adapte les consignes de tes leçons.</p>'+levels.map((v,i)=>profile===v?'<div class="row current">'+icon('check')+'<span><b>'+v+'</b><small>Niveau actuel</small></span></div>':row('profile',v,['Les bases du chant','Stabilité et répétition','Nuances et expression'][i],'change('+i+')')).join('')
 if(id===2)html+=intro+'<p>Combien de séances veux-tu faire chaque semaine ?</p><div class=number>'+[1,2,3,4,5,6,7].map(i=>'<button aria-pressed="'+(i===goal)+'" onclick="selectPref(this.dataset.key,'+i+')" data-key=goal>'+i+'</button>').join('')+'</div><p>Une séance compte après une prise audible ou un exercice de respiration guidé, une fois la séance terminée. Le compteur repart chaque lundi.</p>'
 if(id===4)html+='<section>'+toggle('Consignes vocales','voice','Les consignes restent visibles à l’écran.')+'</section>'+(prefs.voice?group('Débit',choices('rate',speeds))+btn(icon('sound')+'Écouter Melody','coach(25)','primary'):'')
 if(id===5)html+='<p>Parle ou chante pour vérifier le niveau sonore. Ce test ne conserve aucun son.</p><div class=meter><meter min=0 max=1 value=0 aria-label="Niveau du micro"></meter><p role=status id=signal>Micro inactif</p>'+btn('Tester mon micro','micTest()','primary')+'</div>'+group('Pause avant la réponse de Melody',choices('gap',pauses,['0,7 seconde','1 seconde','1,6 seconde']))+'<p>Une pause longue te laisse le temps de respirer entre deux notes.</p>'
 if(id===6)html+='<section>'+toggle('Texte agrandi','large')+toggle('Limiter les animations','still','Les préférences de ton appareil sont également respectées.')+'</section>'
 if(id===7)html+='<p>Ce profil local garde tes préférences et ta progression dans ce navigateur. Melody ne conserve aucun enregistrement du direct.</p><section>'+btn(icon('download')+'Exporter ma progression','downloadProgress()','item')+btn(icon('replay')+'Réinitialiser ce profil','askErase()','item danger')+'</section><p>Les commandes vocales exigent la dictée locale du français.</p>'
 if(id===8)html+=[['Comment quitter sans valider ?','Avant un essai, touche Quitter sans valider. Après un essai, coupe le micro pour retrouver cette option.'],['Où est mon parcours ?','Dans le Studio, touche la carte de la leçon pour ouvrir ton plan. Le prochain exercice est sélectionné automatiquement.'],['Comment fonctionne ma série ?','Ouvre Melody chaque jour. Une seule visite compte par jour. Tes séances de chant ont leur propre compteur. Les séances terminées comptent séparément.'],['Comment utiliser le micro ?','Autorise le micro dans ton navigateur. Sur iPhone, ouvre le lien dans Safari si le navigateur intégré bloque le micro. Tu peux tester le son dans Micro et écoute.'],['Comment Melody répond-elle ?','Les conseils sont scénarisés. Melody analyse les hauteurs sur cet appareil et mesure la justesse sur les exercices à note unique. Active les commandes vocales pour demander un nouvel essai, ralentir ou terminer.']].map(([q,b])=>'<details><summary>'+q+'</summary><p>'+b+'</p></details>').join('')+'<a href="'+(document.documentElement.hasAttribute('data-preview')?'./voix/':'./preview/voix/')+'credits.txt">Crédits de la voix</a>'
 if(id===9)html+='<p>Après un essai, dis « encore », « plus doucement » ou « terminer ». Le traitement se fait sur cet appareil.</p>'+(recognition?'<section>'+toggle('Commandes vocales','dictate')+'</section>':'<p>Cette fonction est indisponible sur ce navigateur.</p>')+'<p>Sans cette option, un son suivi de silence relance l’exercice.</p>'
 view.innerHTML=html+(document.body.dataset.temporary?'<p role=status>Stockage indisponible. Tes choix restent actifs sur cette page.</p>':'')
}
window.downloadProgress=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({niveau:['Débutant','Confirmé','Pro'][prefs.level],objectif:prefs.goal,bilans:prefs.reports,lecons:prefs.done.map(i=>i+1),seances:prefs.dates.map(t=>new Date(t).toISOString())},null,2)],{type:'application/json'}))
 link.download='ma-pratique-melody.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}

// Keep addresses out of browser storage and URLs. This identifies a local profile only.
export async function profileId(email){
 const normalized=email.trim().toLowerCase()
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(normalized))
 return 'local-'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
}
export function exists(id){return localStorage.getItem(store+id)!==null}
