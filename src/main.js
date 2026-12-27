import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/manrope'
import '@fontsource/ibm-plex-mono/500.css'
import './style.css'
import './game.css'
import {installGame} from './game.js'
import {installSorter} from './sorter.js'
import './panels.css'
import './servo.css'
import {setupServo} from './servo.js'
import './roleArt.css'
import {roleArt} from './roleArt.js'
import {installClicks} from './fasteners.js'
import {sound,setSound,playCycle,audioTime} from './sound.js'
import {skillPanels,cycleStrip,showIfClipped} from './panels.js'
import {createIcons,Activity,ArrowDown,ArrowUpRight,Mic,Square,ChartNoAxesCombined,ChevronDown,CircuitBoard,Cpu,Download,Factory,Gamepad2,GraduationCap,Grab,Linkedin,Mail,MapPin,Menu,Phone,Pause,Play,RefreshCw,Rotate3d,Send,Settings,Volume2,VolumeX,Wrench,X} from 'lucide'
import {jobs,skills,lookup,stages,baseline,cases,readings} from './data.js'
const $=s=>document.querySelector(s)
function icons(){
 createIcons({icons:{Activity,ArrowDown,ArrowUpRight,Mic,Square,ChartNoAxesCombined,ChevronDown,CircuitBoard,Cpu,Download,Factory,Gamepad2,GraduationCap,Grab,Linkedin,Mail,MapPin,Menu,Phone,Pause,Play,RefreshCw,Rotate3d,Send,Settings,Volume2,VolumeX,Wrench,X}})
}
const root=document.documentElement
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function pauseMotion(paused){
 root.classList.toggle('motion-off',paused)
 root.classList.toggle('motion-on',!paused)
 const name=paused?'Resume animations':'Pause animations'
 $('#motion').setAttribute('aria-label',name)
 $('#motion').title=name
 $('#motion').setAttribute('aria-pressed',paused)
 document.dispatchEvent(new CustomEvent('motionchange',{detail:paused}))
}
pauseMotion(reduced.matches)
reduced.addEventListener('change',()=>pauseMotion(reduced.matches))
$('#motion').onclick=()=>pauseMotion(!root.classList.contains('motion-off'))

// Only the open, visible job owns a loop. Opening chat suspends it.
let enabled=true
let unlocked=false
let playing=null
let stopLoop
const visibleJobs=new Set()
function syncAudio(){
 let next=$('#jobs details[open]')
 if(!unlocked || !enabled || root.classList.contains('page-hidden') || document.hidden || !$('#chat').hidden || !visibleJobs.has(next))next=null
 if(playing===next)return
 if(playing){
   stopLoop()
   playing.classList.remove('playing')
 }
 playing=next
 if(next){
   next.classList.add('playing')
   // Follow the sound buffer's clock so a slow frame cannot shift the next cycle.
   const stop=playCycle(next.dataset.scene)
   const start=audioTime()
   const drawing=next.querySelector('.role-art')
   let frame
   let animations=[]
   function follow(){
     if(!root.classList.contains('motion-off')){
       if(!animations.length)animations=drawing.getAnimations({subtree:true})
       const elapsed=(audioTime()-start)*1000
       for(const motion of animations){
         if(motion.playState!=='paused')motion.pause()
         motion.currentTime=elapsed
       }
     }else animations=[]
     frame=requestAnimationFrame(follow)
   }
   follow()
   stopLoop=()=>{
     stop()
     cancelAnimationFrame(frame)
     for(const motion of animations){
       if(motion.playState==='paused')motion.play()
     }
   }
 }
}
const jobWatcher=new IntersectionObserver(entries=>{
 for(const entry of entries){
   const job=entry.target.closest('details')
   if(entry.isIntersecting && entry.boundingClientRect.height>0 && entry.intersectionRatio>=.24)visibleJobs.add(job)
   else visibleJobs.delete(job)
 }
 syncAudio()
},{threshold:[0,.24],rootMargin:'-74px 0px 0px 0px'})
function pageVisible(visible){
 root.classList.toggle('page-hidden',!visible)
 if(!visible)visibleJobs.clear()
 else {
   for(const body of document.querySelectorAll('.job-body')){
     jobWatcher.unobserve(body)
     jobWatcher.observe(body)
   }
 }
 syncAudio()
}
document.addEventListener('visibilitychange',()=>pageVisible(!document.hidden))
window.addEventListener('pagehide',()=>pageVisible(false))
window.addEventListener('pageshow',()=>pageVisible(true))
function updateSpeaker(){
 const name=enabled?'Mute sound':'Turn on sound'
 $('#audio').innerHTML='<i data-lucide="'+(enabled?'volume-2':'volume-x')+'"></i>'
 $('#audio').setAttribute('aria-pressed',enabled)
 $('#audio').setAttribute('aria-label',name)
 $('#audio').title=name
 icons()
}
function unlock(event){
 if(!enabled || event.target.closest?.('#audio'))return
 if(!unlocked || audioTime()===0){
   unlocked=setSound(true)
   syncAudio()
 }
}
for(const type of ['pointerdown','pointerup','keydown','click']){
 document.addEventListener(type,unlock,true)
}
installClicks(sound)
installSorter($('#sorter'),sound)
installGame($('#robot-game'),sound)
$('#audio').onclick=()=>{
 enabled=setSound(!enabled)
 unlocked=enabled
 updateSpeaker()
 syncAudio()
 if(!playing)sound('start')
}
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button,summary')
 if(!el || el.matches('#audio,#grip,#bars button,#bot,#mic,#robot-game button,#skills button,#next,.chathead button'))return
 if(el.matches('summary')){
   if(el.parentNode.open)sound('close')
   else if(el.closest('.training'))sound('education')
   else sound('open')
 }else if(el.hasAttribute('download'))sound('resume')
 else if(el.matches('a[href^="#"]'))sound('scan')
 else if(el.matches('a[href^="mailto:"],a[href^="tel:"]'))sound('connect')
 else sound('tap')
})
$('#menu').onclick=()=>{
 $('#menu').setAttribute('aria-expanded',$('#links').classList.toggle('show'))
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu')){
  $('#links').classList.remove('show')
  $('#menu').setAttribute('aria-expanded','false')
 }
})
function highlight(){
 let id='home'
 const distance=Math.max(1,document.documentElement.scrollHeight-innerHeight)
 $('#progress').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/distance))+')'
 for(const section of document.querySelectorAll('main>section')){
   if(section.getBoundingClientRect().top<innerHeight*.38)id=section.id
 }
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)id='contact'
 for(const a of document.querySelectorAll('#links a'))a.classList.toggle('active',a.hash==='#'+id)
}
window.addEventListener('scroll',highlight,{passive:true})
new ResizeObserver(highlight).observe(document.body)
const sectionWatcher=new IntersectionObserver(entries=>{
 for(const entry of entries){
   entry.target.classList.toggle('away',!entry.isIntersecting)
   if(entry.isIntersecting){
     const block=entry.target.matches('.block')?entry.target:entry.target.querySelector('.block')
     block?.classList.add('in-view')
   }
 }
},{rootMargin:'0px 0px -40px'})
for(const section of document.querySelectorAll('main>section'))sectionWatcher.observe(section)
skillPanels($('#skills'),sound)
const sceneIds=['husky','flodraulic','castor','tools']
$('#jobs').innerHTML=jobs.map(([company,title,date,place,icon,items],i)=>`
 <details name="jobs" data-scene="${sceneIds[i]}" ${i===0?'open':''}><summary><i data-lucide="${icon}"></i><div><h3>${company}</h3>${title}</div><small>${date}</small><i data-lucide="chevron-down"></i></summary>
 <div class="job-body"><div class="story"><small>${place}</small><ul>${items.map(line=>'<li>'+line+'</li>').join('')}</ul></div>${roleArt(i)}</div></details>`).join('')
// Disclosure animation and sound follow the same selected job.
for(const job of document.querySelectorAll('#jobs details')){
 const body=job.querySelector('.job-body')
 jobWatcher.observe(body)
 job.addEventListener('toggle',()=>{
   syncAudio()
   if(job.open && job.dataset.used)showIfClipped(body,job.querySelector('summary'))
   highlight()
 })
 job.querySelector('summary').onclick=()=>job.dataset.used='yes'
}
let index=0
function loadCase(){
 const values=readings(index)
 $('#total').textContent=values.reduce((a,b)=>a+b)+' s / cycle'
 $('#case').textContent='Case 0'+(index+1)+' / 04'
 $('#feedback').textContent='A normal cycle takes 18 seconds. Which stage accounts for the extra time?'
 $('#track').innerHTML=cycleStrip(values)
 $('#bars').replaceChildren()
 stages.forEach((name,i)=>{
  const button=document.createElement('button')
  button.innerHTML=`<strong>${name}</strong><div><em style="width:${baseline[i]*6.7}%"></em><em style="width:${values[i]*6.7}%"></em></div><span>${baseline[i]} → ${values[i]}</span>`
  button.onclick=()=>{
    const hit=cases[index][0]===i
    sound(hit?'correct':'miss')
    $('#feedback').textContent=hit?cases[index][2]:name+' stayed at '+values[i]+' seconds. Look for the biggest change.'
    for(const other of $('#bars').children)other.className=''
    button.className=hit?'hit':'miss'
    const steps=document.querySelectorAll('.timeline div')
    steps.forEach((step,j)=>step.classList.toggle('active',i===j))
  }
  $('#bars').append(button)
 })
}
$('#next').onclick=()=>{
 sound('cycle')
 index=(index+1)%cases.length
 loadCase()
}
loadCase()
const chat=$('#chat'),input=$('#chat input')
const voice=setupServo()
function toggleChat(){
 chat.hidden=!chat.hidden
 if(chat.hidden){
   voice.cancel()
   $('#speech').textContent=''
 }
 $('#bot').setAttribute('aria-expanded',!chat.hidden)
 syncAudio()
 sound(chat.hidden?'close':'connect')
 if(chat.hidden)$('#bot').focus()
 else input.focus()
}
$('#bot').onclick=toggleChat
$('.chathead button').onclick=toggleChat
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && !chat.hidden)toggleChat()
})
let online=false,pending=false
fetch('/api/chat').then(r=>r.json()).then(data=>{
 online=data.available===true
 if(online)$('#mode').textContent='AI · Gemini'
}).catch(()=>{})
function bubble(text,role=''){
 const el=document.createElement('div')
 el.textContent=text
 el.className=role
 $('#history').append(el)
 el.scrollIntoView({block:'nearest'})
 return el
}
async function ask(q){
 if(pending||!q||input.readOnly)return
 $('#speech').textContent=''
 chat.classList.add('busy')
 $('#mic').disabled=true
 pending=true
 input.value=''
 bubble(q,'user')
 const response=bubble('Checking profile…','pending')
 let answer=''
 if(online){
  try{
   const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q}),signal:AbortSignal.timeout(11000)})
   if(r.ok)answer=(await r.json()).answer
  }catch{}
 }
 $('#mode').textContent=answer?'AI · Gemini':'Profile lookup'
 response.classList.remove('pending')
 response.textContent=answer||lookup(q)
 $('#history').scrollTop=$('#history').scrollHeight
 pending=false
 chat.classList.remove('busy')
 $('#mic').disabled=false
 if(!chat.hidden)sound('reply')
}
$('form').onsubmit=e=>{e.preventDefault();ask(input.value.trim())}
for(const text of ['Husky','Skills','Education','Contact']){
 const btn=document.createElement('button')
 btn.textContent=text
 btn.onclick=()=>ask(text)
 $('#suggest').append(btn)
}
icons()
highlight()
import('./arm.js').then(({robot})=>robot($('canvas'),sound)).catch(()=>{
 $('.viewport').classList.add('static')
 $('.hud').textContent='ARM 01 / STATIC VIEW'
})
