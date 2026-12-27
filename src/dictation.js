// One microphone session fills a draft. Sending it is always a separate action.
const errors = {
  'not-allowed': 'Microphone blocked. Allow access in your browser or type instead.',
  'service-not-allowed': 'Speech recognition is blocked here. Try keyboard dictation.',
  'audio-capture': 'No microphone available. Check your device or type instead.',
  'no-speech': 'No speech detected. Tap the mic to try again.',
  'language-not-supported': 'English dictation is unavailable here. Try keyboard dictation.',
  network: 'Speech service unavailable. Try Chrome, keyboard dictation or typing.',
  aborted: 'Voice input stopped.'
}

export function createDictation(Recognition, onChange) {
  let session
  let timeout
  let original = ''
  let draft = ''
  let state = 'idle'
  let limited = false

  function update(next, message) {
    state = next
    onChange({state, text:draft, message})
  }

  function finish(message, abort=false) {
    clearTimeout(timeout)
    const previous = session
    session = null
    if (abort && previous) {
      try { previous.abort() } catch { /* Already stopped. */ }
    }
    update('idle', message)
  }

  function stop() {
    if (!session || state==='stopping') return
    if (state==='starting') {
      finish('Voice input canceled.', true)
      return
    }
    clearTimeout(timeout)
    update('stopping','Finishing dictation…')
    timeout = setTimeout(()=>finish('Check the draft before sending.',true),3800)
    try { session.stop() } catch { finish('Voice input stopped.',true) }
  }

  function start(text) {
    if (session) return
    draft = original = text
    limited = false
    if (!Recognition) {
      finish('This browser can’t dictate. Use the mic on your keyboard or type instead.')
      return
    }
    if (text.trimEnd().length>=379) {
      finish('Make space in the 380 character draft first.')
      return
    }
    try {
      const mic = new Recognition()
      session = mic
      mic.lang = 'en-CA'
      mic.interimResults = true
      mic.continuous = false
      mic.onstart = () => {
        if (session!==mic || state!=='starting') return
        clearTimeout(timeout)
        timeout = setTimeout(stop,30000)
        update('listening','Listening… Tap stop when you’re done.')
      }
      mic.onresult = event => {
        if (session!==mic) return
        // Interim results are revised as you speak. Rebuild from the original each time.
        const chunks = []
        for (let i=0; i<event.results.length; i++) {
          const part = event.results[i][0].transcript.trim()
          if (part) chunks.push(part)
        }
        const full = [original.trimEnd(),...chunks].filter(Boolean).join(' ')
        draft = full.slice(0,380).replace(/[\uD800-\uDBFF]$/, '')
        limited = full.length>380
        update(state, state==='stopping'?'Finishing dictation…':'Listening… Tap stop when you’re done.')
        if (limited) stop()
      }
      mic.onerror = event => {
        if (session!==mic) return
        draft = original
        finish(errors[event.error] || 'Voice input failed. Try again or type your question.',true)
      }
      mic.onend = () => {
        if (session!==mic) return
        if (limited) finish('380 character limit reached. Review the draft.')
        else if (draft.trim()===original.trim()) finish(errors['no-speech'])
        else finish('Check the text, then press Send.')
      }
      update('starting','Waiting for microphone access… Tap again to cancel.')
      timeout = setTimeout(()=>finish('Microphone timed out. Try again or type instead.',true),20000)
      mic.start()
    } catch {
      finish('Couldn’t start dictation. Check microphone access or type instead.',true)
    }
  }

  function cancel() {
    if (!session) return
    draft = original
    finish('Dictation canceled.',true)
  }
  return {start,stop,cancel}
}
