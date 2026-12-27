// The block sits on a station or moves with the closed jaws.
export function newRound(start = 0) {
  return { start, side:start, down:false, holding:false, moves:0, blocked:0, won:false }
}

export function command(state, key) {
  if (state.won) return state
  const block = message => ({...state, blocked:state.blocked + 1, warning:message})
  const next = {...state, moves:state.moves + 1, warning:''}

  if (key === 'height') {
    next.down = !state.down
  } else if (key === 'travel') {
    if (state.down) return block('Travel blocked. Lift the gripper above the barrier first.')
    next.side = 1 - state.side
  } else if (key === 'jaws') {
    if (!state.down) {
      return block(state.holding ? 'Release blocked. Lower the part onto a station first.' : 'Grip blocked. Lower the jaws around the part first.')
    }
    if (!state.holding && state.side !== state.start) return block('No part here. Lift and travel back to the loaded station.')
    next.holding = !state.holding
    next.won = state.holding && state.side !== state.start
  } else return state
  return next
}

function guidance(s) {
  if (s.won) {
    if (s.moves === 6 && !s.blocked) return 'Perfect cycle. You cleared the barrier in six moves without triggering an interlock.'
    return 'Part delivered. An interlock blocks a move until its conditions are met. Can you do it in six moves?'
  }
  if (s.warning) return s.warning
  const overPart = s.side === s.start
  if (s.holding) {
    if (overPart) return s.down ? 'Grip confirmed. Lift the part clear of the barrier.' : 'Clearance confirmed. Travel across the barrier.'
    return s.down ? 'The part is supported. Release it to finish.' : 'Above the target. Lower the part onto the platform.'
  }
  if (!overPart) return 'The part is on the other platform. Return to it with the jaws raised.'
  return s.down ? 'The jaws are in position. Grip the part.' : 'Move the blue part to the orange target. Press Lower to bring the gripper down.'
}

const stations = [246, 396]
const base = {x:93, y:264}
const reach = 174

// Both links have the same length. The elbow sits above the midpoint
// where the two circles around the shoulder and wrist meet.
export function elbowAt(x,y) {
  const dx = x - base.x
  const dy = y - base.y
  const distance = Math.hypot(dx,dy)
  const offset = Math.sqrt(reach*reach - distance*distance/4)
  return {
    x: base.x + dx/2 + dy/distance*offset,
    y: base.y + dy/2 - dx/distance*offset
  }
}

function joint(size) {
  let bolts = ''
  for(let i=0; i<6; i++){
    bolts += `<circle transform="rotate(${60*i})" cy="-18" r="1.6" fill="#d5e8ee"/>`
  }
  return `<g transform="scale(${size})">
    <circle r="28" fill="url(#pickPaint)" stroke="#ffb97e"/>
    <circle r="23" fill="#091520" stroke="url(#pickSteel)" stroke-width="2"/>
    <circle r="13" fill="#243a4d" stroke="#70dbf9" stroke-width="2"/>${bolts}
    <circle r="8" fill="url(#pickSteel)"/><circle r="4" fill="#101c28"/>
  </g>`
}

function link(id, width) {
  return `<g data-piece="${id}">
    <path d="M10 0Q20 -42 77 -33T164 0" fill="none" stroke="#06101b" stroke-width="10"/>
    <path d="M10 0Q20 -42 77 -33T164 0" fill="none" stroke="#49657d" stroke-width="4" stroke-dasharray="2 4"/>
    <rect x="8" y="-${width}" width="158" height="${2*width}" rx="10" fill="url(#pickPaint)" stroke="#fe9c53"/>
    <rect x="34" y="-9" width="110" height="18" rx="5" fill="#0e2336"/>
    <path d="M42 0H135" stroke="url(#pickSteel)" stroke-width="7"/>
    <rect x="77" y="-7" width="55" height="14" rx="3" fill="#213547"/>
    <path d="M84 -4v8m6-8v8m6-8v8m6-8v8" stroke="#7c95a7" stroke-width="3"/>
    <path d="M115 0h10" stroke="#6cdeff" stroke-width="3"/>
  </g>`
}

function station(x,i) {
  return `<g transform="translate(${x},0)">
    <path d="M-47 278H47V301H-47Z" fill="url(#pickDark)" stroke="#567089"/>
    <path d="M-50 274H50V282H-50Z" fill="url(#pickSteel)"/>
    <rect x="-37" y="284" width="74" height="13" rx="4" fill="#0a151d"/>
    <path d="M-31 290H31" stroke="#425e73" stroke-width="4" data-piece="light${i}"/>
    <text x="0" y="326" text-anchor="middle">STATION ${i?'B':'A'}</text>
  </g>`
}

function scene() {
  return `<svg class="pick-scene" viewBox="0 0 500 344" aria-hidden="true">
    <defs>
      <linearGradient id="pickPaint" x2="0" y2="1">
        <stop stop-color="#ffbf7a"/><stop offset=".24" stop-color="#ff8a39"/><stop offset=".76" stop-color="#fa641b"/><stop offset="1" stop-color="#a1370e"/>
      </linearGradient>
      <linearGradient id="pickSteel" x2="0" y2="1">
        <stop stop-color="#b3cede"/><stop offset=".42" stop-color="#e7f4f9"/><stop offset=".6" stop-color="#71879b"/><stop offset="1" stop-color="#42596b"/>
      </linearGradient>
      <linearGradient id="pickDark" x2="0" y2="1">
        <stop stop-color="#4c6c80"/><stop offset=".38" stop-color="#263e53"/><stop offset="1" stop-color="#102130"/>
      </linearGradient>
      <pattern id="pickStripe" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(36)">
        <rect width="6" height="12" fill="#fe8a3f"/>
      </pattern>
    </defs>
    <path d="M21 50V22H49M451 22H479V50M21 294V322H49M451 322H479V294" stroke="#516c84" fill="none" stroke-width="2"/>
    <path d="M53 302H449" stroke="#5a7285" stroke-width="2"/>
    <path d="M246 260V177H396V260" fill="none" stroke="#5bb6ce" stroke-dasharray="4 6" opacity=".62"/>
    ${station(246,0)}${station(396,1)}
    <rect x="310" y="221" width="22" height="80" rx="4" fill="#192c3b" stroke="#6a879c"/>
    <path d="M313 226H329V296H313Z" fill="url(#pickStripe)"/>
    <g data-piece="target">
      <rect x="-28" y="238" width="56" height="35" rx="5" fill="#ff792e20" stroke="#ff9c5e" stroke-width="2" stroke-dasharray="5 4"/>
      <path d="M-9 250L0 260L9 250" stroke="#ff9c5e" fill="none" stroke-width="3"/>
    </g>
    <path d="M38 301V287L58 277V256H128V277L148 287V301Z" fill="url(#pickDark)" stroke="#7d98ab"/>
    <path d="M50 289H136V295H50Z" fill="url(#pickSteel)"/>
    ${link('upper',21)}${link('lower',17)}
    <g transform="translate(93 264)">${joint(1.08)}</g>
    <g data-piece="elbow">${joint(.98)}</g>
    <g data-piece="part">
      <rect x="-27" y="0" width="54" height="35" rx="5" fill="#288cbd" stroke="#99eeff" stroke-width="2"/>
      <path d="M-25 4H25L18 10H-18Z" fill="#70dffc"/>
      <path d="M-19 27H19" stroke="#1b526a" stroke-width="4"/>
      <path d="M-12 17H12" stroke="#c8f8ff" stroke-width="3"/>
    </g>
    <g data-piece="wrist">
      <rect x="-9" y="8" width="18" height="22" fill="url(#pickSteel)"/>
      <rect x="-48" y="21" width="96" height="12" rx="4" fill="url(#pickDark)" stroke="#89a8bd"/>
      <path data-piece="left" d="M-11 27H0V60H-7L-11 53Z" fill="url(#pickPaint)"/>
      <path data-piece="right" d="M11 27H0V60H7L11 53Z" fill="url(#pickPaint)"/>
      ${joint(.68)}
    </g>
    <g data-piece="check" visibility="hidden">
      <g class="pick-rays" stroke="#53efc0" stroke-width="3" stroke-linecap="round">
        <path d="M-24 0h-12M24 0h12M0 -24v-12M-17 -17l-8 -8M17 -17l8 -8"/>
      </g>
      <circle r="18" fill="#53efc0"/><path d="M-8 0L-2 6L9 -6" stroke="#092023" stroke-width="4" fill="none"/>
    </g>
  </svg>`
}

function pose(s){
  return {x:stations[s.side],y:s.down?205:128,jaw:s.holding?28:38}
}

export function installGame(container,sound){
  container.innerHTML=`<div class="pick-stage">
      <div class="pick-top"><small>Robot cell / 01</small><span data-piece="counter"></span></div>
      ${scene()}
    </div>
    <div class="pick-panel">
      <h3>Pick and place</h3>
      <p role="status"></p>
      <div class="pick-keys">
        <span class="start-hint" aria-hidden="true">Start here</span>
        <button data-key="travel">Travel</button>
        <button data-key="jaws"></button>
        <button data-key="height"></button>
      </div>
      <button class="pick-reset">Reset cycle</button>
    </div>`
  const parts={}
  for(const node of container.querySelectorAll('[data-piece]'))parts[node.dataset.piece]=node
  const buttons=container.querySelectorAll('[data-key]')
  const heightButton=container.querySelector('[data-key="height"]')
  const jawButton=container.querySelector('[data-key="jaws"]')
  const reset=container.querySelector('.pick-reset')
  const status=container.querySelector('p')
  let state=newRound()
  let frame=0

  function position(node,x,y,angle=0){
    node.setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`)
  }
  function aim(node,a,b){
    const degrees=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
    position(node,a.x,a.y,degrees)
  }
  function draw(point){
    const elbow=elbowAt(point.x,point.y)
    aim(parts.upper,base,elbow)
    aim(parts.lower,elbow,point)
    position(parts.elbow,elbow.x,elbow.y)
    position(parts.wrist,point.x,point.y)
    position(parts.left,-point.jaw,0)
    position(parts.right,point.jaw,0)
    const destination=stations[1-state.start]
    const resting=state.won?destination:stations[state.start]
    position(parts.part,state.holding?point.x:resting,state.holding?point.y+34:239)
    position(parts.target,destination,0)
    position(parts.check,destination,256)
  }
  function display(){
    draw(pose(state))
    container.removeAttribute('aria-busy')
    parts.counter.textContent=state.moves+(state.moves===1?' move / ':' moves / ')+state.blocked+' blocked' 
    parts.check.setAttribute('visibility',state.won?'visible':'hidden')
    for(let i=0;i<2;i++){
      const color=i===state.start?'#75dbf8':state.won?'#53efc0':'#ff792e'
      parts['light'+i].setAttribute('stroke',color)
    }
    status.textContent=guidance(state)
    status.classList.toggle('blocked',Boolean(state.warning))
    status.classList.toggle('success',state.won)
    container.classList.toggle('perfect',state.won)
    container.classList.toggle('first-move',state.moves===0)
    heightButton.textContent=state.down?'Lift':'Lower'
    jawButton.textContent=state.holding?'Release':'Grip'
    for(const button of buttons)button.disabled=state.won
    reset.textContent=state.won?'Play in reverse':'Reset cycle'
  }
  function finish(){
    cancelAnimationFrame(frame)
    frame=0
    display()
    if(state.won && !document.hidden)sound('correct')
  }
  function execute(key){
    if(frame || state.won)return
    const from=pose(state)
    state=command(state,key)
    if(state.warning){
      sound('miss')
      display()
      return
    }
    container.classList.remove('first-move')
    container.setAttribute('aria-busy','true')
    const still=document.documentElement.classList.contains('motion-off')
    const cue=key==='jaws'?'close':key==='travel'?'rotate':'servo'
    if(!state.won || !still)sound(cue)
    if(still){
      finish()
      return
    }
    const to=pose(state)
    const duration=key==='travel'?800:key==='jaws'?250:480
    const started=performance.now()
    function animate(now){
      const progress=Math.min(1,Math.max(0,(now-started)/duration))
      const smooth=progress*progress*(3-2*progress)
      const point={}
      for(const k of ['x','y','jaw'])point[k]=from[k]+smooth*(to[k]-from[k])
      draw(point)
      if(progress===1)finish()
      else frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
  }
  for(const button of buttons)button.onclick=()=>execute(button.dataset.key)
  reset.onclick=()=>{
    const reverse=state.won && !frame
    cancelAnimationFrame(frame)
    frame=0
    sound('cycle')
    state=newRound(reverse?1-state.start:state.start)
    display()
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && frame)finish()
  })
  document.addEventListener('motionchange',()=>{
    if(frame)finish()
  })
  display()
}
