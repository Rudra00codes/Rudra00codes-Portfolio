/**
 * Lightweight lazy Web Audio vinyl loop + crackle synthesizer.
 * Generates a short seamless lo-fi chord buffer once on first arm drop so
 * playback speed tracks 33⅓/45 RPM, pitch, inertia, and forward/backward scratches.
 */
export function createTurntableAudio() {
  let ctx = null;
  let gain = null;
  let filter = null;
  let source = null;
  let forwardBuffer = null;
  let reverseBuffer = null;
  let playingForward = true;
  let active = false;

  const buildBuffers = (audioCtx) => {
    const duration = 3.2;
    const sampleRate = audioCtx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const fwd = audioCtx.createBuffer(1, length, sampleRate);
    const rev = audioCtx.createBuffer(1, length, sampleRate);
    const data = fwd.getChannelData(0);
    const revData = rev.getChannelData(0);

    // 2 warm minor-9th lo-fi chords alternating smoothly across the 3.2s loop
    const chords = [
      [220.0, 261.63, 329.63, 392.0, 493.88],
      [196.0, 233.08, 293.66, 349.23, 440.0],
    ];
    const half = length / 2;

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const chordIdx = i < half ? 0 : 1;
      const localPhase = (i % half) / half;
      const env = Math.sin(Math.PI * localPhase) ** 0.35;
      const wobble = 1 + 0.0025 * Math.sin(2 * Math.PI * 0.625 * t);

      let chordSum = 0;
      const freqs = chords[chordIdx];
      for (let k = 0; k < freqs.length; k++) {
        chordSum += Math.sin(2 * Math.PI * freqs[k] * wobble * t) * (1 / (1 + k * 0.25));
      }

      // Gentle vinyl dust hiss + occasional tiny pop
      const noise = (Math.random() * 2 - 1) * 0.012;
      const pop = Math.random() < 0.00035 ? (Math.random() * 2 - 1) * 0.08 : 0;

      const sample = (chordSum * 0.065 * env + noise + pop) * 0.85;
      data[i] = sample;
      revData[length - 1 - i] = sample;
    }

    forwardBuffer = fwd;
    reverseBuffer = rev;
  };

  const ensureContext = () => {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!ctx) {
      ctx = new AudioCtx();
      gain = ctx.createGain();
      gain.gain.value = 0;
      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2400;
      filter.connect(gain);
      gain.connect(ctx.destination);
      buildBuffers(ctx);
    }

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return true;
  };

  const startSource = (forward) => {
    if (!ctx || !filter || !forwardBuffer || !reverseBuffer) return;
    if (source) {
      try {
        source.stop();
        source.disconnect();
      } catch {}
    }
    const next = ctx.createBufferSource();
    next.buffer = forward ? forwardBuffer : reverseBuffer;
    next.loop = true;
    next.connect(filter);
    next.start(0);
    source = next;
    playingForward = forward;
  };

  return {
    update(rpm, shouldSound) {
      const absRpm = Math.abs(rpm);
      if (!shouldSound || absRpm < 1.2) {
        if (active && ctx && gain) {
          gain.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
        }
        return;
      }

      if (!ensureContext()) return;
      const wantForward = rpm >= 0;

      if (!source || playingForward !== wantForward) {
        startSource(wantForward);
      }

      const rate = Math.min(3.5, Math.max(0.15, absRpm / (100 / 3)));
      source.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.02);
      filter.frequency.setTargetAtTime(Math.min(5500, 1400 + absRpm * 32), ctx.currentTime, 0.04);
      gain.gain.setTargetAtTime(0.35, ctx.currentTime, 0.05);
      active = true;
    },

    destroy() {
      active = false;
      if (source) {
        try {
          source.stop();
          source.disconnect();
        } catch {}
        source = null;
      }
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
