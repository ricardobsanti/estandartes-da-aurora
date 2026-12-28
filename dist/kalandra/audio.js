/* Som de Kalandra, todo sintetizado em Web Audio (sem arquivos de som).
   Grafo: fontes → barramentos (música / efeitos / ambiente) → mestre → limitador → saída,
   com envio para um reverb de convolução gerado em tempo real (pátio de pedra ao ar livre). */
(function (root) {
  'use strict';
  const KEY = 'estandartes-som', VOL_KEY = 'estandartes-volume';
  /* Amostras CC0 (Kenney, cynicmusic e outros do OpenGameArt; veja credits.html), convertidas para MP3. */
  const BASE = (() => { try { return new URL('sons/', document.currentScript.src).href; } catch { return 'kalandra/sons/'; } })();
  const SAMPLES = ['passo-1', 'passo-2', 'passo-3', 'passo-4', 'passo-5', 'ui-foco', 'ui-clique', 'ui-abrir', 'ui-fechar', 'ui-aba', 'ui-negado',
    'moedas', 'forja', 'bigorna', 'trava', 'encanto', 'magia', 'gema', 'tecido', 'casca', 'portal', 'vinheta-sucesso', 'vinheta-eclosao',
    'vinheta-objetivo', 'vinheta-local', 'vinheta-curta', 'ambiente-fogo', 'ambiente-grilos', 'musica-patio'];
  const sample = {};
  let loading = null;
  let ctx = null, master = null, verb = null, buses = null, enabled = true, scene = null, music = null, amb = null;
  const volume = { music: .8, sfx: .9 };
  try {
    enabled = root.localStorage?.getItem(KEY) !== '0';
    const saved = JSON.parse(root.localStorage?.getItem(VOL_KEY) || 'null');
    for (const k of ['music', 'sfx']) if (Number.isFinite(saved?.[k])) volume[k] = Math.min(1, Math.max(0, saved[k]));
  } catch { /* Preferências só na sessão. */ }

  /* ---------- Infraestrutura ---------- */
  function ensure() {
    if (ctx) return ctx;
    const A = root.AudioContext || root.webkitAudioContext;
    if (!A) return null;
    try { ctx = new A({ latencyHint: 'interactive' }); } catch { return null; }
    master = ctx.createGain();
    master.gain.value = enabled ? 1 : 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12; limiter.knee.value = 8; limiter.ratio.value = 10; limiter.attack.value = .003; limiter.release.value = .2;
    master.connect(limiter).connect(ctx.destination);
    // Reverb: resposta ao impulso estéreo sintetizada (cauda de ~2,8 s que escurece com o tempo).
    verb = { in: gainNode(1), conv: ctx.createConvolver(), out: gainNode(.9) };
    verb.conv.buffer = impulse(2.8, 2.6);
    const pre = ctx.createDelay(.1); pre.delayTime.value = .022;
    verb.in.connect(pre).connect(filter('highpass', 180)).connect(verb.conv).connect(verb.out).connect(master);
    buses = {};
    for (const [id, level, send] of [['music', .62 * volume.music, .55], ['sfx', volume.sfx, .32], ['amb', volume.sfx * .85, .4]]) {
      const bus = gainNode(level), wet = gainNode(send);
      bus.connect(master); bus.connect(wet).connect(verb.in);
      buses[id] = bus;
    }
    return ctx;
  }
  function impulse(seconds, decay) {
    const rate = ctx.sampleRate, len = Math.floor(rate * seconds), b = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len, k = .55 - t * .45; // o filtro fecha ao longo da cauda: o eco fica mais escuro
        lp += k * ((Math.random() * 2 - 1) - lp);
        d[i] = lp * (1 - t) ** decay * (i < rate * .004 ? i / (rate * .004) : 1);
      }
      // Reflexões iniciais discretas dão a sensação de muros de pedra próximos.
      for (const [ms, g] of [[11, .5], [19, .35], [29, .28], [41, .2]]) {
        const at = Math.floor(rate * (ms + c * 3) / 1000);
        if (at < len) d[at] += g * (c ? -1 : 1);
      }
    }
    return b;
  }
  function unlock() { if (ensure()) { ctx.resume().catch(() => {}); load(); } }
  /* Baixa e decodifica as amostras uma vez; a música vem por último por ser a maior. */
  const pending = {};
  function load() {
    if (loading || !ensure()) return loading;
    loading = loadSet(SAMPLES.filter(n => n !== 'musica-patio')).then(() => loadSet(['musica-patio']));
    return loading;
  }
  /* Carrega um conjunto qualquer de amostras (o capítulo usa o seu). */
  function loadSet(names) {
    if (!ensure()) return Promise.resolve();
    const one = name => pending[name] || (pending[name] = fetch(BASE + name + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(data => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
      .then(buffer => {
        sample[name] = buffer;
        if (name === 'portal') { // versão invertida para o retorno pelo portal
          const r = ctx.createBuffer(1, buffer.length, buffer.sampleRate), a = buffer.getChannelData(0), d = r.getChannelData(0);
          for (let i = 0; i < a.length; i++) d[i] = a[a.length - 1 - i];
          sample['portal-rev'] = r;
        }
      }).catch(() => { /* Sem a amostra, o efeito usa só a síntese. */ }));
    return Promise.all(names.map(one));
  }
  /* Toca uma amostra; devolve false se ela ainda não estiver disponível. */
  function play(name, { dest = buses.sfx, v = .5, pan = 0, rate = 1, at = ctx.currentTime, offset = 0, loop = false } = {}) {
    const buffer = sample[name];
    if (!buffer) return false;
    const s = ctx.createBufferSource(), g = gainNode(v), p = panner(pan);
    s.buffer = buffer; s.playbackRate.value = rate;
    if (loop) { s.loop = true; s.loopStart = .03; s.loopEnd = buffer.duration - .03; }
    s.connect(g).connect(p).connect(dest); s.start(at, offset);
    return s;
  }
  const live = () => ctx && ctx.state === 'running';
  function noiseBuffer(seconds = 2) {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  let sharedNoise = null;
  function noise(loop = true) {
    const s = ctx.createBufferSource();
    s.buffer = sharedNoise ||= noiseBuffer(3); s.loop = loop;
    return s;
  }
  function gainNode(v = 0) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function filter(type, f, q = 1) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }
  function panner(p = 0) {
    if (!ctx.createStereoPanner) return gainNode(1);
    const n = ctx.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, p)); return n;
  }
  function ramp(param, value, at, mode = 'lin') {
    param.cancelScheduledValues(ctx.currentTime);
    param.setValueAtTime(param.value, ctx.currentTime);
    if (mode === 'exp') param.exponentialRampToValueAtTime(Math.max(.0001, value), at);
    else param.linearRampToValueAtTime(value, at);
  }
  /* Eco simples: atraso realimentado e filtrado. */
  function echo(time = .28, feedback = .55, tone = 2400) {
    const input = gainNode(1), delay = ctx.createDelay(2), fb = gainNode(feedback), lp = filter('lowpass', tone);
    delay.delayTime.value = time;
    input.connect(delay); delay.connect(lp).connect(fb).connect(delay);
    const out = gainNode(1); input.connect(out); lp.connect(out);
    return { input, out };
  }
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  /* Envelope rápido para um oscilador. */
  function tone(dest, { f, type = 'sine', at = ctx.currentTime, a = .005, d = .4, v = .1, end, pan = 0, detune = 0 }) {
    const o = ctx.createOscillator(), g = gainNode(0), p = panner(pan);
    o.type = type; o.frequency.setValueAtTime(f, at); o.detune.value = detune;
    if (end) o.frequency.exponentialRampToValueAtTime(end, at + a + d);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + a + d);
    o.connect(g).connect(p).connect(dest); o.start(at); o.stop(at + a + d + .05);
    return o;
  }
  /* Rajada de ruído filtrado (passos, faíscas, sopros). */
  function burst(dest, { at = ctx.currentTime, type = 'bandpass', f = 1200, to, q = 1, a = .002, d = .12, v = .2, pan = 0 }) {
    const n = noise(false), fl = filter(type, f, q), g = gainNode(0), p = panner(pan);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, at + a + d);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + a + d);
    n.connect(fl).connect(g).connect(p).connect(dest);
    n.start(at, Math.random() * 2); n.stop(at + a + d + .05);
  }
  /* Corda dedilhada (Karplus-Strong) pré-calculada por nota: a harpa do Pátio. */
  const plucks = new Map();
  function pluckBuffer(midi) {
    if (plucks.has(midi)) return plucks.get(midi);
    const rate = ctx.sampleRate, f = hz(midi), N = Math.max(2, Math.floor(rate / f)), len = Math.floor(rate * 2.6);
    const out = new Float32Array(len), line = new Float32Array(N);
    let prev = 0;
    for (let i = 0; i < N; i++) { prev = prev * .45 + (Math.random() * 2 - 1) * .55; line[i] = prev; } // excitação macia
    const loss = Math.pow(.001, 1 / (f * (midi > 72 ? 1.6 : 2.4)));
    for (let i = 0, k = 0; i < len; i++) {
      const a = line[k], b = line[(k + 1) % N];
      out[i] = a; line[k] = (a + b) * .5 * loss; k = (k + 1) % N;
    }
    const b = ctx.createBuffer(1, len, rate);
    b.getChannelData(0).set(out);
    const entry = { buffer: b, rate: f * (N + .5) / rate };
    plucks.set(midi, entry);
    return entry;
  }
  function pluck(dest, midi, at, v = .2, pan = 0) {
    const { buffer, rate } = pluckBuffer(midi);
    const s = ctx.createBufferSource(), g = gainNode(v), p = panner(pan), warm = filter('lowpass', 3800, .5);
    s.buffer = buffer; s.playbackRate.value = rate;
    s.connect(warm).connect(g).connect(p).connect(dest); s.start(at); s.stop(at + 2.6);
  }
  /* Sino com parciais inarmônicos. */
  function bell(dest, midi, at, v = .06, pan = 0, len = 2.6) {
    for (const [mult, lv] of [[1, 1], [2.76, .3], [5.4, .14], [8.93, .06]])
      tone(dest, { f: hz(midi) * mult, at, a: .004, d: len / mult ** .6, v: v * lv, pan });
  }

  /* ---------- Prólogo: cenas contínuas por quadro ---------- */
  function startScene() {
    stopScene();
    const bus = gainNode(1), wet = gainNode(.22 * volume.sfx);
    bus.connect(buses.sfx); bus.connect(wet).connect(verb.in);
    scene = { bus, wet, sources: [], timers: [] };
    scene.alive = (s => () => scene === s)(scene);
    return scene;
  }
  function stopScene(fade = .35) {
    if (!scene || !ctx) return;
    const s = scene; scene = null;
    ramp(s.bus.gain, 0, ctx.currentTime + fade);
    s.timers.forEach(clearTimeout);
    setTimeout(() => { s.sources.forEach(n => { try { n.stop(); } catch {} }); s.bus.disconnect(); }, fade * 1000 + 80);
  }
  function keep(s, node) { s.sources.push(node); return node; }

  function wind(s, level, low, high, gust = .18, dest = s.bus) {
    const src = keep(s, noise()), bp = filter('bandpass', (low + high) / 2, .8), g = gainNode(0);
    const lfo = keep(s, ctx.createOscillator()), depth = gainNode((high - low) / 2);
    lfo.frequency.value = gust; lfo.connect(depth).connect(bp.frequency);
    src.connect(bp).connect(g).connect(dest);
    src.start(0, Math.random() * 2); lfo.start();
    ramp(g.gain, level, ctx.currentTime + 1.2);
    return { g, bp };
  }
  function crickets(s, dest, level = .022) {
    const chirp = () => {
      if (!s.alive()) return;
      const t = ctx.currentTime, pulses = 2 + Math.floor(Math.random() * 3), f = 4300 + Math.random() * 500, pan = Math.random() * 1.6 - .8;
      for (let i = 0; i < pulses; i++) tone(dest, { f, at: t + i * .075, a: .012, d: .04, v: level, pan });
      s.timers.push(setTimeout(chirp, 380 + Math.random() * 900));
    };
    s.timers.push(setTimeout(chirp, 500));
  }

  // Quadro 1 — silêncio da noite: grilos ao longe e vento leve.
  function night() {
    const s = startScene();
    wind(s, .035, 300, 700, .09);
    const real = play('ambiente-grilos', { dest: s.bus, v: .22, loop: true });
    if (real) keep(s, real); else crickets(s, s.bus);
  }
  // Quadro 2 — estrondo súbito e zumbido energético crescente.
  function awaken() {
    const s = startScene(), t = ctx.currentTime;
    const boom = noise(false), lp = filter('lowpass', 2600), bg = gainNode(0);
    lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(90, t + 1.4);
    bg.gain.setValueAtTime(.9, t); bg.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
    boom.connect(lp).connect(bg).connect(s.bus); boom.start(t); boom.stop(t + 1.9);
    const sub = ctx.createOscillator(), sg = gainNode(0);
    sub.frequency.setValueAtTime(95, t); sub.frequency.exponentialRampToValueAtTime(28, t + 1.2);
    sg.gain.setValueAtTime(.75, t); sg.gain.exponentialRampToValueAtTime(.0001, t + 1.4);
    sub.connect(sg).connect(s.bus); sub.start(t); sub.stop(t + 1.5);
    const hum = gainNode(0), fl = filter('lowpass', 180, 6);
    fl.frequency.setValueAtTime(180, t + .5); fl.frequency.exponentialRampToValueAtTime(2200, t + 4.6);
    hum.gain.setValueAtTime(0, t + .4); hum.gain.linearRampToValueAtTime(.16, t + 4.6);
    for (const [f, type] of [[55, 'sawtooth'], [110.6, 'sawtooth'], [165, 'square']]) {
      const o = keep(s, ctx.createOscillator());
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.5, t + 4.6);
      o.connect(fl); o.start(t + .4);
    }
    const trem = keep(s, ctx.createOscillator()), td = gainNode(.05);
    trem.frequency.setValueAtTime(5, t); trem.frequency.linearRampToValueAtTime(14, t + 4.6);
    trem.connect(td).connect(hum.gain); trem.start(t);
    fl.connect(hum).connect(s.bus);
  }
  // Quadro 3 — ventania, distorção espacial e o grito de Aurora sumindo no eco.
  function rift() {
    const s = startScene(), t = ctx.currentTime;
    const pull = play('portal', { dest: s.bus, v: .55, rate: .85 });
    if (pull) keep(s, pull);
    const w = wind(s, .32, 400, 1800, .7);
    w.g.gain.setValueAtTime(0, t); w.g.gain.linearRampToValueAtTime(.34, t + .8);
    const warp = gainNode(.07);
    for (const f of [73, 77.5, 146.8]) {
      const o = keep(s, ctx.createOscillator()), vib = keep(s, ctx.createOscillator()), vd = gainNode(f * .09);
      o.type = 'sawtooth'; o.frequency.value = f; vib.frequency.value = .9 + f / 300;
      vib.connect(vd).connect(o.frequency); o.connect(warp); o.start(t); vib.start(t);
    }
    warp.connect(filter('lowpass', 900)).connect(s.bus);
    const at = t + .9, voice = ctx.createOscillator(), vg = gainNode(0), e = echo(.24, .62, 1800);
    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(520, at); voice.frequency.linearRampToValueAtTime(610, at + .18); voice.frequency.exponentialRampToValueAtTime(240, at + 1.5);
    const vib = ctx.createOscillator(), vd = gainNode(14); vib.frequency.value = 6.5; vib.connect(vd).connect(voice.frequency);
    vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(.22, at + .06); vg.gain.exponentialRampToValueAtTime(.0001, at + 1.55);
    const formants = gainNode(1);
    for (const [f, q, lv] of [[850, 9, 1], [1220, 11, .6], [2700, 14, .25]]) voice.connect(filter('bandpass', f, q)).connect(gainNode(lv)).connect(formants);
    formants.connect(vg).connect(e.input); e.out.connect(s.bus);
    voice.start(at); vib.start(at); voice.stop(at + 1.6); vib.stop(at + 1.6);
  }
  // Quadro 4 — queda.
  function fall() {
    const s = startScene(), t = ctx.currentTime;
    const whoosh = noise(false), bp = filter('bandpass', 2400, 1.4), g = gainNode(0);
    bp.frequency.setValueAtTime(2400, t); bp.frequency.exponentialRampToValueAtTime(260, t + 1.55);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + 1.2); g.gain.linearRampToValueAtTime(0, t + 1.6);
    whoosh.connect(bp).connect(g).connect(s.bus); whoosh.start(t); whoosh.stop(t + 1.7);
  }
  function thump() {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone(buses.sfx, { f: 120, end: 45, at: t, a: .002, d: .32, v: .55 });
    burst(buses.sfx, { at: t, type: 'lowpass', f: 700, d: .25, v: .25 });
  }

  /* ---------- Trilha do Pátio ----------
     72 bpm, ciclo de 4 acordes (i–VI–iv–V em Ré menor), 2 compassos cada.
     Camadas: pad quente, harpa dedilhada, baixo, flauta com duas frases e sinos esparsos. */
  const BEAT = 60 / 72 / 2; // colcheia
  const CHORDS = [[50, 57, 62, 64, 69], [46, 53, 58, 62, 65], [43, 50, 55, 58, 62], [45, 52, 57, 61, 64]];
  const PHRASES = [
    [[[69, 2], [74, 2], [76, 2], [77, 4], [76, 2], [74, 4]], [[77, 4], [74, 2], [72, 2], [74, 8]],
     [[70, 2], [74, 2], [79, 4], [77, 2], [74, 2], [70, 4]], [[73, 4], [76, 4], [69, 8]]],
    [[[77, 3], [76, 1], [74, 4], [81, 8]], [[79, 2], [77, 2], [74, 4], [77, 8]],
     [[79, 3], [77, 1], [74, 4], [70, 8]], [[69, 2], [73, 2], [76, 4], [79, 4], [76, 4]]],
  ];
  const ARP = [1, 2, 3, 4, 3, 2, 3, 1, 1, 2, 3, 4, 3, 4, 3, 2];
  function flute(dest, midi, at, len, v = .05) {
    const f = hz(midi), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = gainNode(0);
    const vib = ctx.createOscillator(), vd = gainNode(0), p = panner(.12), o2g = gainNode(.18);
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2;
    vib.frequency.value = 5.2; vib.connect(vd); vd.connect(o.frequency); vd.connect(o2.frequency);
    vd.gain.setValueAtTime(0, at); vd.gain.linearRampToValueAtTime(f * .006, at + Math.min(.6, len * .6));
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .07); g.gain.setValueAtTime(v * .9, at + len * .7);
    g.gain.exponentialRampToValueAtTime(.0001, at + len + .25);
    o.connect(g); o2.connect(o2g).connect(g); g.connect(p).connect(dest);
    burst(dest, { at, type: 'bandpass', f: Math.min(9000, f * 2), q: 4, a: .03, d: .12, v: v * .5, pan: .12 }); // sopro
    for (const n of [o, o2, vib]) { n.start(at); n.stop(at + len + .3); }
  }
  function pad(dest, notes, at, len) {
    const lp = filter('lowpass', 600, .7), g = gainNode(0);
    lp.frequency.setValueAtTime(500, at); lp.frequency.linearRampToValueAtTime(1300, at + len * .5); lp.frequency.linearRampToValueAtTime(600, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + 1.8); g.gain.setValueAtTime(1, at + len - .6); g.gain.linearRampToValueAtTime(0, at + len + 1.6);
    lp.connect(g).connect(dest);
    notes.slice(1).forEach((n, i) => {
      for (const det of [-7, 0, 7]) {
        const o = ctx.createOscillator(), og = gainNode(.009), p = panner((i - 1.5) * .3 + det / 30);
        o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = det;
        o.connect(og).connect(p).connect(lp); o.start(at); o.stop(at + len + 1.7);
      }
    });
    const sub = ctx.createOscillator(), sg = gainNode(0);
    sub.type = 'triangle'; sub.frequency.value = hz(notes[0] - 12);
    sg.gain.setValueAtTime(0, at); sg.gain.linearRampToValueAtTime(.075, at + .05); sg.gain.exponentialRampToValueAtTime(.012, at + len); sg.gain.linearRampToValueAtTime(0, at + len + .4);
    sub.connect(sg).connect(dest); sub.start(at); sub.stop(at + len + .5);
  }
  function scheduleMusic(m) {
    if (music !== m) return;
    const horizon = ctx.currentTime + .35;
    while (m.next < horizon) {
      const at = m.next, step = m.step, inChord = step % 16, chordIx = Math.floor(step / 16) % 4, cycle = Math.floor(step / 64);
      const chord = CHORDS[chordIx], part = cycle % 4, singing = part === 1 || part === 2;
      if (inChord === 0) {
        pad(m.out, chord, at, BEAT * 16);
        if (singing) {
          let t = at;
          for (const [n, dur] of PHRASES[part - 1][chordIx]) { flute(m.out, n, t + (Math.random() - .5) * .012, dur * BEAT * .95); t += dur * BEAT; }
        } else bell(m.out, chord[4] + 12, at + BEAT * 6, .026, -.4, 3.4);
      }
      // Harpa: mais esparsa enquanto a flauta canta.
      if (Math.random() > (singing ? .35 : .12)) {
        const n = chord[ARP[inChord]] + (inChord > 7 && cycle % 2 ? 12 : 0);
        const accent = inChord % 4 === 0 ? 1.25 : 1;
        pluck(m.out, n, at + (Math.random() - .5) * .01, (singing ? .1 : .15) * accent * (.8 + Math.random() * .3), inChord % 2 ? .35 : -.35);
      }
      m.next += BEAT; m.step++;
    }
  }
  /* Trilha principal: "A New Town" (harpa solo, cynicmusic, CC0). Toca, respira ~14 s com o ambiente e recomeça. */
  /* A música cede por um instante para o impacto aparecer. */
  function dip(depth = .5, hold = .12) {
    if (!music || !ctx) return;
    const g = music.dip.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(depth, t, .008); g.setTargetAtTime(1, t + hold, .16);
  }
  function track(m) {
    if (music !== m) return;
    const src = play(m.name, { dest: m.out, v: m.level ?? .95, loop: m.gap < 0 });
    if (!src) return m.name === 'musica-patio' ? synth(m) : null;
    m.sources.push(src);
    // Repete quando a faixa termina no relógio do áudio (não no do navegador): se o contexto ficou
    // suspenso esperando o primeiro gesto, a repetição não se sobrepõe à faixa que ainda toca.
    if (m.gap >= 0) src.onended = () => { if (music === m) m.timers.push(setTimeout(() => track(m), m.gap * 1000)); };
  }
  function synth(m) {
    if (music !== m || m.timer) return;
    m.step = 0; m.next = ctx.currentTime + .1;
    m.timer = setInterval(() => scheduleMusic(m), 90);
    scheduleMusic(m);
  }
  /* name: faixa; gap: respiro em segundos entre repetições (negativo = laço contínuo). */
  function startMusic(fadeIn = 4, name = 'musica-patio', gap = 14, level = .95) {
    if (!ensure()) return;
    if (music && music.name === name) return;
    if (music) stopMusic(Math.min(1.6, fadeIn));
    const out = gainNode(0), tilt = filter('lowpass', 9000, .5), dipper = gainNode(1);
    out.connect(tilt).connect(dipper).connect(buses.music);
    ramp(out.gain, 1, ctx.currentTime + fadeIn);
    music = { out, tilt, dip: dipper, step: 0, next: 0, timer: 0, timers: [], sources: [], name, gap, level };
    const m = music;
    if (sample[name]) track(m);
    else if (name === 'musica-patio') {
      // Espera a faixa por até 6 s; se não chegar (offline, formato não suportado), usa a trilha sintetizada.
      const fallback = setTimeout(() => synth(m), 6000);
      m.timers.push(fallback);
      load()?.then(() => { if (music === m && !m.timer && sample['musica-patio']) { clearTimeout(fallback); track(m); } });
    } else loadSet([name]).then(() => { if (music === m && !m.sources.length) track(m); });
  }
  // Motivo de quatro notas que muda de harmonia conforme Aurora atravessa a fenda.
  const SCORE={
    open:{len:10,chord:[45,57,60,64,69],notes:[[0,69],[1.4,72],[2.9,76],[4.6,71],[6.3,69],[7.9,67]],bass:.035},
    crack:{len:6.7,chord:[41,53,56,60,67],notes:[[.4,65],[1.25,68],[2.25,72],[3.45,67],[4.7,68]],bass:.055},
    rift:{len:7,chord:[40,52,55,59,65],notes:[[0,64],[.58,67],[1.22,71],[1.9,77],[2.68,76],[3.55,79],[4.32,83],[5.4,84]],bass:.065},
    fall:{len:3.8,chord:[38,50,57,60,65],notes:[[.25,81],[.8,76],[1.42,72],[2.2,69]],bass:.035},
    land:{len:7,chord:[50,57,62,66,69],notes:[[.5,69],[1.5,74],[2.68,78],[3.9,76],[5.14,74]],bass:.028},
  };
  function prologueCue(id){
    const cue=SCORE[id];
    if(!cue||!ensure())return;
    stopMusic(.62);
    const out=gainNode(0),tilt=filter('lowpass',5900,.6),space=echo(.29,.37,2100);
    out.connect(tilt).connect(buses.music);
    const instruments=gainNode(.83),ambience=gainNode(.63);
    instruments.connect(out);
    instruments.connect(space.input);
    space.out.connect(ambience).connect(out);
    const at=ctx.currentTime+.04;
    ramp(out.gain,.88,at+1);
    music={out,tilt,dip:gainNode(1),name:'prologo',timers:[],sources:[]};
    pad(out,cue.chord,at,cue.len);
    for(const [delay,note] of cue.notes){
      const t=at+delay;
      pluck(instruments,note-12,t,.23,note%3?.22:-.25);
      bell(instruments,note,t+.055,.036,note%3?-.26:.25,2.2);
    }
    for(let i=0;i<cue.len;i+=id==='rift'?.67:1.55){
      tone(out,{f:hz(cue.chord[0]-12),at:at+i,a:.16,d:.85,v:cue.bass});
      if(id==='rift') pluck(instruments,cue.chord[1+(Math.round(i*9)%4)],at+i+.28,.075,.44);
    }
    if(id==='land')flute(instruments,74,at+2.7,3.1,.035);
  }

  function stopMusic(fade = 1.2) {
    if (!music) return;
    const m = music; music = null;
    clearInterval(m.timer); m.timers.forEach(clearTimeout);
    setTimeout(() => m.sources.forEach(n => { try { n.stop(); } catch {} }), fade * 1000 + 200);
    ramp(m.out.gain, 0, ctx.currentTime + fade);
    setTimeout(() => m.out.disconnect(), fade * 1000 + 3000);
  }
  /* Abafa a trilha quando uma janela (1) ou a pausa (2) está aberta. */
  function duck(level = 0) {
    if (!music || !ctx) return;
    music.tilt.frequency.setTargetAtTime(level ? [0, 2400, 650][level] : 9000, ctx.currentTime, .18);
  }

  /* ---------- Ambiente espacial do Pátio ----------
     Cada estação emite o próprio som; volume e pan seguem a posição de Aurora (veja listen). */
  function startAmbience() {
    if (!ensure() || amb) return;
    const s = { bus: gainNode(0), sources: [], timers: [], emit: {} };
    s.alive = () => amb === s;
    s.bus.connect(buses.amb);
    amb = s;
    ramp(s.bus.gain, 1, ctx.currentTime + 2.5);
    const emitter = id => {
      const g = gainNode(0), p = panner(0);
      g.connect(p).connect(s.bus);
      s.emit[id] = { g, p };
      return g;
    };
    // Céu aberto: vento suave e grilos distantes, sempre presentes.
    const sky = gainNode(1); sky.connect(s.bus);
    wind(s, .05, 250, 900, .07, sky);
    const loopIn = (name, dest, v) => { const n = play(name, { dest, v, loop: true }); if (n) keep(s, n); return !!n; };
    const real = () => {
      if (!s.alive() || s.real) return;
      s.real = loopIn('ambiente-grilos', sky, .16);
      if (loopIn('ambiente-fogo', s.emit.forge.g, .75)) s.synthFire = false;
    };
    s.synthFire = true;
    // Grilos sintetizados só enquanto a gravação não chega.
    crickets({ alive: () => s.alive() && !s.real, timers: s.timers }, sky, .008);
    // Forja: a gravação de lareira crepitando, sobre um rumor grave do fogo.
    const forge = emitter('forge');
    const roar = keep(s, noise()); roar.connect(filter('lowpass', 260, .7)).connect(gainNode(.08)).connect(forge); roar.start(0, 1);
    real(); load()?.then(real);
    const crackle = () => {
      if (!s.alive() || !s.synthFire) return;
      const t = ctx.currentTime;
      for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++)
        burst(forge, { at: t + i * (.02 + Math.random() * .05), type: 'highpass', f: 1500 + Math.random() * 3000, d: .012 + Math.random() * .02, v: .08 + Math.random() * .12 });
      s.timers.push(setTimeout(crackle, 50 + Math.random() * 260));
    };
    crackle();
    // Portal de Expedições: zumbido com batimento lento e brilho agudo pulsante.
    const gate = emitter('gate');
    for (const [f, v] of [[110, .05], [110.7, .05], [164.8, .025], [220.4, .015]]) {
      const o = keep(s, ctx.createOscillator()); o.frequency.value = f;
      o.connect(gainNode(v)).connect(gate); o.start();
    }
    const shimmer = keep(s, noise()), shg = gainNode(.025), trem = keep(s, ctx.createOscillator()), td = gainNode(.02);
    trem.frequency.value = .6; trem.connect(td).connect(shg.gain);
    shimmer.connect(filter('bandpass', 5200, 3)).connect(shg).connect(gate); shimmer.start(0, 2); trem.start();
    // Mesa de encantamentos: cristais tilintando.
    const rune = emitter('rune');
    const ting = () => {
      if (!s.alive()) return;
      bell(rune, [86, 88, 91, 93, 95, 98][Math.floor(Math.random() * 6)], ctx.currentTime, .025 + Math.random() * .02, Math.random() - .5, 1.6);
      s.timers.push(setTimeout(ting, 500 + Math.random() * 1600));
    };
    s.timers.push(setTimeout(ting, 800));
    // Incubadora: líquido morno borbulhando.
    const nest = emitter('nest');
    const bubble = () => {
      if (!s.alive()) return;
      const f = 280 + Math.random() * 260;
      tone(nest, { f, end: f * 2.6, a: .004, d: .07, v: .07 });
      s.timers.push(setTimeout(bubble, 160 + Math.random() * 900));
    };
    s.timers.push(setTimeout(bubble, 600));
  }
  function stopAmbience(fade = .8) {
    if (!amb || !ctx) return;
    const s = amb; amb = null;
    ramp(s.bus.gain, 0, ctx.currentTime + fade);
    s.timers.forEach(clearTimeout);
    setTimeout(() => { s.sources.forEach(n => { try { n.stop(); } catch {} }); s.bus.disconnect(); }, fade * 1000 + 100);
  }
  function listen(map) {
    if (!amb || !ctx) return;
    const t = ctx.currentTime;
    for (const [id, e] of Object.entries(amb.emit)) {
      const m = map[id]; if (!m) continue;
      e.g.gain.setTargetAtTime(m.gain, t, .12);
      if (e.p.pan) e.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, m.pan)), t, .12);
    }
  }

  /* ---------- Efeitos de jogo e interface ---------- */
  let lastHover = 0, foot = 0;
  const FX = {
    hover() {
      const now = performance.now(); if (now - lastHover < 45) return; lastHover = now;
      play('ui-foco', { v: .09, rate: .95 + Math.random() * .1 }) || tone(buses.sfx, { f: 2350, a: .002, d: .035, v: .022 });
    },
    click() {
      if (play('ui-clique', { v: .22 })) return;
      const t = ctx.currentTime;
      tone(buses.sfx, { f: 880, end: 620, type: 'triangle', at: t, a: .002, d: .07, v: .12 });
      burst(buses.sfx, { at: t, type: 'highpass', f: 3000, d: .015, v: .06 });
    },
    open(station) { // folha/tampa abrindo + o "objeto" da estação + um acorde de harpa discreto
      const t = ctx.currentTime;
      if (!play('ui-abrir', { v: .5 })) burst(buses.sfx, { at: t, type: 'bandpass', f: 500, to: 2600, q: 1.2, a: .05, d: .2, v: .12 });
      ({ forge: () => play('bigorna', { v: .16, at: t + .05, rate: 1.1 }), rune: () => play('gema', { v: .32, at: t + .05 }),
        nest: () => play('tecido', { v: .35 }), gate: () => bell(buses.sfx, 81, t + .05, .03, 0, 2) })[station]?.();
      pluck(buses.sfx, 74, t + .06, .1, -.2); pluck(buses.sfx, 81, t + .12, .09, .2);
    },
    close() {
      if (play('ui-fechar', { v: .38 })) return;
      const t = ctx.currentTime;
      burst(buses.sfx, { at: t, type: 'bandpass', f: 2200, to: 500, q: 1.2, a: .02, d: .18, v: .09 });
      pluck(buses.sfx, 69, t + .03, .13, 0);
    },
    tab() { if (!play('ui-aba', { v: .4, rate: .95 + Math.random() * .1 })) pluck(buses.sfx, 76, ctx.currentTime, .14, 0); },
    page() { // folha virando: o bookFlip mais grave e um sopro de papel
      const t = ctx.currentTime;
      if (!play('ui-aba', { v: .55, rate: .82 + Math.random() * .08 })) pluck(buses.sfx, 72, t, .12, 0);
      burst(buses.sfx, { at: t, type: 'bandpass', f: 1800, to: 700, q: .9, a: .02, d: .22, v: .05 });
    },
    deny() {
      if (play('ui-negado', { v: .32 })) return;
      const t = ctx.currentTime;
      for (const k of [0, .11]) tone(buses.sfx, { f: 130, end: 110, type: 'square', at: t + k, a: .004, d: .09, v: .05 });
    },
    coin() {
      if (play('moedas', { v: .45 })) return;
      const t = ctx.currentTime;
      tone(buses.sfx, { f: hz(83), type: 'square', at: t, a: .002, d: .06, v: .035 });
      tone(buses.sfx, { f: hz(88), type: 'square', at: t + .065, a: .002, d: .3, v: .035 });
    },
    forge() { // três marteladas reais, faíscas, moedas pagas e a vinheta de conquista
      const t = ctx.currentTime;
      play('moedas', { v: .28, pan: .2 });
      if (!play('forja', { v: .75, at: t + .12, pan: -.1 })) {
        for (const [k, base] of [[0, 410], [.32, 452]]) for (const [mult, lv, len] of [[1, .14, 1.3], [2.71, .08, .9], [4.97, .05, .6]])
          tone(buses.sfx, { f: base * mult, at: t + .12 + k, a: .001, d: len, v: lv, pan: -.15 });
      }
      for (let i = 0; i < 14; i++) burst(buses.sfx, { at: t + .15 + Math.random() * 1.1, type: 'highpass', f: 5000 + Math.random() * 3000, d: .01, v: .05, pan: Math.random() * 1.4 - .7 });
      play('vinheta-sucesso', { v: .42, at: t + 1.5 }) || [62, 66, 69, 74, 78].forEach((n, i) => pluck(buses.sfx, n, t + 1.5 + i * .07, .16, (i - 2) * .2));
      bell(buses.sfx, 86, t + 1.6, .025, 0, 2);
    },
    enchant() { // sopro mágico ascendente, brilho do cristal e a vinheta curta
      const t = ctx.currentTime;
      play('moedas', { v: .22, pan: .2 });
      play('magia', { v: .4, at: t + .05 });
      if (!play('encanto', { v: .45, at: t + .15 })) [74, 77, 81, 86, 88, 93].forEach((n, i) => bell(buses.sfx, n, t + .1 + i * .085, .045, i % 2 ? .4 : -.4, 1.8));
      play('gema', { v: .3, at: t + .6, rate: 1.2 });
      tone(buses.sfx, { f: 73.4, end: 146.8, type: 'triangle', at: t, a: .3, d: 1.2, v: .07 });
      play('vinheta-curta', { v: .3, at: t + 1.25 });
    },
    incubate() {
      const t = ctx.currentTime;
      play('tecido', { v: .4 });
      for (let i = 0; i < 7; i++) { const f = 260 + Math.random() * 300; tone(buses.sfx, { f, end: f * 2.6, at: t + .3 + i * .12, a: .004, d: .07, v: .07 }); }
      [50, 57, 62, 66, 69].forEach((n, i) => tone(buses.sfx, { f: hz(n), type: 'triangle', at: t + .2 + i * .04, a: .5, d: 1.6, v: .03, pan: (i - 2) * .2 }));
      play('vinheta-curta', { v: .32, at: t + .9 });
    },
    hatch() { // casca rachando três vezes, piados e a vinheta de eclosão
      const t = ctx.currentTime;
      [0, .38, .66].forEach((k, i) => play('casca', { v: .45 + i * .1, at: t + k, rate: .9 + i * .12 }) ||
        burst(buses.sfx, { at: t + k, type: 'highpass', f: 2200, d: .03, v: .22 }));
      burst(buses.sfx, { at: t + .9, type: 'bandpass', f: 900, to: 3000, d: .2, v: .14 });
      for (const k of [1.0, 1.16, 1.4]) tone(buses.sfx, { f: 1900, end: 2900, at: t + k, a: .005, d: .09, v: .05 });
      play('vinheta-eclosao', { v: .48, at: t + 1.15 }) || [62, 66, 69, 74, 78, 81].forEach((n, i) => pluck(buses.sfx, n, t + 1.3 + i * .09, .2, (i - 2.5) * .15));
      bell(buses.sfx, 93, t + 1.9, .035, 0, 3);
    },
    portal() { // sucção crescente (gravação) e impacto grave ao atravessar
      const t = ctx.currentTime;
      if (!play('portal', { v: .85 })) {
        const sw = noise(false), bp = filter('bandpass', 300, 1.5), g = gainNode(0);
        bp.frequency.setValueAtTime(250, t); bp.frequency.exponentialRampToValueAtTime(4800, t + 1.1);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .9); g.gain.linearRampToValueAtTime(0, t + 1.3);
        sw.connect(bp).connect(g).connect(buses.sfx); sw.start(t); sw.stop(t + 1.4);
      }
      [62, 69, 74, 76, 81, 86].forEach((n, i) => bell(buses.sfx, n, t + .15 + i * .1, .022, i % 2 ? .5 : -.5, 2));
      tone(buses.sfx, { f: 70, end: 30, at: t + 1.3, a: .005, d: 1, v: .4 });
    },
    arrive() { // o mesmo portal ao contrário: Aurora é "devolvida" ao Pátio
      const t = ctx.currentTime;
      if (!play('portal-rev', { v: .6, offset: 1.8 })) burst(buses.sfx, { at: t, type: 'bandpass', f: 5000, to: 400, q: 1.5, a: .3, d: .5, v: .22 });
      tone(buses.sfx, { f: 60, end: 40, at: t + 2.7, a: .004, d: .4, v: .3 });
      [86, 81, 76, 74].forEach((n, i) => bell(buses.sfx, n, t + 2.6 + i * .08, .025, (i - 1.5) * .3, 1.8));
    },
    sting() { // cartão de local
      const t = ctx.currentTime;
      play('vinheta-local', { v: .38, at: t + .1 }) || [57, 62, 64, 69, 74, 76, 81].forEach((n, i) => pluck(buses.sfx, n, t + i * .055, .13, (i - 3) * .15));
      bell(buses.sfx, 62, t + .1, .04, 0, 4);
    },
    notify() { const t = ctx.currentTime; bell(buses.sfx, 81, t, .04, 0, 1.6); bell(buses.sfx, 88, t + .12, .035, 0, 2); },
    quest() { play('vinheta-objetivo', { v: .36 }) || [74, 78, 81].forEach((n, i) => pluck(buses.sfx, n, ctx.currentTime + i * .08, .17, 0)); },
    pause() { const t = ctx.currentTime; play('ui-fechar', { v: .25, rate: .8 }); tone(buses.sfx, { f: hz(62), type: 'triangle', at: t, a: .01, d: .4, v: .05 }); },
    resume() { const t = ctx.currentTime; play('ui-abrir', { v: .3 }); tone(buses.sfx, { f: hz(69), type: 'triangle', at: t, a: .01, d: .3, v: .04 }); },
    step() { // passos gravados, sorteados e com leve variação de altura
      const left = (foot ^= 1);
      if (play('passo-' + (1 + Math.floor(Math.random() * 5)), { v: .2, rate: .9 + Math.random() * .2, pan: left ? -.06 : .06 })) return;
      const t = ctx.currentTime;
      burst(buses.sfx, { at: t, type: 'bandpass', f: (left ? 900 : 760) * (.9 + Math.random() * .25), q: 1.4, a: .003, d: .06, v: .1 });
      tone(buses.sfx, { f: 95 + Math.random() * 15, end: 60, at: t, a: .002, d: .07, v: .07 });
    },
  };

  const beats = { night, crack: awaken, rift, arrival: fall };
  root.KalandraAudio = {
    get enabled() { return enabled; },
    get musicPlaying() { return !!music; },
    get volume() { return { ...volume }; },
    unlock, load, loadSet, dip,
    get musicName() { return music?.name || null; },
    /* Ferramentas do motor para outros módulos de som (o capítulo da masmorra). */
    engine: {
      ensure, play, tone, burst, pluck, bell, noise, noiseBuffer, gainNode, filter, panner, ramp, echo, hz,
      get ctx() { return ctx; }, get buses() { return buses; }, get live() { return live() && enabled; }, has: name => !!sample[name],
    },
    setEnabled(on) {
      enabled = !!on;
      try { root.localStorage?.setItem(KEY, enabled ? '1' : '0'); } catch {}
      if (ctx) ramp(master.gain, enabled ? 1 : 0, ctx.currentTime + .25);
    },
    setVolume(kind, value) {
      if (!(kind in volume)) return;
      volume[kind] = Math.min(1, Math.max(0, +value || 0));
      try { root.localStorage?.setItem(VOL_KEY, JSON.stringify(volume)); } catch {}
      if (!buses) return;
      const t = ctx.currentTime;
      if (kind === 'music') buses.music.gain.setTargetAtTime(.62 * volume.music, t, .05);
      else { buses.sfx.gain.setTargetAtTime(volume.sfx, t, .05); buses.amb.gain.setTargetAtTime(volume.sfx * .85, t, .05); scene?.wet?.gain.setTargetAtTime(.22 * volume.sfx, t, .05); }
    },
    beat(id) { if (!ensure()) return; unlock(); beats[id]?.(); },
    thump() { ensure(); thump(); },
    // Bip curto das letras digitadas nos balões.
    blip() { if (live() && enabled) tone(master, { f: 520 + Math.random() * 90, type: 'square', a: .001, d: .04, v: .025 }); },
    /* Efeito pelo nome (veja FX). Ignorado enquanto o navegador bloquear o áudio. */
    sfx(name, arg) { if (live() && enabled && FX[name]) FX[name](arg); },
    stopScene(fade=.35) { if (ctx) stopScene(fade); },
    startMusic, stopMusic, prologueCue, duck,
    startAmbience, stopAmbience, listen,
  };
})(window);
