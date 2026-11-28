export function createAudio() {
  let context = null;
  let muted = false;
  let nextBeat = 0;
  let beat = 0;
  const voices = new Set();

  function unlock() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function track(source) {
    voices.add(source);
    source.onended = () => voices.delete(source);
    return source;
  }

  function tone(frequency, duration, options = {}) {
    if (!context || muted) return;
    const start = options.when ?? context.currentTime;
    const oscillator = track(context.createOscillator());
    const gain = context.createGain();
    oscillator.type = options.type ?? 'triangle';
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), start);
    if (options.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, options.endFrequency), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(options.volume ?? 0.12, start + Math.min(0.012, duration / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function noise(duration, volume = 0.1, cutoff = 900, when) {
    if (!context || muted) return;
    const start = when ?? context.currentTime;
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
    const source = track(context.createBufferSource());
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(start);
  }

  function gobble() {
    if (!context || muted) return;
    const now = context.currentTime;
    for (let index = 0; index < 5; index += 1) {
      tone(185 + index * 28, 0.075, { when: now + index * 0.055, endFrequency: 330 - index * 12, type: 'sawtooth', volume: 0.045 });
    }
  }

  function reset() {
    for (const voice of voices) {
      try { voice.stop(); } catch {}
    }
    voices.clear();
    nextBeat = 0;
    beat = 0;
  }

  function update(playing, chaserStage, stage) {
    if (!context || muted || !playing) {
      nextBeat = 0;
      return;
    }
    const now = context.currentTime;
    if (!nextBeat || nextBeat < now - 0.2) nextBeat = now + 0.03;
    const interval = Math.max(0.16, 0.28 - chaserStage * 0.035 - (stage === 3 ? 0.015 : 0));
    const melody = [293.66, 369.99, 440, 369.99, 329.63, 440, 493.88, 369.99];
    while (nextBeat < now + 0.12) {
      const note = melody[beat % melody.length] * (stage === 3 ? 1.059 : 1);
      tone(note, 0.13, { when: nextBeat, type: 'triangle', volume: beat % 2 ? 0.035 : 0.055, endFrequency: note * 0.985 });
      tone(note / 2, 0.09, { when: nextBeat, type: 'square', volume: 0.015 });
      if (beat % 2 === 0) tone(92, 0.09, { when: nextBeat, endFrequency: 48, type: 'sine', volume: 0.08 + chaserStage * 0.015 });
      if (chaserStage > 0 && beat % 2 === 1) noise(0.035, 0.018, 2400, nextBeat);
      nextBeat += interval;
      beat += 1;
    }
  }

  function handle(events) {
    if (!context || muted) return;
    const now = context.currentTime;
    if (events.jumped) tone(250, 0.12, { endFrequency: 460, volume: 0.08 });
    if (events.landed) noise(0.07, 0.045, 350);
    if (events.flapped) gobble();
    if (events.fastFell) tone(380, 0.1, { endFrequency: 110, volume: 0.04 });
    if (events.graze) {
      tone(880, 0.12, { volume: 0.08 });
      tone(1320, 0.16, { when: now + 0.05, volume: 0.06 });
    }
    if (events.full) [660, 880, 1100].forEach((note, index) => tone(note, 0.25, { when: now + index * 0.07, volume: 0.08 }));
    if (events.dash) {
      tone(130, 0.4, { endFrequency: 720, type: 'sawtooth', volume: 0.07 });
      noise(0.3, 0.06, 1800);
    }
    if (events.smash) {
      noise(0.18, 0.18, 650);
      tone(105, 0.18, { endFrequency: 45, volume: 0.16 });
    }
    if (events.hit) {
      noise(0.15, 0.12, 500);
      tone(180, 0.25, { endFrequency: 70, type: 'square', volume: 0.08 });
    }
    if (events.pie) {
      noise(0.06, 0.08, 1300);
      noise(0.07, 0.08, 900, now + 0.11);
      [740, 880, 1175].forEach((note, index) => tone(note, 0.2, { when: now + 0.12 + index * 0.07, volume: 0.06 }));
    }
    if (events.caught) {
      gobble();
      tone(260, 0.7, { endFrequency: 60, type: 'sawtooth', volume: 0.07 });
    }
    if (events.escaped) [392, 494, 587, 784].forEach((note, index) => tone(note, 0.42, { when: now + index * 0.12, volume: 0.08 }));
  }

  return {
    unlock,
    reset,
    update,
    handle,
    toggleMute() { muted = !muted; if (muted) reset(); return muted; },
    get muted() { return muted; },
  };
}
