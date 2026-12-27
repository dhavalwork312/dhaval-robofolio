import './fasteners.css'

function screw(accent){
  let threads=''
  for(let x=16;x<36;x+=3){
    threads+='<path d="M'+x+' 7l3 9" stroke="#364859" stroke-width="1.4"/>'
  }
  return `<svg viewBox="0 0 40 22" class="loose-screw">
    <path fill="#8397aa" d="M8 6h28l3 3v4l-3 3H8Z"/>
    <path fill="#e7f7ff" d="M9 7h27l2 3H9Z"/>
    <path fill="#526477" d="M9 13h30l-3 3H9Z"/>
    ${threads}
    <path fill="#b6c6d0" d="M10 3h4v16h-4Z"/>
    <path fill="${accent}" d="M1 5l3-4h6v20H4l-3-4Z"/>
    <path fill="#fff" opacity=".55" d="M1 5l3-4h6v4Z"/>
    <path fill="#071321" opacity=".45" d="M1 17h9v4H4Z"/>
  </svg>`
}

const nut=`<svg viewBox="0 0 28 26" class="loose-nut">
  <path fill="#657d93" fill-rule="evenodd" d="M1 14L7 3h14l6 11-6 11H7ZM9 14a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/>
  <path fill="#cfdfeb" fill-rule="evenodd" d="M1 12L7 1h14l6 11-6 11H7ZM8 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0"/>
  <path fill="#f6fdff" d="M1 12L7 1h14l-2 3H9Z"/>
  <path fill="#8ea6bc" d="M21 1l6 11-6 11-2-3 5-8Z"/>
  <circle cx="14" cy="12" r="6" stroke="#49637a" fill="none" stroke-width="2"/>
</svg>`

const hardware=[screw('#ff822e'),nut,screw('#b6cbd9')]
const controls='a,button,summary,canvas,input,textarea,select,label,[contenteditable],[role="button"],#mic'

// One layer clips everything to the screen, even for taps at the edges.
export function installClicks(sound){
  const layer=document.createElement('div')
  layer.className='fasteners'
  layer.setAttribute('aria-hidden','true')
  document.body.append(layer)
  const bursts=[]
  let frame=0

  function clear(){
    cancelAnimationFrame(frame)
    frame=0
    bursts.length=0
    layer.replaceChildren()
  }

  function draw(now){
    frame=0
    if(document.hidden || document.documentElement.matches('.motion-off,.page-hidden')){
      clear()
      return
    }
    for(const burst of bursts){
      const age=(now-burst.start)/1000
      const dt=Math.min(.033,Math.max(0,age-burst.previous))
      burst.previous=age
      for(const part of burst.parts){
        part.vy+=1120*dt
        part.x+=part.vx*dt
        part.y+=part.vy*dt
        part.angle+=part.spin*dt
        // The floor absorbs some speed and spin at each impact.
        if(part.y>=burst.floor){
          part.y=burst.floor
          part.vy*=-.32
          part.vx*=.64
          part.spin*=-.53
        }
        part.icon.style.transform='translate('+part.x+'px,'+part.y+'px) rotate('+part.angle+'deg)'
      }
    }
    for(let i=bursts.length-1;i>=0;i--){
      if(bursts[i].previous>bursts[i].life){
        bursts[i].node.remove()
        bursts.splice(i,1)
      }
    }
    if(bursts.length)frame=requestAnimationFrame(draw)
  }

  function click(event){
    if(!event.detail || event.button!==0 || document.hidden || !window.getSelection()?.isCollapsed)return
    if(document.documentElement.matches('.page-hidden'))return
    if(event.target.closest('input,textarea,select,[contenteditable]'))return
    const drop=!event.target.closest(controls)
    if(drop)sound('hardware')
    if(document.documentElement.classList.contains('motion-off'))return
    const node=document.createElement('div')
    node.className=drop?'impact with-hardware':'impact'
    node.style.left=event.clientX+'px'
    node.style.top=event.clientY+'px'
    for(let i=0;i<6;i++){
      const spark=document.createElement('span')
      spark.style.setProperty('--direction',(i*60+Math.random()*30)+'deg')
      node.append(spark)
    }
    const parts=[]
    if(drop){
      node.insertAdjacentHTML('beforeend',hardware.join(''))
      const direction=event.clientX<innerWidth/2 ? 1 : -1
      node.querySelectorAll('svg').forEach((icon,i)=>{
        parts.push({
          icon,x:0,y:0,angle:Math.random()*180,
          vx:direction*((i-1)*65+10+Math.random()*12),
          vy:-120-Math.random()*75,spin:(i===1 ? -1 : 1)*(245+Math.random()*230)
        })
      })
    }
    if(bursts.length>=6)bursts.shift().node.remove()
    layer.append(node)
    const floor=Math.max(0,Math.min(52,innerHeight-event.clientY-8))
    bursts.push({node,parts,floor,start:performance.now(),previous:0,life:drop ? .78 : .35})
    if(!frame)frame=requestAnimationFrame(draw)
  }

  // Check the target before a control can replace its icon or close a panel.
  document.addEventListener('click',click,true)
  document.addEventListener('motionchange',clear)
  document.addEventListener('visibilitychange',clear)
  window.addEventListener('pagehide',clear)
  return ()=>{
    clear()
    layer.remove()
    document.removeEventListener('click',click,true)
    document.removeEventListener('motionchange',clear)
    document.removeEventListener('visibilitychange',clear)
    window.removeEventListener('pagehide',clear)
  }
}
