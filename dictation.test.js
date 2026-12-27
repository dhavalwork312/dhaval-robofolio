import test from 'node:test'
import assert from 'node:assert/strict'
import { createDictation } from './src/dictation.js'

// Simulate the browser events without ever requesting access to a microphone.
function setup() {
  const sessions = []
  const changes = []
  class Recognition {
    starts = 0
    stops = 0
    aborts = 0
    constructor() { sessions.push(this) }
    start() { this.starts++ }
    stop() { this.stops++ }
    abort() { this.aborts++ }
  }
  const input = createDictation(Recognition, change => changes.push(change))
  return { input, sessions, changes, latest: () => changes.at(-1) }
}

// Web Speech returns the full list, including earlier final results.
function result(words, isFinal = false) {
  const alternatives = [{ transcript: words, confidence: 0.95 }]
  alternatives.isFinal = isFinal
  return alternatives
}

test('Interim speech replaces earlier guesses and keeps the typed draft', () => {
  const { input, sessions, latest } = setup()
  input.start('Tell me')
  assert.equal(latest().state, 'starting')
  const mic = sessions[0]
  mic.onstart()
  assert.equal(latest().state, 'listening')
  mic.onresult({ resultIndex: 0, results: [result('a')] })
  assert.equal(latest().text, 'Tell me a')
  mic.onresult({ resultIndex: 0, results: [result('about Dhaval')] })
  assert.equal(latest().text, 'Tell me about Dhaval')
  const first = result('about', true)
  mic.onresult({ resultIndex: 0, results: [first, result('his work')] })
  mic.onresult({ resultIndex: 1, results: [first, result('his projects', true)] })
  assert.equal(latest().text, 'Tell me about his projects')
  mic.onend()
})

test('Stop waits for the last transcript and returns to idle on end', () => {
  const { input, sessions, latest } = setup()
  input.start('')
  const mic = sessions[0]
  mic.onstart()
  mic.onresult({ resultIndex: 0, results: [result('web')] })
  input.stop()
  assert.equal(mic.stops, 1)
  assert.equal(mic.aborts, 0)
  assert.equal(latest().state, 'stopping')
  mic.onresult({ resultIndex: 0, results: [result('web apps', true)] })
  mic.onend()
  assert.equal(latest().state, 'idle')
  assert.equal(latest().text, 'web apps')
})

test('Recognition errors preserve the initial draft even when end follows error', () => {
  for (const error of ['not-allowed', 'no-speech', 'network']) {
    const { input, sessions, latest } = setup()
    input.start('Existing question')
    const mic = sessions[0]
    mic.onstart()
    mic.onresult({ resultIndex: 0, results: [result('partial words')] })
    mic.onerror({ error })
    mic.onend?.()
    assert.equal(latest().state, 'idle')
    assert.equal(latest().text, 'Existing question')
    assert.ok(latest().message?.trim())
  }
})

test('Cancel prevents queued events from overwriting a new session', () => {
  const { input, sessions, changes } = setup()
  input.start('Old draft')
  const old = sessions[0]
  old.onstart()
  // Save the callbacks before cancel. A browser can already have queued them.
  const { onresult, onerror, onend } = old
  input.cancel()
  assert.equal(old.aborts, 1)
  input.start('New draft')
  sessions.at(-1).onstart()
  const count = changes.length
  onresult.call(old, { resultIndex: 0, results: [result('late result', true)] })
  onerror.call(old, { error: 'aborted' })
  onend.call(old)
  assert.equal(changes.length, count)
  input.cancel()
})

test('Unsupported browsers keep the question and show a message', () => {
  const changes = []
  const input = createDictation(undefined, change => changes.push(change))
  input.start('My question')
  const latest = changes.at(-1)
  assert.equal(latest.state, 'idle')
  assert.equal(latest.text, 'My question')
  assert.ok(latest.message?.trim())
})

test('The draft, separator and transcript share the 380 UTF-16 unit limit', () => {
  const { input, sessions, latest } = setup()
  const draft = '🤖'.repeat(187)
  input.start(draft)
  const mic = sessions[0]
  mic.onstart()
  mic.onresult({ resultIndex: 0, results: [result('hello world', true)] })
  mic.onend()
  assert.equal(latest().text, draft + ' hello')
  assert.equal(latest().text.length, 380)
})

test('Repeated starts during startup and listening open only one session', () => {
  const { input, sessions, latest } = setup()
  input.start('First')
  input.start('Duplicate')
  sessions[0].onstart()
  input.start('Another duplicate')
  assert.equal(sessions.length, 1)
  assert.equal(sessions[0].starts, 1)
  sessions[0].onresult({ resultIndex: 0, results: [result('question', true)] })
  assert.equal(latest().text, 'First question')
  sessions[0].onend()
})
