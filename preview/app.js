import {pitchHz} from '../src/audio/pitch.js'
import {startAnalysis} from '../src/audio/analysis.js'
import {describe} from '../src/history.js'
import {entry} from './entry.js'
import {settings,prefs,user,account,load,save,visit,display,localDay,weekly,rates,gaps} from './settings.js'
import {icon} from '../src/icons.js'
import {mascot} from '../src/assets.js'
import '../src/screens/lagon-mascot.js'
import {lines} from './voix/lines.js'
const $=s=>document.querySelector(s), view=$('article'),nav=$('nav')
const levels=['Débutant','Confirmé','Pro'], themes=['Justesse','Souffle','Expression']
const labels=['Retrouver une note','Tenir une note','Monter trois notes','Relâcher les épaules','Doser son souffle','Chanter sur « ou »','Chanter doucement','Nuancer une phrase','Finir en douceur']
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition
const Recognition=SpeechRecognition && 'processLocally' in SpeechRecognition.prototype ? SpeechRecognition : null
const voicePath=document.documentElement.hasAttribute('data-preview')?'./voix/':'./preview/voix/'
let ctx,stream,recognition,job,epoch=0,testing=false,voice=true,active=false,section=0,scroll=0
let topic,muted,completed,simulation,phase,slow,report
const button=(txt,fn,cls='')=>'<button class="'+cls+'" onclick="'+fn+'">'+txt+'</button>'
const row=(ic,title,sub,fn)=>button(icon(ic)+'<span>'+title+'<small>'+sub+'</small></span>'+icon('chevron'),fn,'row')
const detail=k=>themes[Math.floor(k/3)]+' · Leçon '+(k%3+1)+' sur 3'
function next(){
 if(prefs.last!=null)return prefs.last
 const index=labels.findIndex((_,i)=>!prefs.done.includes(i))
 return index<0?0:index
}
function streak(){
 let n=0
 while(prefs.days.includes(localDay(-n)))n++
 return n
}
function stop(){
 epoch++;clearTimeout(job);recognition?.abort();recognition=null;ctx?.close();ctx=null
}
function clear(){
 stop();releaseMicrophone();testing=false;active=false
}
function page(n=0,depth=0){
 const previous=section
 if(n===2&&depth&&!previous)scroll=view.scrollTop
 clear();section=depth;voice=prefs.voice;view.scrollTop=0;nav.hidden=false
 nav.innerHTML=['Studio','Réglages'].map((title,i)=>button(icon(i?'settings':'studio')+title,'page('+i*2+')',i*2===n?'selected':'')).join('')
 nav.children[n/2].setAttribute('aria-current','page')
 if(!n)return home()
 settings(depth,{profile:levels[prefs.level],levels,row,recognition:!!Recognition,done:prefs.done.length})
 view.classList.toggle('overview',!depth)
 if(depth)$('.back').focus({preventScroll:true})
 else if(previous){view.scrollTop=scroll;$('[data-section="'+previous+'"]')?.focus({preventScroll:true})}
}
function connect(id){
 if(!id){document.body.classList.remove('large','still');nav.hidden=true;entry(view,connect);return}
 account(id);page()
}
function logout(){clear();account(null);section=0;connect(null)}
function home(){
 topic=next()
 const started=prefs.inProgress===topic,finished=prefs.done.length===9,review=prefs.done.includes(topic)
 view.className='studio'
 view.innerHTML=`<div class="top"><b>melody<span>.</span></b>${button(icon('flame')+streak()+(streak()>1?' jours':' jour')+' · Ma régularité','days()','streak')}</div>
 <div class="scene"><div class="art"><img alt="Melody" src="${mascot(0)}"><lagon-mascot pose="idle"></lagon-mascot></div>
 <div aria-live="polite"><h1>On chante ensemble en live ?</h1><p>${finished?'Toutes les leçons sont terminées. On révise ?':started?'On reprend là où tu en étais.':review?'On revoit cette leçon ensemble ?':prefs.done.length?'Ta prochaine leçon est prête.':'Je te guide à la voix, à ton rythme.'}</p></div></div>
 <footer>${button(icon('route')+'<span><small>'+detail(topic)+'</small><b>'+labels[topic]+'</b></span><span class=open-plan>Parcours</span>'+icon('chevron'),'plan()','lesson')}
 ${button(icon('mic')+(review?'Rejouer la leçon':started?'Reprendre en live':'Démarrer en live'),'start()','primary')}
 <small>Le micro s’active au démarrage.</small></footer>`
}
function plan(){
 view.className='plan';view.scrollTop=0
 view.innerHTML=button(icon('back')+'Studio','page()')+'<h1>Mon parcours</h1><p>'+prefs.done.length+' / 9 · '+levels[prefs.level]+'</p><p>Choisis ta leçon. Tu la démarreras dans le Studio.</p>'+themes.map((name,i)=>'<h2>'+name+'</h2>'+labels.slice(i*3,i*3+3).map((text,j)=>{
 const k=i*3+j
 const done=prefs.done.includes(k)
 const status=k===topic?(done?'À revoir':prefs.inProgress===k?'En cours':'Sélectionnée'):done?'Terminée':''
 return button(icon(prefs.done.includes(k)?'check':'note')+'<span>'+text+'</span>'+(status?'<small class=state>'+status+'</small>':'')+icon('chevron'),'pick('+k+')','row '+(topic===k?'current':''))
 }).join('')).join('')
}
function pick(i){prefs.last=i;save();page();$('footer .primary').focus({preventScroll:true})}
function days(){
 view.className='days';view.scrollTop=0
 const n=streak(),date=new Date(),start=(date.getDay()+6)%7
 const stamp=i=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+i-start)
 const range=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long',year:'numeric'}).formatRange(stamp(0),stamp(6))
 view.innerHTML=button(icon('back')+'Studio','page()')+'<h1>Ma régularité</h1><div class="award">'+icon('flame')+'<h2>'+n+' jour'+(n>1?'s':'')+' de suite</h2><p>Une connexion par jour suffit pour garder ta série.</p></div><h2>Mes connexions</h2><p>'+range+'</p><div class=week aria-label="Connexions de la semaine">'+['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map((l,i)=>'<div>'+l+'<b aria-label="'+new Date(date.getFullYear(),date.getMonth(),date.getDate()+i-start).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+(prefs.days.includes(localDay(i-start))?', visite enregistrée':'')+'" class="'+(prefs.days.includes(localDay(i-start))?'marked':'')+'">'+new Date(date.getFullYear(),date.getMonth(),date.getDate()+i-start).getDate()+'</b></div>').join('')+'</div><h2>Mon objectif de la semaine</h2><progress max="'+prefs.goal+'" value="'+weekly()+'"></progress><p>'+weekly()+' / '+prefs.goal+' séances terminées</p><p>'+ (weekly()>=prefs.goal?'Objectif atteint !':'Une séance compte après un exercice réalisé en live.')+'</p>'
}
function pose(v,title,msg){
 const state=$('#live-status')
 if(state)state.textContent=simulation?'Écoute seule':muted?'Micro coupé':v==='loading'?'Accès micro':v==='error'?'Micro indisponible':v==='speaking'?'Melody parle':(topic===3||topic===4)&&phase==='exercise'?'Respiration':'Micro actif'
 if(state)state.classList.toggle('off',muted||simulation||v==='error')
 const wave=$('.wave')
 if(wave)wave.style.removeProperty('--sound')
 $('.art').dataset.pose=v;$('lagon-mascot').setAttribute('pose',v);$('.art img').src=mascot(0,v);$('h1').textContent=title;$('p').textContent=msg
}
function controls(){
 const toggle=$('.toggle')
 if(!toggle){
 $('footer').innerHTML='<div class=wave aria-hidden=true>'+[8,14,24,12,32,18,28,12,16,8].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</div>'+button('','toggleMicrophone()','toggle primary')+'<button class=retry hidden onclick="retry()">Refaire un essai</button>'+button('Quitter la séance','finish()','end')+'<button class=discard hidden onclick="page()">Quitter sans valider</button>'
 }
 const b=$('.toggle')
 b.innerHTML=icon(muted?'mic':'micOff')+(muted?'Reprendre le live':'Couper le micro')
 $('.wave').classList.toggle('quiet',muted)
 $('.retry').hidden=muted||phase!=='feedback'||simulation
 $('.end').textContent=simulation?'Retour au Studio':completed?([3,4].includes(topic)?'J’ai terminé · Voir le bilan':'Terminer et voir le bilan'):'Quitter sans valider'
 $('.discard').hidden=!muted||!completed||simulation
 $('.end').classList.toggle('ready',completed&&!simulation)
}
async function start(sim=false){
 clear();topic=next();view.scrollTop=0;simulation=sim;muted=false
 nav.hidden=true;view.classList.add('session')
 $('.top').innerHTML='<small>'+detail(topic)+'</small><strong id=live-status role=status></strong>'
 pose('loading','Un instant…','Activation du micro')
 $('footer').innerHTML=button('Annuler','page()')
 simulation=sim;completed=false;report=null;muted=false;slow=false;phase='exercise'
 const id=epoch
 try{
 ctx=new AudioContext();await ctx.resume()
 if(epoch!==id)return
 if(!sim){
 const m=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}})
 if(epoch!==id||document.hidden){m.getTracks().forEach(t=>t.stop());return}
 stream=m
 }
 if(!sim){prefs.last=topic;prefs.inProgress=topic;save()}
 active=true;controls();$('.toggle').focus({preventScroll:true});turn()
 }catch{
 if(epoch!==id)return
 clear();pose('error','Micro indisponible','Autorise le micro dans ton navigateur, puis réessaie.')
 $('footer').innerHTML=button('Réessayer','start()','primary')+button('Écouter sans valider','start(true)')+button('Retour au Studio','page()')
 }
}
function releaseMicrophone(){
 stream?.getTracks().forEach(track=>track.stop())
 stream=null
}
function mute(){
 muted=true
 stop()
 releaseMicrophone()
 controls()
 pose('muted','Micro coupé','Ta leçon reste ouverte. Reprends quand tu veux.')
}
async function resume(){
 if(!active||!muted)return
 stop()
 const id=epoch
 $('.toggle').textContent='Annuler la reprise'
 try{
  ctx=new AudioContext()
  await ctx.resume()
  if(id!==epoch)return
  if(!simulation){
   const microphone=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}})
   if(id!==epoch||document.hidden){microphone.getTracks().forEach(track=>track.stop());return}
   stream=microphone
  }
  muted=false
  turn()
 }catch{
  if(id!==epoch)return
  mute()
  pose('error','Micro indisponible','Vérifie les autorisations du navigateur et réessaie.')
 }
}
function toggleMicrophone(){
 if(!muted||ctx)return mute()
 void resume()
}
const buffers=new Map()
async function say(indices,id,after=()=>{}){
 if(!voice){job=setTimeout(after,active?3400:0);return}
 const ac=ctx??=new AudioContext()
 try{
 await ac.resume()
 for(const n of indices){
 if(!buffers.has(n))buffers.set(n,fetch(voicePath+n+'.mp3').then(r=>{if(!r.ok)throw Error('Consigne indisponible');return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)))
 const audio=await buffers.get(n)
 if(epoch!=id||ctx!==ac)return
 const node=ac.createBufferSource();node.buffer=audio;node.playbackRate.value=slow?.85:rates[prefs.rate];node.connect(ac.destination)
 await new Promise(resolve=>{node.onended=resolve;node.start()})
 if(epoch!=id)return
 }
 after()
 }catch{if(epoch==id){buffers.clear();job=setTimeout(after,3000)}}
}
function tone(k=topic){
 ctx??=new AudioContext();ctx.resume()
 const f0=220; const notes=[2,7].includes(k)?[f0,f0*1.12246,f0*1.25992]:[f0]
 notes.forEach((f,i)=>{const a=ctx.currentTime+i*.55,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.connect(g).connect(ctx.destination);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.14,a+.06);g.gain.linearRampToValueAtTime(0,a+.54);o.start(a);o.stop(a+.55)})
}
async function micTest(){
 const status=$('#signal'),btn=$('.meter button'),bar=$('meter')
 if(testing){clear();status.textContent='Test terminé · Micro coupé';btn.textContent='Tester à nouveau';bar.value=0;return}
 const id=++epoch
 testing=true;status.textContent='Autorise le micro…';btn.textContent='Arrêter le test'
 try{
 ctx=new AudioContext();await ctx.resume()
 if(epoch!==id)return
 const m=await navigator.mediaDevices.getUserMedia({audio:true})
 if(epoch!==id){m.getTracks().forEach(t=>t.stop());return}
 stream=m
 const a=ctx.createAnalyser(),data=new Float32Array(1024)
 ctx.createMediaStreamSource(stream).connect(a)
 const end=Date.now()+15000
 let heard=false
 function tick(){
 if(epoch!==id)return
 a.getFloatTimeDomainData(data)
 const volume=Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length)
 bar.value=Math.min(volume*7,1)
 heard=heard||volume>.018
 status.textContent=volume>.6?'Éloigne un peu le micro':heard?'Son détecté':'Parle près du micro'
 if(Date.now()>end){micTest();status.textContent=heard?'Son détecté · Micro coupé':'Aucun son détecté · Micro coupé';return}
 job=setTimeout(tick,120)
 }
 tick()
 }catch{if(epoch===id){clear();bar.value=0;btn.textContent='Réessayer';status.textContent='Micro indisponible. Vérifie les autorisations du site.'}}
}
function turn(prefix=[]){
 controls()
 const id=++epoch
 recognition?.abort();recognition=null
 const asking=phase==='feedback'
 const breath=topic===3||topic===4
 const parts=asking?[13+topic,...(prefs.dictate&&Recognition?[27]:[])]:[...prefix,topic,...(prefs.level&&!breath?[20+prefs.level]:[])]
 pose('speaking',asking?'Comment tu te sens ?':labels[topic],parts.map(i=>lines[i]).join(' '))
 say(parts,id,()=>{
 if(id!==epoch)return
 if(asking)return listen(id,true)
 if(breath){
 pose('idle','Inspire doucement','Relâche les épaules.')
 job=setTimeout(()=>{
 pose('idle','Souffle doucement',lines[topic])
 job=setTimeout(()=>feedback(),4000)
 },4000);return
 }
 tone();job=setTimeout(()=>listen(id,false),[2,7].includes(topic)?1850:800)
 })
}
function feedback(){completed=true;phase='feedback';controls();turn()}
function retry(){
 if(!active||muted)return
 stop();ctx=new AudioContext();ctx.resume();phase='exercise';controls();$('.toggle').focus({preventScroll:true});turn()
}
function listen(id,asking){
 pose('idle',asking?'Je t’écoute':'À toi de chanter',asking?(prefs.dictate&&Recognition?'« Encore », « plus doucement » ou « terminer ».':'Fais un son pour recommencer ou termine la séance.'):lines[topic])
 if(simulation){job=setTimeout(()=>asking?finish():feedback(),3500);return}
 function repeat(prefix=[]){phase='exercise';turn(prefix)}
 if(asking&&prefs.dictate&&Recognition){
 recognition=new Recognition();recognition.lang='fr-FR';recognition.processLocally=true
 recognition.onresult=e=>{
 if(id!==epoch)return
 const q=e.results[0][0].transcript.toLowerCase()
 if(/termin|stop|arrêt/.test(q))return finish()
 if(/douce|lent|ralent/.test(q)){slow=true;return repeat([31])}
 repeat(/encore|recommenc/.test(q)?[]:[28])
 }
 recognition.onend=()=>{if(id===epoch){$('p').textContent='Fais un son pour recommencer.';detect()}}
 try{recognition.start();return}catch{recognition=null}
 }
 detect()
 function detect(){
 const a=ctx.createAnalyser(),src=ctx.createMediaStreamSource(stream);src.connect(a);const data=new Float32Array(4096)
 a.fftSize=data.length
 let count=0,last=0
 const analysis=asking?null:startAnalysis([2,7].includes(topic)?null:220)
 function check(){
 if(epoch!==id)return
 a.getFloatTimeDomainData(data)
 const rms=Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length)
 const wave=$('.wave')
 if(wave)wave.style.setProperty('--sound',Math.min(7,1+rms*40))
 const hz=!asking&&rms>.018?pitchHz(data,ctx.sampleRate):null
 if(asking?rms>.018:hz){if(Date.now()-last>170)count=0;count++;last=Date.now()}
 analysis?.sample(hz,performance.now())
 if(count>=(asking?4:8)&&Date.now()-last>gaps[prefs.gap]){src.disconnect();if(asking)repeat();else{report=analysis.finish();feedback()}return}
 job=setTimeout(check,60)
 }
 check()
 }
}
function finish(){
 if(!active)return
 if(!completed||simulation)return page()
 clear();visit()
 if(!prefs.done.includes(topic))prefs.done.push(topic)
 const finishedAt=Date.now()
 prefs.dates.push(finishedAt)
 if(report)(prefs.reports??=[]).push({lesson:topic,at:finishedAt,report})
 const pending=labels.map((_,i)=>(topic+1+i)%9).find(i=>!prefs.done.includes(i))
 prefs.inProgress=null;prefs.last=pending??null;save()
 nav.hidden=false;view.className='result';view.scrollTop=0
 view.innerHTML='<img src="'+mascot(0,'success')+'" alt="Melody"><small>'+detail(topic)+'</small><h1>Leçon terminée !</h1><p>'+labels[topic]+' · '+prefs.done.length+' / 9</p><div class=award>'+icon('target')+'<b>'+weekly()+' / '+prefs.goal+' séances cette semaine</b></div>'+(pending!=null?'<p>À suivre · '+labels[pending]+'</p>'+button(icon('mic')+'Démarrer la suite en live','nextLive()','primary')+'<small>Le micro se réactivera.</small>':'<p>Tu as terminé les trois thèmes !</p>')+button('Retour au Studio','page()')
 if(report){const summary=document.createElement('p');summary.textContent=describe(report);view.querySelector('.award').after(summary)}
 view.querySelector('h1').tabIndex=-1
 view.querySelector('h1').focus({preventScroll:true})
}
function nextLive(){page();start()}
function change(i){
 const d=$('dialog')
 d.innerHTML='<h2 id=confirmTitle>Passer au niveau '+levels[i]+' ?</h2><p>Ton parcours recommencera à la première leçon de ce niveau. Ta série et tes séances seront conservées.</p>'+button('Garder mon niveau','this.parentElement.close()')+button('Confirmer','confirmLevel('+i+')','primary')
 d.showModal()
}
function confirmLevel(i){$('dialog').close();prefs.level=i;prefs.inProgress=null;prefs.last=null;prefs.done=[];save();page(2,1)}
function askErase(){
 const d=$('dialog')
 d.innerHTML='<h2 id=confirmTitle>Réinitialiser ce profil ?</h2><p>Tes réglages, tes séances et ta série sur cet appareil seront effacés.</p>'+button('Annuler','this.parentElement.close()')+button('Confirmer','erase()','primary')
 d.showModal()
}
function setPreference(k,value){
 const idx=[...view.querySelectorAll('button')].indexOf(document.activeElement),top=view.scrollTop
 prefs[k]=value;display();save();page(2,section)
 view.scrollTop=top;view.querySelectorAll('button')[idx]?.focus({preventScroll:true})
}
Object.assign(window,{page,days,plan,pick,retry,logout,start,toggleMicrophone,finish,nextLive,change,confirmLevel,askErase,erase:()=>{$('dialog').close();account(user,true);page()},micTest,coach:n=>{stop();say([n],epoch)},selectPref:setPreference,flip:k=>setPreference(k,!prefs[k])})
document.onvisibilitychange=()=>{
 if(!document.hidden){const newDay=user&&!prefs.days.includes(localDay());visit();if(newDay&&view.className==='studio')page();return}
 if(testing)micTest()
 else if(active)mute()
 else if(!active&&view.classList.contains('session'))page()
 else if(!active)stop()
}
window.onpagehide=clear
window.onpageshow=e=>{if(e.persisted)connect(load())}
connect(load())
