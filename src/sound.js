// Each row is one layer. Times are in seconds and pitch is in Hz.
// Source, start pitch, end pitch, length, peak level, delay, attack.
// Air is filtered noise. It gives clicks and motors a little texture.
const click = ['air',3900,1200,.052,.21]
const latch = ['triangle',370,120,.09,.095]
const cues = {
  tap: [click,latch],
  hardware: [
    ['air',4400,2100,.043,.28],['sine',2540,2420,.174,.088],
    ['triangle',1420,1330,.118,.089,.048],['air',3600,1300,.043,.14,.048],
    ['sine',2510,2440,.096,.054,.11],['air',3200,1680,.038,.101,.11]
  ],
  start: [click,['sine',320,1040,.26,.085,.04,.08]],
  open: [latch,['air',520,3200,.19,.12,.01,.06]],
  close: [['air',1900,580,.13,.16],['triangle',290,105,.09,.1,.075]],
  servo: [
    ['sawtooth',118,440,.34,.03,0,.095],
    ['air',800,2400,.32,.12,0,.07],
    ['triangle',360,112,.085,.12,.29]
  ],
  rotate: [['triangle',110,255,.23,.055,0,.065],['air',420,1480,.32,.08,0,.12]],
  correct: [click,['sine',565,1210,.34,.085,.03,.09]],
  miss: [['triangle',235,105,.22,.11],['air',750,400,.21,.12]],
  reply: [['sine',870,1190,.14,.063],['air',2400,1200,.09,.055]],
  connect: [['air',980,4200,.29,.085,0,.09],['sine',290,810,.23,.085,.045,.055]],
  scan: [['air',480,2700,.31,.14,0,.12],['sine',350,885,.22,.037,.04,.09]],
  resume: [['air',4100,590,.29,.13,0,.055],['triangle',800,250,.084,.084,.15]],
  education: [click,['sine',1050,1000,.36,.05],['sine',2160,2140,.24,.014]],
  // A relay pair, a sensor pulse and a burst of data.
  plc: [click,latch,['air',4800,1400,.053,.18,.104],['triangle',490,205,.085,.08,.104]],
  reliability: [['sine',182,82,.19,.13],['sine',158,95,.14,.105,.16],['air',950,410,.2,.09,.15]],
  data: [['sine',955,1480,.06,.05],['sine',955,1480,.06,.05,.065],['air',620,2600,.28,.1,.07,.055]],
  cycle: [['triangle',105,250,.22,.06],['air',500,2400,.3,.12,.05,.12],['triangle',320,120,.1,.1,.24]]
}

let audio
let noise
let stopScene = () => {}
let nextClick = 0

export function setSound(enabled) {
  if (!enabled) {
    stopScene()
    if (audio) audio.close().catch(() => {})
    audio = null
    noise = null
    nextClick = 0
    return false
  }

  const Context = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!Context) return false
  try {
    if (!audio || audio.state === 'closed') {
      audio = new Context()
      noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
      const samples = noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) {
        samples[i] = Math.random() * 2 - 1
      }
    }
    // Call resume during the button gesture, before scheduling any work.
    if (audio.state !== 'running') audio.resume().catch(() => {})
    return true
  } catch {
    return setSound(false)
  }
}

function playLayer(layer, level, sources) {
  const [kind, from, to, duration, peak, delay = 0, attack = .004] = layer
  const start = audio.currentTime + delay
  const end = start + duration
  const gain = audio.createGain()
  let source
  let pitch
  if (kind === 'air') {
    source = audio.createBufferSource()
    source.buffer = noise
    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 1.3
    pitch = filter.frequency
    source.connect(filter).connect(gain)
  } else {
    source = audio.createOscillator()
    source.type = kind
    pitch = source.frequency
    source.connect(gain)
  }

  pitch.setValueAtTime(from, start)
  pitch.exponentialRampToValueAtTime(to, end)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(peak * level, start + attack)
  gain.gain.exponentialRampToValueAtTime(.00001, end)
  gain.connect(audio.destination)
  sources.add(source)
  source.onended = () => {
    sources.delete(source)
    source.disconnect()
    gain.disconnect()
  }
  source.start(start)
  source.stop(end)
}

export function sound(key) {
  if (!audio || document.hidden || !Object.hasOwn(cues, key)) return
  // Avoid stacking motor sounds during a long drag.
  if (audio.currentTime < nextClick) return
  nextClick = audio.currentTime + (key === 'rotate' ? .18 : .036)
  const sources = new Set()
  for (const layer of cues[key]) playLayer(layer, 1, sources)
}

// Role sounds are short mechanical simulations. Everything is generated
// locally, once per machine, and the picture follows the audio clock.
export const cycleSeconds = {husky:4, flodraulic:3, castor:6, tools:2}

export function audioTime() {
  return audio?.currentTime || 0
}

const samplesPerSecond = 24000
const turns = 2 * Math.PI
const recordings = new Map()
const wave = phase => Math.sin(turns * phase)
const random = () => Math.random() * 2 - 1

// Add a sound to the timeline and smooth its edges to prevent pops.
function mix(track, start, length, attack, release, signal) {
  const offset = Math.round(start * samplesPerSecond)
  const count = Math.round(length * samplesPerSecond)
  for (let i = 0; i < count; i++) {
    const t = i / samplesPerSecond
    const volume = Math.min(1, t / attack, (length - t) / release)
    track[offset + i] += volume * signal(t)
  }
}

// A sharp mechanical contact followed by the housing ringing briefly.
function knock(track, start, pitch, strength) {
  let rattle = 0
  mix(track, start, .18, .001, .03, t => {
    const phase = pitch * t
    const ring = .42*wave(phase) + .33*wave(2.64*phase) + .23*wave(4.17*phase)
    const casing = .16*wave(730*t) + .14*wave(2364*t) + .085*wave(4286*t)
    rattle += .42*(random() - rattle)
    const strike = .81*random() + 1.07*rattle
    return strength * (ring*Math.exp(-67*t) + casing*Math.exp(-31*t) + strike*Math.exp(-80*t))
  })
}

function drill(track) {
  // Trigger switch and motor brushes engaging.
  knock(track, .424, 620, .19)
  knock(track, .488, 375, .12)
  let shaft = 0
  let grit = 0
  let load = 0
  mix(track, .5, 1.47, .035, .16, t => {
    // Motor reaches about 17,000 rpm. The chuck turns much slower.
    const ramp = 1 - .93*Math.exp(-13*t)
    const brake = Math.max(0, (t - 1.2) / .27)
    load += .002*(random() - load)
    const speed = ramp * (1 - .94*brake)
    const rpm = 17100 + 165*wave(3.7*t) + 68*wave(9*t) + 4600*load
    shaft += rpm * speed / (60 * samplesPerSecond)
    const chuck = shaft / 11
    const wobble = .85 + .15*wave(chuck)
    // Gear teeth, motor whine and a short burst of friction on each turn.
    const motor = .065*wave(shaft) + .075*wave(shaft*2) + .056*wave(shaft*3)
    const teeth = .073*wave(shaft*6 + .085*wave(chuck)) + .048*wave(shaft*9)
    const brushes = .8 + .2*wave(shaft*4)
    grit += .62*(random() - grit)
    return wobble * (motor + teeth + .36*grit*brushes) * (.62 + .38*speed)
  })
  knock(track, 1.81, 310, .16)
}

function moulding(track) {
  // Hydraulic pump under load, clamp travel and the platen closing.
  let pump = 0
  mix(track, 0, 4, .04, .16, t => {
    pump += .14*(random() - pump)
    return .033*wave(112*t) + .024*wave(224*t) + .115*pump
  })
  mix(track, .48, .76, .17, .06, t =>
    .089*wave(189*t + 134*t*t) + .15*random() + .045*wave(97*t))
  knock(track, 1.24, 108, .32)
  knock(track, 1.29, 307, .2)
  let pressure = 0
  mix(track, 1.24, .96, .16, .14, t => {
    pressure += .24*(random() - pressure)
    return .44*pressure + .064*wave(342*t + 5*wave(t*.7))
  })
  // Pressure drops as the clamp releases. The part lands and bounces.
  knock(track, 2.47, 142, .23)
  mix(track, 2.48, .72, .06, .21, t =>
    .17*random()*(1-t) + .094*wave(374*t - 145*t*t))
  knock(track, 3.19, 117, .22)
  knock(track, 3.31, 610, .2)
  knock(track, 3.46, 724, .105)
  knock(track, 3.54, 720, .061)
}

function controller(track) {
  // Two solenoid strokes. Small electronic chirps represent CAN activity.
  for (const start of [0,1.56]) {
    const travel = start === 0 ? .66 : .9
    knock(track, start, 462, .22)
    let oil = 0
    mix(track, start, travel, .07, .12, t => {
      oil += .29*(random() - oil)
      return .33*oil + .08*wave(148*t) + .061*wave(295*t)
    })
    knock(track, start + travel, 213, .19)
  }
  for (const packet of [0,1.5]) {
    for (const delay of [.14,.23,.83,.92]) {
      const sweep = delay < .5 ? 3400 : -3400
      mix(track, packet+delay, .062, .004, .05, t => .052*wave(1140*t + sweep*t*t) + .083*random())
    }
  }
}

function extruder(track) {
  // A slow gear drives the screw. Each tooth adds a small contact sound.
  let bearing = 0
  mix(track, 0, 6, .05, .06, t => {
    bearing += .12*(random() - bearing)
    const rotation = t / .9
    const auger = .75 + .25*wave(rotation)
    const motor = .085*wave(94*t) + .06*wave(188*t) + .044*wave(376*t)
    const gears = .033*wave(671*t + .18*wave(9*t)) + .018*wave(1342*t)
    return auger * (motor + gears + .24*bearing)
  })
  for (let tooth = 0; tooth < 18; tooth++) {
    knock(track, tooth/3, 320 + 17*(tooth%3), tooth%3 === 0 ? .107 : .068)
  }
  for (const start of [.32,2.52,4.72]) {
    mix(track, start, 1.21, .42, .79, () => .074*random())
  }
}

function renderCycle(id) {
  const buffer = audio.createBuffer(1, cycleSeconds[id]*samplesPerSecond, samplesPerSecond)
  const track = buffer.getChannelData(0)
  const build = {husky:moulding, flodraulic:controller, castor:extruder, tools:drill}
  build[id](track)

  // Quiet early reflections give the mechanism a little room around it.
  for (let i = track.length-1; i >= 977; i--) {
    const room = .18*track[i-397] + .11*track[i-977]
    const fadeOut = Math.min(1, (track.length-i)/240)
    track[i] = Math.tanh(track[i] + room) * fadeOut
  }
  return buffer
}

export function playCycle(id) {
  stopScene()
  if (!audio || document.hidden || !Object.hasOwn(cycleSeconds,id)) return () => {}
  if (!recordings.has(id)) recordings.set(id, renderCycle(id))

  const source = audio.createBufferSource()
  source.buffer = recordings.get(id)
  source.loop = true
  source.connect(audio.destination)
  source.start()
  let active = true
  source.onended = () => {
    source.disconnect()
    active = false
  }
  stopScene = () => {
    if (!active) return
    active = false
    source.stop()
    source.disconnect()
  }
  return stopScene
}


