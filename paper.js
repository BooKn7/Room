(() => {
  'use strict';

  const states = new WeakMap();
  const tau = 2 * Math.PI;

  // Short mono grains stay in this context. No network, files, or extra context.
  function makeBuffer(ctx, action) {
    const flip = action === 'flip', opening = action === 'open';
    const hz = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.ceil(hz * (flip ? 0.285 : 0.32)), hz);
    const out = buffer.getChannelData(0);
    let low = 0, high = 0, flutter = 0;
    const follow = 1 - Math.exp(-tau * 61 / hz);
    const lowPass = 1 - Math.exp(-tau * 320 / hz);
    const highPass = 1 - Math.exp(-tau * 3050 / hz);

    function brush(t, duration) {
      if (t <= 0 || t >= duration) return 0;
      return Math.sin(Math.PI * t / duration) ** 1.65;
    }

    function knock(t, pitch, decay) {
      if (t <= 0 || t > 0.15) return 0;
      const a = tau * pitch * t;
      const env = (1 - Math.exp(-t * 1200)) * Math.exp(-t * decay);
      return env * (Math.sin(a) + 0.44 * Math.sin(2.24 * a) + 0.16 * Math.sin(3.73 * a));
    }

    for (let i = 0; i < out.length; i++) {
      const t = i / hz;
      const noise = Math.random() * 2 - 1;
      high += highPass * (noise - high);
      low += lowPass * (high - low);
      flutter += follow * (Math.random() * 2 - 1 - flutter);
      const paper = (high - low) * Math.max(0.45, 1 + flutter * 5);
      let sample;
      if (flip) {
        // The sleeve lifts, then its edge runs across the next one.
        sample = paper * (0.024 * brush(t, 0.17) + 0.014 * brush(t - 0.11, 0.145))
          + 0.005 * knock(t - 0.168, 380, 62);
      } else {
        // The small latch releases before the wooden lid, and catches after it.
        const latch = t - (opening ? 0.003 : 0.15);
        const wood = t - (opening ? 0.096 : 0.084);
        sample = 0.017 * knock(latch, 542, 88)
          + 0.027 * knock(wood, opening ? 254 : 201, 42)
          + paper * (0.033 * brush(latch, 0.022) + 0.012 * brush(wood, 0.05)
          + 0.009 * brush(t - (opening ? 0.046 : 0), 0.157));
      }
      out[i] = sample * Math.min(1, (out.length - 1 - i) / (hz * 0.012));
    }
    return buffer;
  }

  window.sleeveSound = function sleeveSound(context, action = 'flip') {
    if (!context || context.state !== 'running') return;
    if (action !== 'open' && action !== 'close') action = 'flip';
    let state = states.get(context);
    if (!state) {
      state = { buffers: {}, last: -Infinity, voice: null };
      states.set(context, state);
    }
    if (state.action === action && context.currentTime - state.last < 0.092) return;
    const buffer = state.buffers[action] || (state.buffers[action] = makeBuffer(context, action));
    const now = context.currentTime;
    const prior = state.voice;
    if (prior) {
      prior.gain.gain.setValueAtTime(1, now);
      prior.gain.gain.linearRampToValueAtTime(0, now + 0.018);
      prior.source.stop(now + 0.02);
    }
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = 1 + (Math.random() - 0.5) * (action === 'flip' ? 0.13 : 0.045);
    source.connect(gain);
    gain.connect(context.destination);
    state.voice = { source, gain };
    state.last = now;
    state.action = action;
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (state.voice?.source === source) state.voice = null;
    };
    source.start(now);
  };
})();
