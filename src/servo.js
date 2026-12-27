import {createDictation} from './dictation.js'

const head=`<svg viewBox="0 0 64 64" class="servo" aria-hidden="true">
 <circle cx="32" cy="32" r="31" fill="#08141f" stroke="#53758c"/>
 <g class="gauge">
   <circle cx="32" cy="32" r="27" fill="none" stroke="#6b9bb4" stroke-dasharray="2 4.06" stroke-width="3"/>
   <circle cx="32" cy="32" r="27" fill="none" stroke="#ff8038" stroke-dasharray="29 56" stroke-width="4"/>
   <circle cx="32" cy="5" r="3" fill="#80f5ff"/>
 </g>
 <path d="M32 22v-7" stroke="#cfdfed" stroke-width="3"/><circle cx="32" cy="15" r="3" fill="#ff7933"/>
 <rect x="11" y="30" width="42" height="11" rx="4" fill="#ff7933"/>
 <rect x="15" y="21" width="34" height="27" rx="9" fill="#cde1ed"/>
 <rect x="18" y="26" width="28" height="16" rx="6" fill="#06101c"/>
 <path class="eyes" d="M26 32v5m12-5v5" stroke="#70f3ff" stroke-width="4" stroke-linecap="round"/>
 <path d="M29 45h6" stroke="#3d5767" stroke-width="2" stroke-linecap="round"/>
</svg>`

export function setupServo(){
 const chat=document.querySelector('#chat')
 const field=chat.querySelector('input')
 const mic=chat.querySelector('#mic')
 const status=chat.querySelector('#speech')
 const send=chat.querySelector('button[type="submit"]')
 const bot=document.querySelector('#bot')
 bot.insertAdjacentHTML('afterbegin',head)
 chat.querySelector('.chathead').insertAdjacentHTML('afterbegin',head)
 const Recognition=window.SpeechRecognition || window.webkitSpeechRecognition
 const voice=createDictation(Recognition,({state,text,message})=>{
   const listening=state!=='idle'
   field.value=text
   field.readOnly=listening
   send.disabled=listening
   for(const option of chat.querySelectorAll('#suggest button'))option.disabled=listening
   chat.classList.toggle('listening',listening)
   mic.setAttribute('aria-pressed',String(listening))
   mic.title=listening?'Stop voice typing':'Start voice typing'
   mic.setAttribute('aria-label',mic.title)
   status.textContent=message
   if(!listening && !chat.hidden && !document.hidden)field.focus()
 })
 mic.onclick=()=>{
   if(field.readOnly)voice.stop()
   else voice.start(field.value)
 }
 field.oninput=()=>status.textContent=''
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)voice.cancel()
 })
 window.addEventListener('pagehide',voice.cancel)
 return voice
}
