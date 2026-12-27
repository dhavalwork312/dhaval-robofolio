import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'

export function robot(canvas, sound){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.18
 const scene=new T.Scene()
 const room=new RoomEnvironment()
 const pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromScene(room).texture
 room.dispose()
 pmrem.dispose()
 const camera=new T.OrthographicCamera(-3.3,3.3,2.9,-2.9,.1,80)
 camera.position.set(-4,5.7,13)
 camera.lookAt(0,2.12,0)
 function add(parent,obj,x=0,y=0,z=0){
   parent.add(obj)
   obj.position.set(x,y,z)
   return obj
 }
 const group=(p,...xyz)=>add(p,new T.Group(),...xyz)
 const paint=(color,metalness=.46,roughness=.29)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const orange=paint(0xff5705,.31),black=paint(0x121924),steel=paint(0x84909d,.85),dark=paint(0x333d4a,.74)
 const light=new T.MeshBasicMaterial({color:0x72efff})
 const mesh=(p,g,m,...xyz)=>add(p,new T.Mesh(g,m),...xyz)
 const box=(p,m,w,h,d,x,y,z,r=.04)=>mesh(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)
 function disk(p,m,r,h,y,top=r){
   return mesh(p,new T.CylinderGeometry(top,r,h,56),m,0,y,0)
 }
 function face(p,m,r,h,z){
   const part=disk(p,m,r,h,0)
   part.position.z=z
   part.rotation.x=Math.PI/2
   return part
 }
 function bolts(p,r,z,n){
   for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n
     const bolt=face(p,steel,.031,.033,z)
     bolt.position.x=r*Math.cos(a)
     bolt.position.y=r*Math.sin(a)
   }
 }
 function cable(p,path,r=.045,m=black){
   const curve=new T.CatmullRomCurve3(path.map(point=>new T.Vector3(...point)))
   mesh(p,new T.TubeGeometry(curve,48,r,10),m)
 }
 const base=group(scene,.77,0,0)
 const rig=group(base)
 for(const [y,r,h,m,top] of [[.08,1,.16,black],[.175,.92,.04,steel],[.26,.88,.14,dark],[.34,.86,.03,light],[.46,.87,.21,black,.74],[.54,.77,.07,steel],[.71,.77,.29,orange,.6]]){
   disk(base,m,r,h,y,top)
 }
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   disk(group(base,.94*Math.cos(a),0,.94*Math.sin(a)),steel,.044,.06,.18)
 }
 box(rig,orange,1.14,.62,1.13,0,.97,0,.14)
 function joint(p,r){
   const hub=group(p)
   hub.scale.setScalar(r)
   face(hub,orange,1,1.5,0)
   for(const side of [-1,1]){
     face(hub,black,.85,.12,.78*side)
     face(hub,steel,.73,.09,.87*side)
     face(hub,dark,.68,.1,.95*side)
     face(hub,black,.53,.09,1.03*side)
     face(hub,light,.42,.03,1.085*side)
     face(hub,dark,.38,.05,1.11*side)
     face(hub,steel,.215,.035,1.15*side)
     face(hub,black,.15,.04,1.18*side)
     bolts(hub,.603,1.012*side,10)
   }
 }
 function beam(parent,length,w,d){
   const middle=length/2
   box(parent,orange,w,length,d,0,middle,0,.15)
   box(parent,black,w*.67,length*.65,.055,0,middle,d/2,.025)
   box(parent,dark,w*.54,length*.59,.065,0,middle,d/2+.013,.026)
   for(let i=-3;i<=3;i++)box(parent,black,w*.39,.039,.034,0,middle+i*.09,d/2+.042,.01)
   for(const side of [-1,1]){
     const rod=group(parent,w*.53*side,0,0)
     disk(rod,steel,.065,length*.8,middle)
     disk(rod,black,.111,length*.39,length*.37)
     disk(rod,steel,.123,.064,length*.56)
   }
 }
 const shoulder=group(rig,0,1.12)
 joint(shoulder,.64)
 beam(shoulder,2.36,.87,.84)
 const elbow=group(shoulder,0,2.36)
 joint(elbow,.54)
 beam(elbow,3.02,.68,.72)
 for(const z of [-.19,.04,.2]){
   cable(shoulder,[[.4,.56,z],[.74,1,z],[.83,2.22,z],[.54,2.81,z],[-.12,2.83,z]],.073)
   cable(elbow,[[.32,.1,z],[.72,.57,z],[.53,1.74,z],[.45,2.55,z],[.2,3,z]],.065)
 }
 box(elbow,orange,.82,.19,.85,0,2.23,0)
 const wrist=group(elbow,0,3.02)
 joint(wrist,.392)
 disk(wrist,orange,.33,.49,-.33)
 disk(wrist,black,.36,.21,-.63)
 disk(wrist,steel,.31,.1,-.78)
 disk(wrist,light,.28,.04,-.85)
 box(wrist,dark,.85,.24,.51,0,-.99,0)
 const fingers=[]
 for(const s of [-1,1]){
   const finger=group(wrist)
   fingers.push(finger)
   box(finger,orange,.15,.41,.29,0,-1.24,0)
   face(group(finger,0,-1.18),black,.058,.05,.15)
   box(finger,steel,.11,.35,.22,-s*.067,-1.53,0).rotation.z=-s*.39
   box(finger,black,.14,.23,.25,-s*.13,-1.76,0)
 }
 // The bench rings mark the turntable's axis.
 for(const r of [1.2,1.28,1.94,2.26]){
   const ring=mesh(base,new T.RingGeometry(r,r+.011,128),new T.MeshBasicMaterial({color:0x74c6f7,transparent:true,opacity:r===1.28?.8:.3}))
   ring.rotation.x=-Math.PI/2
 }
 for(let i=0;i<72;i++){
   const tick=group(base)
   tick.rotation.y=i*Math.PI/36
   box(tick,i%6?dark:light,.018,.01,i%6?.08:.19,0,0,1.52,0)
 }
 add(scene,new T.DirectionalLight(0xffe4cc,2.7),-3,6,5)
 add(scene,new T.DirectionalLight(0x7fcaff,4),4,4,-4)
 let time=0, last=0, drag, turn=0, open=false, shown=true
 const paused=()=>document.documentElement.classList.contains('motion-off')
 let run=!paused()
 let jaw=.27
 const trace=document.querySelector('#trace')
 const sample=document.querySelector('#sample')
 const angle=document.querySelector('#angle')
 const gripButton=document.querySelector('#grip')
 // Plot the previous eight simulated seconds of the shoulder joint.
 function plot(){
   let line=''
   for(let x=0;x<=76;x+=2){
     const past=time-(76-x)/9.5
     const height=12+Math.sin(past*.71)*8
     line+=(x?'L':'M')+x+' '+height.toFixed(1)
   }
   trace.setAttribute('d',line)
   sample.setAttribute('cy',12+Math.sin(time*.71)*8)
   angle.textContent=Math.round(-shoulder.rotation.z*180/Math.PI)+'°'
 }
 function draw(){
   const a=Math.sin(time*.71)
   shoulder.rotation.z=-.51+a*.115
   elbow.rotation.z=1.31+Math.sin(time*.71+1)*.16-shoulder.rotation.z
   wrist.rotation.z=-shoulder.rotation.z-elbow.rotation.z+.12*Math.cos(time)
   rig.rotation.y=turn+.16*Math.sin(time*.67)
   base.position.x=.77*Math.cos(rig.rotation.y)
   fingers[0].position.x=-jaw
   fingers[1].position.x=-fingers[0].position.x
   renderer.render(scene,camera)
   plot()
 }
 // Stop requesting frames when the arm has nothing to draw.
 let frame
 function wake(){
   if(!frame && shown && !document.hidden)frame=requestAnimationFrame(loop)
 }
 function loop(t){
   frame=null
   if(!shown || document.hidden)return
   const target=open ? .42 : .27
   const moving=run && !drag
   if(!moving && jaw===target)return
   if(t-last>=32){
     const dt=Math.min(.065,(t-last)/1000)
     if(moving)time+=dt
     if(paused() || Math.abs(target-jaw)<=dt*.55)jaw=target
     else jaw+=Math.sign(target-jaw)*dt*.55
     last=t
     draw()
   }
   wake()
 }
 document.addEventListener('visibilitychange',wake)
 new IntersectionObserver(([e])=>{
   shown=e.isIntersecting
   wake()
 }).observe(canvas)
 new ResizeObserver(()=>{
   renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
   draw()
 }).observe(canvas)
 canvas.onpointerdown=e=>{
   drag={x:e.clientX,start:turn}
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(!drag)return
   if(Math.abs(e.clientX-drag.x)>5) {
     drag.moved=true
     sound('rotate')
   }
   turn=drag.start+(e.clientX-drag.x)*.009
   draw()
 }
 canvas.onpointerup=e=>{
   if(drag && !drag.moved)grip()
   drag=null
   wake()
 }
 canvas.onpointercancel=()=>{drag=null;wake()}
 canvas.onkeydown=e=>{
   if(e.key==='Enter' || e.key===' '){
     e.preventDefault()
     grip()
   }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault()
     turn+=e.key==='ArrowLeft'?-.17:.17
     sound('rotate')
     draw()
   }
 }
 function grip(){
   open=!open
   sound('servo')
   gripButton.setAttribute('aria-pressed',open)
   wake()
 }
 gripButton.onclick=grip
 const play=document.querySelector('#play')
 function label(){
   play.dataset.paused=String(!run)
   play.setAttribute('aria-label',run?'Pause arm':'Start arm')
 }
 play.onclick=()=>{run=!run;label();wake()}
 document.addEventListener('motionchange',e=>{
   run=!e.detail
   label()
   wake()
 })
 label()
 draw()
 wake()
}
