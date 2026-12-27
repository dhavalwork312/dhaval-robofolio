import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,baseline,readings,lookup} from './src/data.js'
import api from './api/chat.js'
for(const [i,[stage,delay]] of cases.entries()){
 test('Only the selected stage changes in case '+(i+1),()=>{
   const values=readings(i)
   assert.equal(values.reduce((a,b)=>a+b),18+delay)
   assert.deepEqual(values.map((v,j)=>v-baseline[j]),baseline.map((v,j)=>j===stage?delay:0))
 })
}
test('Local answers stay grounded',()=>{
 assert.match(lookup('Where did he study?'),/Ganpat/)
 assert.match(lookup('Flodraulic'),/Danfoss/)
 assert.match(lookup('salary'),/don’t have/)
})
const post=question=>api.fetch(new Request('https://example.com/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question})}))
test('Chat protects the key, handles missing keys and rejects bad input',async t=>{
 delete process.env.GEMINI_API_KEY
 assert.equal((await post('hi')).status,503)
 process.env.GEMINI_API_KEY='mock-secret'
 t.mock.method(globalThis,'fetch',async()=>Response.json({candidates:[{content:{parts:[{text:'internal',thought:true},{text:'Public answer'}]}}]}))
 assert.equal((await post(' ')).status,400)
 assert.equal((await post('x'.repeat(381))).status,400)
 assert.deepEqual(await (await post('Skills?')).json(),{answer:'Public answer'})
 assert.deepEqual(await (await api.fetch(new Request('https://example.com/api/chat'))).json(),{available:true})
})

import {roleArt} from './src/roleArt.js'
import {cycleStrip} from './src/panels.js'
import {jobs,stages} from './src/data.js'
import {setSound,playCycle,sound} from './src/sound.js'

test('Every role has a different illustration with its own SVG references',()=>{
 const ids=new Set()
 const titles=new Set()
 jobs.forEach((job,i)=>{
   const art=roleArt(i)
   titles.add(art.match(/class="ra-title"[^>]*>([^<]+)/)[1])
   for(const [,id] of art.matchAll(/id="([^"]+)"/g)){
     assert.ok(!ids.has(id))
     ids.add(id)
   }
   for(const [,id] of art.matchAll(/url\(#([^)]+)\)/g))assert.ok(art.includes('id="'+id+'"'))
 })
 assert.equal(titles.size,jobs.length)
})

test('The animated lab strip uses the simulated times for each case',()=>{
 cases.forEach((_,i)=>{
   const values=readings(i)
   const track=cycleStrip(values)
   const widths=Array.from(track.matchAll(/flex:(\d+)/g),m=>Number(m[1]))
   assert.deepEqual(widths,values)
   for(const name of stages)assert.ok(track.includes(name))
 })
})

test('Without Web Audio the sound controls are safe to use',()=>{
 assert.equal(setSound(true),false)
 sound('servo')
 playCycle('husky')()
 assert.equal(setSound(false),false)
})

import {pose} from './src/sorter.js'
import {readFileSync} from 'node:fs'

test('The sorter picks up the envelope before the carriage moves',()=>{
 assert.equal(pose(1.6).letterY,149)
 for(let step=18;step<=43;step++){
   const pos=pose(step/10)
   assert.equal(pos.letterX,pos.x)
   assert.equal(pos.letterY,pos.y)
   assert.equal(pos.jaw,0)
 }
 assert.equal(pose(4.9).letterX,365)
 assert.ok(pose(4.9).letterY>180)
})
test('Servo gives the same contact email as the email button',()=>{
 const url=readFileSync('index.html','utf8').match(/mailto:([^"]+)/)[1]
 assert.equal(url,'dhavalwork312@gmail.com')
 assert.ok(lookup('Contact').includes(url))
 assert.match(lookup('robot game'),/interlock/)
})

test('The public contact links match Servo',()=>{
 const html=readFileSync('index.html','utf8')
 assert.ok(html.includes('mailto:dhavalwork312@gmail.com'))
 assert.ok(html.includes('https://www.linkedin.com/in/dhaval312/'))
 assert.ok(lookup('Contact').includes('dhavalwork312@gmail.com'))
 assert.ok(!lookup('What is his phone number?').includes('+1 ('))
})
