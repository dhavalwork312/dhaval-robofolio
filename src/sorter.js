// One moving carriage, one moving envelope. Time is measured in seconds.
function ease(t,from,to){
 const u=Math.max(0,Math.min(1,(t-from)/(to-from)))
 return u*u*(3-2*u)
}
export function pose(t){
 const travel=ease(t,2.45,3.96)-ease(t,5.44,6.86)
 const x=157+208*travel
 const lift=ease(t,.72,1.45)-ease(t,1.78,2.38)
 const y=91+58*lift+14*(ease(t,4,4.28)-ease(t,4.65,5.1))
 const jaw=12*(1-ease(t,1.46,1.66)+ease(t,4.31,4.5))
 const feed=ease(t,0,.96)
 const drop=Math.max(0,t-4.46)
 let letterX=58+99*feed,letterY=149
 if(t>=1.45){
   letterX=t<4.46?x:365
   letterY=t<4.46?y:105+540*drop*drop
 }
 return {x,y,jaw,letterX,letterY,feed}
}

function rollers(){
 let parts=''
 for(let x=36;x<=216;x+=30){
   parts+=`<g transform="translate(${x} 218)">
    <circle r="10" fill="url(#aluminium)" stroke="#071423"/><circle class="wheel" r="6" stroke="#465f75" stroke-width="5" stroke-dasharray="3 6.42" fill="#09121a"/>
   </g>`
 }
 return parts
}
const machine=`<svg viewBox="0 0 500 268" fill="none" aria-hidden="true">
<defs>
 <linearGradient id="aluminium" x2="0" y2="1"><stop stop-color="#8daac2"/><stop offset=".28" stop-color="#e5f2f8"/><stop offset=".52" stop-color="#7793a8"/><stop offset="1" stop-color="#35495f"/></linearGradient>
 <linearGradient id="powder" x2="0" y2="1"><stop stop-color="#ffb164"/><stop offset=".18" stop-color="#ff8c3e"/><stop offset=".84" stop-color="#ed5c19"/><stop offset="1" stop-color="#ab3815"/></linearGradient>
 <linearGradient id="housing" x2="0" y2="1"><stop stop-color="#435e75"/><stop offset=".4" stop-color="#21374b"/><stop offset="1" stop-color="#122335"/></linearGradient>
 <linearGradient id="paper" x2="0" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#adcfe5"/></linearGradient>
 <pattern id="ticks" width="10" height="12" patternUnits="userSpaceOnUse"><path d="M2 0v7" stroke="#b5ddf3" stroke-width="2"/></pattern>
 <pattern id="caution" width="16" height="20" patternUnits="userSpaceOnUse"><path d="M-2 16L8 0M14 16L24 0" stroke="#141f2b" stroke-width="7"/></pattern>
 <g id="mail-piece">
   <rect x="-41" width="82" height="53" rx="5" fill="url(#paper)" stroke="#93aec1"/>
   <path d="M-39 51L-6 24H6L39 51" fill="#dfeff8" stroke="#718fa6" stroke-width="2"/>
   <path d="M-40 4L-4 32Q0 35 4 32L40 4" fill="#f2fbff" stroke="#506f8c" stroke-width="2"/>
   <circle cy="30" r="8" fill="url(#powder)" stroke="#ac441e"/>
   <path d="M-3 30l2 2 4-4" stroke="#fff" stroke-width="1.7"/>
 </g>
 <g id="pillar">
   <rect x="-11" y="42" width="22" height="206" rx="4" fill="url(#housing)" stroke="#4c677e"/>
   <path d="M-4 42V239M4 42V239" stroke="#102131" stroke-width="3"/>
   <path d="M-18 248v-9l6-6h24l6 6v9Z" fill="url(#aluminium)"/>
   <rect x="-15" y="27" width="30" height="41" rx="4" fill="url(#powder)"/>
   <path d="M-5 36v21M5 36v21" stroke="#71391f" stroke-width="4"/>
 </g>
 <clipPath id="behind-bin"><rect width="500" height="183"/><rect width="282" height="204"/></clipPath>
 <clipPath id="infeed"><rect x="15" y="135" width="218" height="68"/></clipPath>
</defs>
<ellipse cx="250" cy="249" rx="243" ry="10" fill="#030a10" opacity=".85"/>
<path d="M26 249H473" stroke="#496177"/>
<use href="#pillar" x="48"/><use href="#pillar" x="452"/>
<rect x="64" y="31" width="372" height="31" fill="url(#housing)" stroke="#58758d"/>
<rect x="64" y="36" width="372" height="8" fill="url(#aluminium)"/>
<rect x="64" y="47" width="372" height="9" fill="url(#ticks)"/>
<path d="M65 60H436" stroke="#619aba" stroke-width="2"/>
<path d="M74 226v22M187 226v22" stroke="#567489" stroke-width="12"/>
<rect x="18" y="202" width="216" height="33" rx="16" fill="#101e2c" stroke="#536b83" stroke-width="2"/>
<rect id="belt" x="20" y="204" width="212" height="29" rx="14" stroke="#9fb7c9" stroke-width="3" stroke-dasharray="7 4"/>
${rollers()}
<path d="M273 220l9 8-9 8m-17-16 9 8-9 8" stroke="#6392ad" stroke-width="3"/>
<rect x="300" y="165" width="130" height="79" rx="10" fill="url(#housing)" stroke="#698296"/>
<rect x="309" y="171" width="112" height="20" rx="5" fill="#060e19"/>
<g clip-path="url(#infeed)"><use id="next-letter" href="#mail-piece" x="58" y="149"/></g>
<g clip-path="url(#behind-bin)"><g id="letter"><use href="#mail-piece"/></g></g>
<g id="carrier">
 <path d="M-19 54h38v17h-38Z" fill="url(#housing)" stroke="#617b91"/>
 <path id="rod" stroke="#7995ae" stroke-width="17"/>
 <path id="line" stroke="#71e3ff" stroke-width="3"/>
 <g id="clamp">
   <rect x="-61" y="-15" width="122" height="12" rx="4" fill="url(#housing)" stroke="#8da1b3"/>
   <rect x="-25" y="-21" width="50" height="20" rx="4" fill="url(#powder)"/>
   <path d="M-11 -15h22m-22 7h22" stroke="#702c12" stroke-width="3"/>
   <g id="claw-left"><path d="M-56-13h14v28h-6v9h-9Z" fill="url(#powder)"/><rect x="-48" y="9" width="7" height="18" rx="1" fill="#0a1520" stroke="#537591"/><circle cx="-49" cy="-6" r="3.5" fill="url(#aluminium)"/></g>
   <g id="claw-right"><path d="M56-13H42v28h6v9h9Z" fill="url(#powder)"/><rect x="41" y="9" width="7" height="18" rx="1" fill="#0a1520" stroke="#537591"/><circle cx="49" cy="-6" r="3.5" fill="url(#aluminium)"/></g>
 </g>
 <path d="M0 12V24" stroke="#94b5d3" stroke-width="4"/>
 <circle cy="11" r="5" fill="#71eeff"/>
 <rect x="-47" y="28" width="94" height="32" rx="6" fill="url(#aluminium)"/>
 <rect x="-39" y="18" width="78" height="51" rx="10" fill="url(#powder)" stroke="#ff9653"/>
 <rect x="-30" y="26" width="60" height="34" rx="10" fill="#08111c" stroke="#984419" stroke-width="2"/>
 <path id="gaze" d="M-12 38v10M12 38v10" stroke="#6df4ff" stroke-width="7" stroke-linecap="round"/>
 <circle cx="-34" cy="43" r="2.4" fill="#5a311e"/><circle cx="34" cy="43" r="2.4" fill="#5a311e"/>
</g>
<rect x="303" y="183" width="124" height="64" rx="7" fill="url(#housing)" stroke="#678498"/>
<rect x="296" y="179" width="138" height="14" rx="4" fill="url(#powder)"/>
<rect x="306" y="181" width="118" height="10" fill="url(#caution)"/>
<rect x="347" y="201" width="36" height="36" rx="10" fill="#0a141f" stroke="#51687d"/>
<path d="M316 212h22m-22 7h22m-22 7h22m55-14h21m-21 7h21m-21 7h21" stroke="#071725" stroke-width="3"/>
<path id="receive" d="M365 208v19m-7-7 7 7 7-7" stroke="#65cefe" stroke-width="3" stroke-linecap="round"/>
<g id="ok" stroke="#6dfbd0" stroke-linejoin="round" stroke-linecap="round"><path d="M355 219l7 7 13-15" stroke-width="4"/><path d="M307 185h116" stroke-width="3"/></g>
</svg>`

export function installSorter(container,sound){
 container.innerHTML=machine
 const parts={}
 for(const node of container.querySelectorAll('[id]'))parts[node.id]=node
 function move(id,x,y){
   parts[id].setAttribute('transform','translate('+x+' '+y+')')
 }
 function draw(t){
   const {x,y,jaw,letterX,letterY,feed}=pose(t)
   const incoming=ease(t,5.02,6.5)
   move('carrier',x,0)
   move('letter',letterX,letterY)
   move('next-letter',139*(incoming-1),0)
   move('clamp',0,y)
   move('claw-left',-jaw,0)
   move('claw-right',jaw,0)
   parts.rod.setAttribute('d','M0 64V'+(y-20))
   parts.line.setAttribute('d','M-4 66V'+(y-21))
   const distance=99*feed+139*incoming
   parts.belt.setAttribute('stroke-dashoffset',-distance)
   for(const wheel of container.querySelectorAll('.wheel'))wheel.setAttribute('stroke-dashoffset',-distance*.5)
   const blink=1-.88*Math.max(0,1-Math.abs(t-5.06)*10)
   parts.gaze.setAttribute('transform','translate('+(t<.9?-4:t<4.1?4:-3)+' 43) scale(1 '+blink+') translate(0 -43)')
   const done=ease(t,4.8,4.98)-ease(t,6.36,6.85)
   parts.ok.setAttribute('opacity',done)
   parts.receive.setAttribute('opacity',1-done)
 }
 let visible=false,frame,last=0,time=0
 const cues=[[1.53,'tap'],[2.46,'rotate'],[4.35,'close'],[4.86,'correct']]
 function tick(now){
   if(now-last>30){
     const previous=time
     time=(time+Math.min(.065,(now-last)/1000))%7
     for(const [at,key] of cues){
       if(previous<at && time>=at && document.querySelector('#chat').hidden)sound(key)
     }
     draw(time)
     last=now
   }
   frame=requestAnimationFrame(tick)
 }
 function refresh(){
   cancelAnimationFrame(frame)
   if(!visible||document.hidden||document.documentElement.classList.contains('motion-off'))return
   last=performance.now()
   frame=requestAnimationFrame(tick)
 }
 draw(0)
 new IntersectionObserver(([entry])=>{
   visible=entry.intersectionRatio>.2
   refresh()
 },{threshold:[0,.2]}).observe(container)
 document.addEventListener('visibilitychange',refresh)
 document.addEventListener('motionchange',refresh)
}
