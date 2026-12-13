// WebAudio synth: every sound is made from oscillators and noise, no audio files.
// The context starts on the first user gesture; M mutes.

export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function noise(dur, vol, filterFreq) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq || 900;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start(t);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    cast() { noise(0.22, 0.08, 2400); tone(520, 0.16, 'sine', 0.05, 180); },
    splash(big) { noise(big ? 0.4 : 0.22, big ? 0.22 : 0.12, big ? 700 : 1100); },
    nibble() { tone(900, 0.05, 'square', 0.05); },
    bite() { tone(660, 0.12, 'square', 0.1); setTimeout(() => tone(990, 0.14, 'square', 0.1), 70); },
    hook() { tone(300, 0.1, 'triangle', 0.12, 620); },
    reelTick() { tone(1400, 0.03, 'square', 0.035); },
    snap() { noise(0.12, 0.2, 3200); tone(180, 0.25, 'sawtooth', 0.1, 60); },
    thud() { tone(90, 0.22, 'sine', 0.22, 45); noise(0.18, 0.12, 500); },
    chime(stars) { const base = 520 + stars * 60; tone(base, 0.18, 'sine', 0.1); setTimeout(() => tone(base * 1.5, 0.22, 'sine', 0.09), 90); },
    coin() { tone(1320, 0.07, 'square', 0.06); setTimeout(() => tone(1760, 0.12, 'square', 0.06), 55); },
    ui() { tone(700, 0.05, 'sine', 0.05); },
  };
}
