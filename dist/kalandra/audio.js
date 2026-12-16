/* Paisagem sonora do prólogo e trilha do Pátio, sintetizadas em Web Audio (sem arquivos de som). */
(function (root) {
  'use strict';
  const KEY = 'estandartes-som';
  let ctx = null, master = null, enabled = true, scene = null, music = null;
  try { enabled = root.localStorage?.getItem(KEY) !== '0'; } catch { /* Preferência só na sessão. */ }

  function ensure() {
    if (ctx) return ctx;
    const A = root.AudioContext || root.webkitAudioContext;
    if (!A) return null;
    try { ctx = new A(); } catch { return null; }
    master = ctx.createGain();
    master.gain.value = enabled ? 1 : 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10; limiter.ratio.value = 8;
    master.connect(limiter).connect(ctx.destination);
    return ctx;
  }
  function unlock() { ensure()?.resume().catch(() => {}); }
  function noiseBuffer(seconds = 2) {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function noise(loop = true) {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuffer(); s.loop = loop;
    return s;
  }
  function gainNode(v = 0) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function ramp(param, value, at, mode = 'lin') {
    param.cancelScheduledValues(at);
    param.setValueAtTime(param.value, at);
    if (mode === 'exp') param.exponentialRampToValueAtTime(Math.max(.0001, value), at);
    else param.linearRampToValueAtTime(value, at);
  }
  /* Eco simples: atraso realimentado e filtrado. */
  function echo(time = .28, feedback = .55, tone = 2400) {
    const input = gainNode(1), delay = ctx.createDelay(2), fb = gainNode(feedback), lp = ctx.createBiquadFilter();
    delay.delayTime.value = time; lp.type = 'lowpass'; lp.frequency.value = tone;
    input.connect(delay); delay.connect(lp).connect(fb).connect(delay);
    const out = gainNode(1); input.connect(out); lp.connect(out);
    return { input, out };
  }

  /* Uma cena guarda as fontes contínuas do quadro e as interrompe na troca. */
  function startScene() {
    stopScene();
    const bus = gainNode(1); bus.connect(master);
    scene = { bus, sources: [], timers: [] };
    return scene;
  }
  function stopScene(fade = .35) {
    if (!scene || !ctx) return;
    const s = scene; scene = null;
    const t = ctx.currentTime;
    ramp(s.bus.gain, 0, t + fade);
    s.timers.forEach(clearTimeout);
    setTimeout(() => { s.sources.forEach(n => { try { n.stop(); } catch {} }); s.bus.disconnect(); }, fade * 1000 + 80);
  }
  function keep(s, node) { s.sources.push(node); return node; }

  function wind(s, level, low, high, gust = .18) {
    const src = keep(s, noise()), bp = ctx.createBiquadFilter(), g = gainNode(0);
    bp.type = 'bandpass'; bp.frequency.value = low; bp.Q.value = .8;
    const lfo = keep(s, ctx.createOscillator()), depth = gainNode((high - low) / 2);
    lfo.frequency.value = gust; lfo.connect(depth).connect(bp.frequency);
    bp.frequency.value = (low + high) / 2;
    src.connect(bp).connect(g).connect(s.bus);
    src.start(); lfo.start();
    ramp(g.gain, level, ctx.currentTime + 1.2);
    return { g, bp };
  }

  // Quadro 1 — silêncio da noite: grilos ao longe e vento leve.
  function night() {
    const s = startScene();
    wind(s, .035, 300, 700, .09);
    const chirp = () => {
      if (scene !== s) return;
      const t = ctx.currentTime, pulses = 2 + Math.floor(Math.random() * 3), f = 4300 + Math.random() * 500;
      for (let i = 0; i < pulses; i++) {
        const o = ctx.createOscillator(), g = gainNode(0), at = t + i * .075;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.022, at + .012); g.gain.linearRampToValueAtTime(0, at + .05);
        o.connect(g).connect(s.bus); o.start(at); o.stop(at + .06);
      }
      s.timers.push(setTimeout(chirp, 380 + Math.random() * 900));
    };
    s.timers.push(setTimeout(chirp, 500));
  }

  // Quadro 2 — estrondo súbito e zumbido energético crescente.
  function awaken() {
    const s = startScene(), t = ctx.currentTime;
    const boom = noise(false), lp = ctx.createBiquadFilter(), bg = gainNode(0);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(90, t + 1.4);
    bg.gain.setValueAtTime(.9, t); bg.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
    boom.connect(lp).connect(bg).connect(s.bus); boom.start(t); boom.stop(t + 1.9);
    const sub = ctx.createOscillator(), sg = gainNode(0);
    sub.frequency.setValueAtTime(95, t); sub.frequency.exponentialRampToValueAtTime(28, t + 1.2);
    sg.gain.setValueAtTime(.75, t); sg.gain.exponentialRampToValueAtTime(.0001, t + 1.4);
    sub.connect(sg).connect(s.bus); sub.start(t); sub.stop(t + 1.5);
    const hum = gainNode(0), filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.Q.value = 6;
    filter.frequency.setValueAtTime(180, t + .5); filter.frequency.exponentialRampToValueAtTime(2200, t + 4.6);
    hum.gain.setValueAtTime(0, t + .4); hum.gain.linearRampToValueAtTime(.16, t + 4.6);
    for (const [f, type] of [[55, 'sawtooth'], [110.6, 'sawtooth'], [165, 'square']]) {
      const o = keep(s, ctx.createOscillator());
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.5, t + 4.6);
      o.connect(filter); o.start(t + .4);
    }
    const trem = keep(s, ctx.createOscillator()), td = gainNode(.05);
    trem.frequency.setValueAtTime(5, t); trem.frequency.linearRampToValueAtTime(14, t + 4.6);
    trem.connect(td).connect(hum.gain); trem.start(t);
    filter.connect(hum).connect(s.bus);
  }

  // Quadro 3 — ventania, distorção espacial e o grito de Aurora sumindo no eco.
  function rift() {
    const s = startScene(), t = ctx.currentTime;
    const w = wind(s, .32, 400, 1800, .7);
    w.g.gain.setValueAtTime(0, t); w.g.gain.linearRampToValueAtTime(.34, t + .8);
    const warp = gainNode(.07);
    for (const f of [73, 77.5, 146.8]) {
      const o = keep(s, ctx.createOscillator()), vib = keep(s, ctx.createOscillator()), vd = gainNode(f * .09);
      o.type = 'sawtooth'; o.frequency.value = f; vib.frequency.value = .9 + f / 300;
      vib.connect(vd).connect(o.frequency); o.connect(warp); o.start(t); vib.start(t);
    }
    const warpLp = ctx.createBiquadFilter(); warpLp.type = 'lowpass'; warpLp.frequency.value = 900;
    warp.connect(warpLp).connect(s.bus);
    // Grito estilizado: voz em "a" com formantes, afastando-se no eco do portal.
    const at = t + .9, voice = ctx.createOscillator(), vg = gainNode(0), e = echo(.24, .62, 1800);
    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(520, at); voice.frequency.linearRampToValueAtTime(610, at + .18); voice.frequency.exponentialRampToValueAtTime(240, at + 1.5);
    const vib = ctx.createOscillator(), vd = gainNode(14); vib.frequency.value = 6.5; vib.connect(vd).connect(voice.frequency);
    vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(.22, at + .06); vg.gain.exponentialRampToValueAtTime(.0001, at + 1.55);
    const formants = gainNode(1);
    for (const [f, q, lv] of [[850, 9, 1], [1220, 11, .6], [2700, 14, .25]]) {
      const bp = ctx.createBiquadFilter(), lg = gainNode(lv); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
      voice.connect(bp).connect(lg).connect(formants);
    }
    formants.connect(vg).connect(e.input); e.out.connect(s.bus);
    voice.start(at); vib.start(at); voice.stop(at + 1.6); vib.stop(at + 1.6);
  }

  // Quadro 4 — queda, impacto suave e começo da trilha do Lobby.
  function fall() {
    const s = startScene(), t = ctx.currentTime;
    const whoosh = noise(false), bp = ctx.createBiquadFilter(), g = gainNode(0);
    bp.type = 'bandpass'; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(2400, t); bp.frequency.exponentialRampToValueAtTime(260, t + 1.55);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + 1.2); g.gain.linearRampToValueAtTime(0, t + 1.6);
    whoosh.connect(bp).connect(g).connect(s.bus); whoosh.start(t); whoosh.stop(t + 1.7);
  }
  function thump() {
    if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = gainNode(0);
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + .22);
    g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.0001, t + .32);
    o.connect(g).connect(master); o.start(t); o.stop(t + .35);
    const n = noise(false), lp = ctx.createBiquadFilter(), ng = gainNode(0);
    lp.type = 'lowpass'; lp.frequency.value = 700;
    ng.gain.setValueAtTime(.25, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .25);
    n.connect(lp).connect(ng).connect(master); n.start(t); n.stop(t + .3);
  }

  // Trilha do Lobby: pad calmo em Ré dórico e notas de sino esparsas com eco.
  const CHORDS = [[50, 57, 62, 64, 69], [46, 53, 58, 62, 65], [43, 50, 55, 58, 62], [45, 52, 57, 61, 64]];
  const BELLS = [62, 64, 65, 69, 71, 74, 76, 77, 81];
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function startMusic(fadeIn = 4) {
    if (!ensure() || music) return;
    const bus = gainNode(0), lp = ctx.createBiquadFilter(), e = echo(.42, .45, 2600);
    lp.type = 'lowpass'; lp.frequency.value = 1400;
    lp.connect(bus); e.out.connect(bus); bus.connect(master);
    ramp(bus.gain, .55, ctx.currentTime + fadeIn);
    music = { bus, lp, e, timers: [], step: 0 };
    const m = music;
    const chord = () => {
      if (music !== m) return;
      const t = ctx.currentTime, notes = CHORDS[m.step++ % CHORDS.length];
      for (const [i, n] of notes.entries()) {
        for (const det of [-4, 4]) {
          const o = ctx.createOscillator(), g = gainNode(0);
          o.type = i === 0 ? 'sine' : 'triangle'; o.frequency.value = hz(n - (i === 0 ? 12 : 0)); o.detune.value = det;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i === 0 ? .05 : .022, t + 2.4);
          g.gain.setValueAtTime(i === 0 ? .05 : .022, t + 6.2); g.gain.linearRampToValueAtTime(0, t + 8.6);
          o.connect(g).connect(m.lp); o.start(t); o.stop(t + 8.7);
        }
      }
      m.timers.push(setTimeout(chord, 7600));
    };
    const bell = () => {
      if (music !== m) return;
      const t = ctx.currentTime, n = BELLS[Math.floor(Math.random() * BELLS.length)];
      for (const [mult, lv] of [[1, .05], [2.76, .012], [5.4, .006]]) {
        const o = ctx.createOscillator(), g = gainNode(0);
        o.type = 'sine'; o.frequency.value = hz(n) * mult;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6 / mult);
        o.connect(g).connect(m.e.input); o.start(t); o.stop(t + 2.7);
      }
      m.timers.push(setTimeout(bell, 1300 + Math.random() * 2800));
    };
    chord();
    m.timers.push(setTimeout(bell, 2600));
  }
  function stopMusic(fade = 1.2) {
    if (!music) return;
    const m = music; music = null;
    m.timers.forEach(clearTimeout);
    ramp(m.bus.gain, 0, ctx.currentTime + fade);
    setTimeout(() => m.bus.disconnect(), fade * 1000 + 100);
  }

  const beats = { night, crack: awaken, rift, arrival: fall };
  const api = {
    get enabled() { return enabled; },
    get musicPlaying() { return !!music; },
    unlock,
    setEnabled(on) {
      enabled = !!on;
      try { root.localStorage?.setItem(KEY, enabled ? '1' : '0'); } catch {}
      if (ctx) ramp(master.gain, enabled ? 1 : 0, ctx.currentTime + .25);
    },
    beat(id) { if (!ensure()) return; unlock(); beats[id]?.(); },
    thump() { ensure(); thump(); },
    // Bip curto das letras digitadas nos balões.
    blip() {
      if (!ctx || !enabled || ctx.state !== 'running') return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = gainNode(0);
      o.type = 'square'; o.frequency.value = 520 + Math.random() * 90;
      g.gain.setValueAtTime(.025, t); g.gain.exponentialRampToValueAtTime(.0001, t + .04);
      o.connect(g).connect(master); o.start(t); o.stop(t + .05);
    },
    stopScene() { if (ctx) stopScene(); },
    startMusic, stopMusic,
  };
  root.KalandraAudio = api;
})(window);
