import test from 'node:test'
import assert from 'node:assert/strict'
import {newRound,command,elbowAt} from './src/game.js'

test('A six move cycle works in both directions',()=>{
  for(const side of [0,1]){
    const steps=['height','jaws','height','travel','height','jaws']
    const result=steps.reduce(command,newRound(side))
    assert.equal(result.moves,6)
    assert.equal(result.blocked,0)
    assert.equal(result.won,true)
    assert.equal(result.side,1-side)
    assert.equal(result.holding,false)
    assert.equal(command(result,'height'),result)
  }
})

test('Interlocks prevent collisions, empty grips and dropping a raised part',()=>{
  let state=newRound()
  state=command(state,'jaws')
  assert.equal(state.holding,false)
  state=command(state,'height')
  state=command(state,'travel')
  assert.equal(state.side,0)
  state=command(state,'jaws')
  state=command(state,'height')
  state=command(state,'jaws')
  assert.equal(state.holding,true)
  assert.equal(state.blocked,3)
  const empty=['travel','height','jaws'].reduce(command,newRound())
  assert.equal(empty.blocked,1)
  assert.equal(empty.holding,false)
})

test('Both arm segments stay rigid throughout each path',()=>{
  for(let i=0;i<=100;i++){
    const travel=[246+1.5*i,128]
    const pickup=[246,128+.77*i]
    const drop=[396,128+.77*i]
    for(const [x,y] of [travel,pickup,drop]){
      const elbow=elbowAt(x,y)
      assert.ok(Math.abs(Math.hypot(elbow.x-93,elbow.y-264)-174)<.001)
      assert.ok(Math.abs(Math.hypot(x-elbow.x,y-elbow.y)-174)<.001)
      assert.ok(elbow.y>30)
    }
  }
})
