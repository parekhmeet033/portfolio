// Optional forest ambience. Create the audio graph only after a user gesture.
;(() => {
  const button = document.querySelector('#ambience')
  if (!button) return

  const Audio = window.AudioContext || window.webkitAudioContext
  const profiles = {
    day:   { cutoff: 960, pitch: 1950, gap: 5, notes: [1, 1.17, .93] },
    dusk:  { cutoff: 740, pitch: 1350, gap: 8, notes: [1, .87] },
    night: { cutoff: 480, pitch: 390, gap: 14, notes: [1, .93] }
  }
  const profile = () => profiles[document.documentElement.dataset.theme] || profiles.day
  let audio, volume, leaves, timer
  let enabled = false

  function label(text) {
    button.title = text
    button.setAttribute('aria-label', text)
    button.setAttribute('aria-pressed', String(enabled))
  }

  function unavailable() {
    enabled = false
    clearTimeout(timer)
    audio?.close().catch(() => {})
    button.disabled = true
    label('Forest sounds unavailable in this browser')
  }

  function createForest() {
    audio = new Audio()
    volume = audio.createGain()
    volume.gain.value = 0
    volume.connect(audio.destination)

    // Filter stereo noise into a breeze, moving the cutoff with a slow gust.
    const wind = audio.createBufferSource()
    wind.buffer = audio.createBuffer(2, audio.sampleRate * 4, audio.sampleRate)
    for (let channel = 0; channel < 2; channel++) {
      const samples = wind.buffer.getChannelData(channel)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    }
    wind.loop = true
    const rumble = audio.createBiquadFilter()
    rumble.type = 'highpass'
    rumble.frequency.value = 105
    leaves = audio.createBiquadFilter()
    leaves.frequency.value = profile().cutoff
    const gust = audio.createOscillator()
    const depth = audio.createGain()
    gust.frequency.value = .081
    depth.gain.value = 155
    gust.connect(depth).connect(leaves.frequency)
    wind.connect(rumble).connect(leaves).connect(volume)
    gust.start()
    wind.start()
  }

  function birdsong() {
    if (!enabled || document.hidden) return
    const scene = profile()
    const owl = scene === profiles.night
    const pitch = scene.pitch * (.87 + Math.random() * .25)
    const length = owl ? .58 : .15 + Math.random() * .09
    scene.notes.forEach((ratio, index) => {
      const start = audio.currentTime + index * length * 1.35
      const voice = audio.createOscillator()
      const envelope = audio.createGain()
      const frequency = pitch * ratio
      voice.frequency.setValueAtTime(frequency * .93, start)
      voice.frequency.exponentialRampToValueAtTime(frequency * (owl ? 1.02 : 1.16), start + length * .35)
      voice.frequency.exponentialRampToValueAtTime(frequency * .89, start + length)
      envelope.gain.setValueAtTime(0, start)
      envelope.gain.linearRampToValueAtTime(owl ? .058 : .03, start + length * .22)
      envelope.gain.exponentialRampToValueAtTime(.0001, start + length)
      voice.connect(envelope).connect(volume)
      voice.start(start)
      voice.stop(start + length)
    })
    timer = setTimeout(birdsong, scene.gap * (850 + Math.random() * 750))
  }

  function sync() {
    if (!audio || button.disabled) return
    clearTimeout(timer)
    const playing = enabled && !document.hidden
    volume.gain.setTargetAtTime(playing ? .15 : 0, audio.currentTime, playing ? .34 : .075)
    if (playing) {
      audio.resume().catch(unavailable)
      timer = setTimeout(birdsong, 1500)
    } else {
      timer = setTimeout(() => audio.suspend().catch(unavailable), 500)
    }
  }

  if (!Audio) return unavailable()
  label('Play forest sounds')
  button.addEventListener('click', () => {
    try {
      if (!audio) createForest()
      enabled = !enabled
      label(enabled ? 'Mute forest sounds' : 'Play forest sounds')
      sync()
    } catch { unavailable() }
  })
  document.addEventListener('visibilitychange', sync)
  new MutationObserver(() => {
    if (leaves && !button.disabled) leaves.frequency.setTargetAtTime(profile().cutoff, audio.currentTime, .5)
  }).observe(document.documentElement, { attributeFilter: ['data-theme'] })
})()
