// The skill drawings illustrate the tools, without using customer readings.
import {skills, stages} from './data.js'

const skillIds=['plc','reliability','data']
const captions=['PLC   /   Signal path','Sensor   /   Vibration trace','Reports   /   Cycle trends']
function diagram(i){
 if(i===0){
   let rack=''
   for(let n=0;n<6;n++){
     const x=99+n*23
     rack+=`<rect x="${x}" y="14" width="20" height="69" rx="2" fill="#293b4e" stroke="#64839b"/>
       <path d="M${x+4} 24h12m-12 5h12m-12 5h12m-12 30h12m-12 6h12" stroke="#071322" stroke-width="3"/>
       <rect class="lamp" style="animation-delay:${n*.19}s" x="${x+5}" y="44" width="10" height="6" fill="var(--ice)"/>`
   }
   return `<path class="wire" d="M39 49H98M232 49H309"/>
      <rect x="10" y="32" width="32" height="34" rx="4" fill="#202e40" stroke="#7b9db5"/>
      <circle cx="26" cy="49" r="8" fill="var(--hot)"/>${rack}
      <g class="rotor"><circle cx="299" cy="49" r="23" fill="#172637" stroke="var(--ice)"/>
      <path d="M299 31v36M281 49h36" stroke="var(--hot)" stroke-width="6"/>
      <circle cx="299" cy="49" r="7" fill="#c3d7ea"/></g>`
 }
 if(i===1){
   let points=''
   for(let x=94;x<325;x++){
     const peak=6+26*Math.pow(Math.sin(x/37),10)
     const y=49+peak*Math.sin(x*.8)+3*Math.cos(x*.27)
     points+=x+','+Math.round(y)+' '
   }
   return `<circle cx="44" cy="49" r="33" fill="#192631" stroke="#70899a" stroke-width="4"/>
      <circle cx="44" cy="49" r="23" class="rotor" fill="none" stroke="var(--hot)" stroke-width="11" stroke-dasharray="10 8.06"/>
      <circle cx="44" cy="49" r="13" fill="#09131c" stroke="#70899a" stroke-width="3"/>
      <polyline points="${points}" stroke="var(--ice)" stroke-width="1.6" fill="none"/>
      <path d="M95 9v80" class="sweep" stroke="var(--hot)" stroke-width="2"/>`
 }
 let bars=''
 for(let n=0;n<12;n++){
   const h=16+(n*29)%47
   bars+=`<rect class="trend" x="${14+n*26}" y="${84-h}" height="${h}" width="16" style="animation-delay:${n*.09}s" rx="2" fill="#376b85"/>`
 }
 return `${bars}<path d="M19 61L49 44 83 51 142 29 193 33 251 14 283 26 310 14" fill="none" stroke="var(--hot)" stroke-width="3"/><circle class="lamp" cx="310" cy="14" r="5" fill="var(--ice)"/>`
}

export function skillPanels(container,sound){
 const buttons=skills.map(([icon,title],i)=>`
   <button aria-expanded="false" aria-controls="skillView" data-key="${skillIds[i]}">
    <i data-lucide="${icon}"></i>${title}<i data-lucide="chevron-down"></i>
   </button>`)
 container.innerHTML=buttons.join('')+'<div id="skillView" hidden></div>'
 const view=container.lastElementChild
 const tabs=container.querySelectorAll('button')
 tabs.forEach((button,i)=>{
   button.onclick=()=>{
     const close=button.getAttribute('aria-expanded')==='true'
     for(const tab of tabs)tab.setAttribute('aria-expanded','false')
     view.hidden=close
     sound(close?'close':skillIds[i])
     if(close){
       view.replaceChildren()
       return
     }
     button.setAttribute('aria-expanded','true')
     // Placing the panel after its button keeps the mobile reading order natural.
     button.after(view)
     view.innerHTML=`<div><small>${captions[i]}</small><p>${skills[i][2]}</p></div>
       <svg class="scope" viewBox="0 0 336 98" aria-hidden="true">${diagram(i)}</svg>`
     showIfClipped(view,button)
   }
 })

}

// Only move the page if the visitor cannot see the new content.
export function showIfClipped(panel,control){
 requestAnimationFrame(()=>{
   const rect=panel.getBoundingClientRect()
   if(!rect.height)return
   const top=control.getBoundingClientRect().top
   if(rect.bottom>innerHeight-30 || top<80){
     const amount=Math.min(top-94,rect.bottom-innerHeight+45)
     window.scrollBy({top:amount,behavior:document.documentElement.classList.contains('motion-off')?'instant':'smooth'})
   }
 })
}

// Each strip occupies the same share of the track as its time in the cycle.
export function cycleStrip(values){
 const total=values.reduce((a,b)=>a+b)
 let track=''
 for(let i=0;i<values.length;i++){
   track+=`<div style="flex:${values[i]}"><span>${stages[i]}</span></div>`
 }
 return `<div class="timeline" aria-hidden="true" style="--period:${total/3}s">${track}<i></i></div>`
}
