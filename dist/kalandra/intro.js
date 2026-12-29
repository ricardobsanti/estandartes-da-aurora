/* Introdução cinematográfica (motion comic em tela cheia) — roteiro em docs/INTRO-E-LOBBY.md.
 * Quadros com texturas animadas, câmera, expressões, partículas e transição; legendas na camada de cinema. */
(function (root) {
  'use strict';
  const S = root.KalandraAudio;
  const $ = id => document.getElementById(id);
  const PANEL = [[0, 0], [768, 0], [0, 512], [768, 512]];
  const PW = 768, PH = 512;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  const out = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = n => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

  let el, canvas, g, art, W = 0, H = 0, dpr = 1, raf = 0, last = 0, clock = 0, shotIndex = -1, shotStart = 0;
  let running = false, loading=false, onReveal = null, onDone = null, shake = 0, particles = [], snapshot = null, blocks = null;
  let hold = 0, holding = false, holdKeys = new Set(), sceneTime = 0;
  let grain, voiceCue=false;
  /* Filme animado (desenho por partes, com som próprio). O roteiro procedural abaixo continua
   * valendo para movimento reduzido e como reserva se o vídeo falhar ou travar. */
  const VIDEO_SRC = 'kalandra/assets/prologo-animado.mp4?v=0.60.0';
  const VSTART = [0, 5.2, 10.6, 15.0, 18.4, 21.3, 24.0, 27.3, 31.5, 37.7, 41.3, 45.3], VEND = 54.7;   // início de cada plano no filme
  const VFOCUS = [0.3, 0.3, 0.4, 0.3, 0.5, 0.3, 0.2, 0.2, 0.4, 0.5, 0.15, 0.5];             // o que fica no quadro em telas largas (0 topo, 1 base)
  // Planos do filme; `still` é o quadro equivalente do roteiro desenhado.
  const VSHOTS = [
    { id: 'open', still: 0, cue: 'night' }, { id: 'night', still: 1 }, { id: 'sleep', still: 1 }, { id: 'desk', still: 1 },
    { id: 'crack', still: 2, cue: 'crack' }, { id: 'wake', still: 2 }, { id: 'light', still: 2 }, { id: 'rift', still: 3, cue: 'rift' },
    { id: 'fall', still: 4, cue: 'arrival' }, { id: 'land', still: 5, cue: 'impact' }, { id: 'where', still: 5 }, { id: 'kalandra', still: 5 },
  ];
  const shots = () => film ? VSHOTS : SHOTS;
  let video = null, film = false, vLast = -1, vStall = 0;
  const track = () => film ? 'prologue_video' : 'prologue';
  function filmVideo() {
    if (video) return video;
    video = document.createElement('video');
    video.preload = 'auto'; video.playsInline = true; video.setAttribute('playsinline', ''); video.disablePictureInPicture = true;
    video.addEventListener('error', () => { if (running && film) toProcedural(); });
    video.src = VIDEO_SRC;
    return video;
  }
  function toProcedural() {
    if (!film) return;
    const still = VSHOTS[shotIndex]?.still;
    film = false;
    try { video.pause(); } catch {}
    if (running && !blocks && still !== undefined) goto(still);
  }
  function startFilm() {
    video.play()?.catch(() => {
      // sem permissão para som: segue mudo; se nem assim tocar, volta ao roteiro desenhado
      if (!running || !film) return;
      video.muted = true; video.play()?.catch(() => toProcedural());
    });
  }
  function drawFilm(i, t, dt) {
    if (VSHOTS[i].id === 'rift' && t >= .25 && !voiceCue) { voiceCue = true; el.dispatchEvent(new CustomEvent('intro-cue', { detail: { kind: 'cry', shot: 'rift', at: .25 } })); }
    if (video.readyState < 2) return;
    const fit = Math.min(W / 1536, H / 1024), sc = Math.min(Math.max(W / 1536, H / 1024), fit * 1.19), w = 1536 * sc, h = 1024 * sc;
    fill('#000');
    g.imageSmoothingEnabled = true;
    g.drawImage(video, (W - w) / 2, h > H ? (H - h) * VFOCUS[i] : (H - h) / 2, w, h);
    g.imageSmoothingEnabled = false;
    if (VSHOTS[i].id === 'open') openTitle(ease((t - .7) / .5) * (1 - ease((t - 3.7) / .5)));
  }
  // "TERRA · 00h47" sobre a cidade, com a mesma letra e o mesmo contorno da legenda.
  function openTitle(a) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.strokeStyle = '#120d16';
    const big = clamp(W * .029, 22, 46), small = clamp(W * .019, 16, 30), y = H * .89;
    for (const [text, size, color, at] of [['TERRA · 00h47', big, '#ffe3a4', y - small * 1.35], ['uma noite como qualquer outra', small, '#f4ecd6', y]]) {
      g.font = font(size); g.lineWidth = Math.max(4, size * .14); g.strokeText(text, W / 2, at); g.fillStyle = color; g.fillText(text, W / 2, at);
    }
    g.restore();
  }

  /* ---------- Desenho básico ---------- */
  function stage() {
    const s = Math.min(W / 1600, H / 900);
    return { s, x: (W - 1600 * s) / 2, y: (H - 900 * s) / 2 };
  }
  // Quadro em tela cheia com câmera: zoom, ponto de foco e inclinação.
  function illustration(i) {
    const line=root.AuroraChapterTracks?.current('prologue',shotIndex,sceneTime);
    return root.AuroraChapterMotion?.render(art,i,'prologue',sceneTime,{reduced:reduced.matches,talking:line?.speaker==='Aurora'})||null;
  }
  function panel(i, z, fx, fy, rot = 0, alpha = 1) {
    if(reduced.matches){z=1.06;fx=.5;fy=.5;rot=0;}
    const [px, py] = PANEL[i];
    const zz = z * (1 + Math.abs(rot) * 1.3);
    const sc = Math.max(W / PW, H / PH) * zz;
    let tx = W / 2 - fx * PW * sc, ty = H / 2 - fy * PH * sc;
    tx = clamp(tx, W - PW * sc, 0); ty = clamp(ty, H - PH * sc, 0);
    const [sx, sy] = shakeOffset();
    g.save();
    g.globalAlpha = alpha;
    g.translate(W / 2 + sx, H / 2 + sy); g.rotate(rot); g.translate(-W / 2, -H / 2);
    const moving=illustration(i);
    g.drawImage(moving||art, moving?0:px, moving?0:py, PW, PH, tx, ty, PW * sc, PH * sc);
    g.restore();
    return (x, y) => ({ x: tx + x * PW * sc + sx, y: ty + y * PH * sc + sy });
  }
  function shakeOffset() {
    if (!shake || reduced.matches) return [0, 0];
    const m = Math.min(W, H) * .022 * shake;
    return [(Math.random() * 2 - 1) * m, (Math.random() * 2 - 1) * m];
  }
  function fill(color, alpha = 1) { g.save(); g.globalAlpha = alpha; g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore(); }
  function font(size) { return `${Math.round(size)}px Pixelify, monospace`; }
  function subtitle(t) {
    const box=$('intro-subtitle'),line=root.AuroraChapterTracks?.current(track(),shotIndex,t);
    box.hidden=!line;
    if(!line){box.textContent='';box.removeAttribute('data-speaker');return;}
    if(box.textContent!==line.text){box.textContent=line.text;box.dataset.speaker=line.speaker;box.setAttribute('aria-label',(line.speaker?line.speaker+': ':'')+line.text);}
  }
  function soundCue(kind,action){
    if(!film)action();el.dataset.cue=kind;el.dispatchEvent(new CustomEvent('intro-cue',{detail:{kind,shot:shots()[shotIndex]?.id,at:0}}));
  }
  function speedLines(cx, cy, alpha, count = 46, inner = .2) {
    if(reduced.matches)return;
    g.save(); g.globalAlpha = alpha; g.fillStyle = '#fffbe6';
    const R = Math.hypot(W, H);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rnd(i + Math.floor(clock * 12)) * .08;
      const w = .006 + rnd(i * 3) * .012, r0 = R * (inner + rnd(i * 7) * .2);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R);
      g.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R);
      g.fill();
    }
    g.restore();
  }
  function glow(x, y, r, color, alpha) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color); grad.addColorStop(1, 'transparent');
    g.fillStyle = grad; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  function vignette(strength = .75) {
    const grad = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .6);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, `rgba(3,4,12,${strength})`);
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
  }
  function filmGrain() {
    if (reduced.matches) return;
    g.save(); g.globalAlpha = .06; g.globalCompositeOperation = 'overlay';
    const ox = Math.floor(Math.random() * 128), oy = Math.floor(Math.random() * 128);
    g.fillStyle = g.createPattern(grain, 'repeat');
    g.translate(-ox, -oy); g.fillRect(0, 0, W + 128, H + 128);
    g.restore();
  }
  function letterbox(k = 1) {
    const bar = Math.max(0, (H - W / 2.35) / 2, H * .085) * k;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar);
  }
  function makeTextures() {
    grain = document.createElement('canvas'); grain.width = grain.height = 128;
    const q = grain.getContext('2d'), d = q.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    q.putImageData(d, 0, 0);
  }

  /* ---------- Partículas ---------- */
  function emit(p) { if(!reduced.matches)particles.push({ age: 0, ...p }); }
  function stepParticles(dt) {
    for (const p of particles) {
      p.age += dt;
      if (p.vortex) {
        const dx = p.vortex.x - p.x, dy = p.vortex.y - p.y, d = Math.hypot(dx, dy) || 1;
        const pull = 900 * (1 + p.age), swirl = 520;
        p.vx += (dx / d * pull - dy / d * swirl) * dt; p.vy += (dy / d * pull + dx / d * swirl) * dt;
        p.vx *= .965; p.vy *= .965;
        if (d < 30) p.age = p.life;
      }
      if (p.gravity) p.vy += p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + (p.spin || 0) * dt;
    }
    particles = particles.filter(p => p.age < p.life);
  }
  function drawParticles() {
    for (const p of particles) {
      const k = p.age / p.life, a = p.fade === false ? 1 : 1 - k;
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot || 0); g.globalAlpha = Math.max(0, a);
      const s = p.size * (p.shrink ? 1 - k * .8 : 1);
      if (p.kind === 'paper') {
        g.fillStyle = '#f4f1e6'; g.fillRect(-s / 2, -s * .65, s, s * 1.3);
        g.fillStyle = '#9fb0d0'; for (let i = 0; i < 4; i++) g.fillRect(-s * .38, -s * .4 + i * s * .25, s * .76, Math.max(1, s * .06));
      } else if (p.kind === 'pencil') {
        g.fillStyle = '#f3c945'; g.fillRect(-s * .1, -s * .7, s * .2, s * 1.2);
        g.fillStyle = '#e9a0a0'; g.fillRect(-s * .1, -s * .75, s * .2, s * .12);
        g.fillStyle = '#333'; g.fillRect(-s * .05, s * .5, s * .1, s * .14);
      } else if (p.kind === 'dust') {
        g.fillStyle = p.color || '#cfd2c8'; g.beginPath(); g.arc(0, 0, s, 0, Math.PI * 2); g.fill();
      } else if (p.kind === 'spark') {
        g.globalCompositeOperation = 'lighter'; g.fillStyle = p.color || '#bff8ff'; g.fillRect(-s / 2, -s / 2, s, s);
      } else if (p.kind === 'streak') {
        g.fillStyle = p.color || '#dff9ff'; g.fillRect(-s * 6, -1, s * 12, 2);
      }
      g.restore();
    }
  }

  /* ---------- Roteiro ---------- */
  const SHOTS = [
    { id: 'open', dur: 3, enter() { soundCue('night',()=>S.beat('night')); }, draw(t) {
      fill('#000');
      const st = stage(), s = st.s, a = ease(t / .6) * (1 - ease((t - 2.3) / .6));
      g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = '#e9dcc0';
      g.font = font(30 * s); g.fillText('TERRA · 00h47', W / 2, H / 2 - 20 * s);
      g.fillStyle = '#7f8aa3'; g.font = font(22 * s); g.fillText('uma noite como qualquer outra', W / 2, H / 2 + 30 * s);
      g.restore();
    } },
    { id: 'night', dur: 6.6, draw(t, dt) {
      const k = t / 6.6, at = panel(0, lerp(1.06, 1.3, ease(k)), .6, .45);
      // só a lua ilumina: o quarto esfria e um facho entra pela janela
      g.save(); g.globalCompositeOperation = 'multiply'; fill('#3a4b8c', .55); g.restore();
      const win = at(.68, .12);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16 + Math.sin(t * 1.3) * .03;
      const beam = g.createLinearGradient(win.x, win.y, win.x - W * .25, win.y + H * .9);
      beam.addColorStop(0, '#cfe4ff'); beam.addColorStop(1, 'transparent');
      g.fillStyle = beam; g.beginPath(); g.moveTo(win.x - W * .1, win.y - H * .1); g.lineTo(win.x + W * .14, win.y - H * .1);
      g.lineTo(win.x - W * .05, H * 1.1); g.lineTo(win.x - W * .5, H * 1.1); g.fill(); g.restore();
      if (Math.random() < dt * 5) emit({ kind: 'dust', color: '#e7f1ff', x: win.x - W * (.05 + Math.random() * .25), y: win.y + H * Math.random() * .6, vx: 8, vy: 10, size: 1.6, life: 3 });
      fill('#000', 1 - ease(t / 1.2));
    } },
    { id: 'crack', dur: 6.4, enter() { soundCue('crack',()=>S.beat('crack')); shake = 1; }, draw(t) {
      shake = Math.max(0, 1 - t / .7) + (t > 1 ? .08 + .1 * ease((t - 1) / 5) : 0);
      const base = panel(1, lerp(1.08, 1.18, t / 6.4), .62, .4);
      const rift = base(.82, .3), face = base(.69, .37);
      glow(rift.x, rift.y, Math.min(W, H) * lerp(.25, .7, ease(t / 5)), '#9ff6ff', reduced.matches?.3:.4+Math.sin(t*3)*.06);
      speedLines(rift.x, rift.y, Math.max(0, .85 - t * .5));
      // página de quadrinho: o close no rosto entra pela direita
      if (t > 1.3) {
        const st = stage(), s = st.s, k = out((t - 1.3) / .45);
        const x0 = st.x + lerp(1700, 1010, reduced.matches?1:k) * s, y0 = st.y + 120 * s, w = 520 * s, h = 380 * s, sl = 60 * s;
        const poly = [[x0 + sl, y0], [x0 + w + sl, y0 + 20 * s], [x0 + w, y0 + h], [x0, y0 + h - 16 * s]];
        g.save(); g.beginPath(); poly.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath();
        g.fillStyle = '#fffdf3'; g.shadowColor = '#000a'; g.shadowBlur = 30 * s; g.fill(); g.shadowBlur = 0;
        g.lineWidth = 6 * s; g.strokeStyle = '#120d16'; g.stroke();
        g.beginPath(); const inset = 12 * s;
        g.moveTo(poly[0][0] + inset, poly[0][1] + inset); g.lineTo(poly[1][0] - inset, poly[1][1] + inset);
        g.lineTo(poly[2][0] - inset, poly[2][1] - inset); g.lineTo(poly[3][0] + inset, poly[3][1] - inset); g.closePath(); g.clip();
        const [px, py] = PANEL[1], zs = 3.1 * w / PW;
        const moving=illustration(1);
        g.drawImage(moving||art, moving?0:px, moving?0:py, PW, PH, x0 + w / 2 - .51 * PW * zs, y0 + h / 2 - .3 * PH * zs, PW * zs, PH * zs);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = reduced.matches?.15:.2+Math.sin(t*3)*.04; g.fillStyle = '#7ff0ff'; g.fillRect(x0, y0, w + sl, h);
        g.restore();
      }
      if(!reduced.matches)fill('#fffef2', .72*(1-ease(t/.7)));
    } },
    { id: 'rift', dur: 6.6, enter() { soundCue('rift',()=>S.beat('rift')); }, draw(t, dt) {
      shake = .15 + ease(t / 6) * .55;
      const rot = reduced.matches ? 0 : -ease(t / 6.6) * .07;
      const at = panel(2, lerp(1.08, 1.4, ease(t / 6.6)), .74, .45, rot);
      const v = at(.85, .48), R = Math.min(W, H);
      // vórtice: braços em espiral girando sobre a fenda
      g.save(); g.globalCompositeOperation = 'lighter';
      const grow = reduced.matches?.5:lerp(.35, .75, ease(t / 5));
      if(t>=.9&&!voiceCue){voiceCue=true;el.dispatchEvent(new CustomEvent('intro-cue',{detail:{kind:'cry',shot:'rift',at:.9}}));}
      for (let arm = 0; arm < 5; arm++) {
        g.beginPath();
        for (let i = 0; i < 70; i++) {
          const k = i / 70, a = arm * Math.PI * 2 / 5 + k * 5.5 - (reduced.matches?0:t*4.2), r = R * grow * (1 - k) * .9;
          g.lineTo(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r * .9);
        }
        g.strokeStyle = arm % 2 ? 'rgba(130,240,255,.35)' : 'rgba(220,255,255,.28)'; g.lineWidth = R * .02; g.stroke();
      }
      g.restore();
      glow(v.x, v.y, R * grow * .7, '#ffffff', .7+.18*Math.max(0,1-Math.abs(t-.9)/.35));
      if (Math.random() < dt * 9 && t < 5.2) {
        const kinds = ['paper', 'paper', 'paper', 'pencil'], side = Math.random();
        emit({ kind: kinds[Math.floor(Math.random() * 4)], x: W * Math.random() * .6, y: side < .5 ? H * (1.05) : H * Math.random(), vx: 60, vy: -80,
          size: 18 + Math.random() * 16, spin: (Math.random() - .5) * 14, life: 3, vortex: v, fade: false, shrink: true });
      }
      if (Math.random() < dt * 30) emit({ kind: 'streak', x: -40, y: H * Math.random(), vx: W * 1.6, vy: (v.y - H / 2) * .3, size: 6 + Math.random() * 14, life: .9, color: '#e6fbff' });
      // tudo é engolido pela luz
      const white = ease((t - 5.3) / 1.1);
      if (white > 0) { glow(v.x, v.y, R * lerp(.6, 3, white), '#ffffff', 1); fill('#ffffff', white); if (white > .4) particles = particles.filter(p => p.kind === 'streak'); }
    } },
    { id: 'fall', dur: 3.4, enter() { soundCue('arrival',()=>S.beat('arrival')); }, draw(t, dt) {
      shake = .12;
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#060a18'); sky.addColorStop(.65, '#13243d'); sky.addColorStop(1, '#2a4562');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      // estrelas riscando para cima: sensação de queda
      g.fillStyle = '#9dbcd0';
      for (let i = 0; i < 70; i++) {
        const x = rnd(i) * W, speed = 120 + rnd(i + 9) * 500, y = ((rnd(i + 3) * H - (reduced.matches?0:t)*speed) % H + H) % H, len = 2 + speed * .02;
        g.globalAlpha = .35 + rnd(i + 5) * .6; g.fillRect(x, y, 2, len);
      }
      g.globalAlpha = 1;
      const R = Math.min(W, H);
      for (const [x, y, r] of [[.76, .2, .07], [.86, .33, .03]]) {
        g.fillStyle = '#a9c7cf'; g.beginPath(); g.arc(W * x, H * y + (reduced.matches?0:t*40), R * r, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#0a1224'; g.beginPath(); g.arc(W * x - R * r * .35, H * y + (reduced.matches?0:t*40) - R * r * .2, R * r * .92, 0, Math.PI * 2); g.fill();
      }
      // Aurora: um risco de luz caindo
      const y = (reduced.matches?.56:lerp(-.2,1.1,ease(t/3)))*H, x=W*.48+(reduced.matches?0:Math.sin(t*3)*W*.01);
      const tail = g.createLinearGradient(x, y - H * .45, x, y);
      tail.addColorStop(0, 'rgba(160,240,255,0)'); tail.addColorStop(1, 'rgba(235,255,255,.95)');
      g.fillStyle = tail; g.fillRect(x - R * .012, y - H * .45, R * .024, H * .45);
      glow(x, y, R * .12, '#dffcff', 1);
      if (Math.random() < dt * 60) emit({ kind: 'spark', x: x + (Math.random() - .5) * 20, y, vx: (Math.random() - .5) * 120, vy: -200, size: 4, life: .7 });
      if(!reduced.matches)fill('#ffffff', .65*(1-ease(t/.8)));
    } },
    { id: 'land', dur: 6.6, enter() {
      soundCue('impact',()=>S.thump()); shake = 1.2;
      for (let i = 0; i < 26; i++) emit({ kind: 'dust', x: W * (.32 + Math.random() * .2), y: H * .9, vx: (Math.random() - .5) * 700, vy: -80 - Math.random() * 200, gravity: 260, size: 6 + Math.random() * 12, life: 1.4 + Math.random() });
    }, draw(t) {
      shake = Math.max(0, 1.2 - t * 2.4);
      // depois do susto, Aurora olha ao redor: a câmera vai para os lados
      const look = t < 3.2 ? .4 : t < 4.4 ? lerp(.4, .25, ease((t - 3.2) / .8)) : lerp(.25, .62, ease((t - 4.4) / 1.4));
      const at = panel(3, lerp(1.35, 1.12, out(t / 1.6)), look, .58);
      if(!reduced.matches)fill('#ffffff', .6*(1-ease(t/.35)));
    } },
  ];
  const TOTAL = SHOTS.reduce((n, s) => n + s.dur, 0);

  /* ---------- Saída: o quadro se quebra em blocos de pixels e revela o Pátio ---------- */
  function shatter() {
    if (blocks) return;
    $('intro-subtitle').hidden=true;
    snapshot = document.createElement('canvas'); snapshot.width = canvas.width; snapshot.height = canvas.height;
    snapshot.getContext('2d').drawImage(canvas, 0, 0);
    const size = Math.ceil(Math.max(W, H) / 32);
    blocks = [];
    for (let y = 0; y < H; y += size) for (let x = 0; x < W; x += size) {
      const d = Math.hypot(x / W - .45, y / H - .7);
      blocks.push({ x, y, size, delay: d * .55 + rnd(x * 7 + y) * .35, vx: (x / W - .5) * 300 + (Math.random() - .5) * 120, vy: -120 - Math.random() * 160, rot: (Math.random() - .5) * 4 });
    }
    shotIndex = shots().length; shotStart = clock;el.dataset.shot='transition';
    S.stopScene(.6);
    onReveal?.();
  }
  function drawShatter(t) {
    g.clearRect(0, 0, W, H);
    if (film && video && !video.paused) { video.volume = clamp(1 - t / .6, 0, 1); if (t >= .6) video.pause(); }
    if(reduced.matches){g.save();g.globalAlpha=1-ease(t/.45);g.drawImage(snapshot,0,0,W,H);g.restore();if(t>=.45)finish();return;}
    const sw = snapshot.width / W;
    let alive = false;
    for (const b of blocks) {
      const k = t - b.delay;
      if (k < 0) { g.drawImage(snapshot, b.x * sw, b.y * sw, b.size * sw, b.size * sw, b.x, b.y, b.size + 1, b.size + 1); alive = true; continue; }
      const a = 1 - k / .9;
      if (a <= 0) continue;
      alive = true;
      g.save(); g.globalAlpha = a;
      g.translate(b.x + b.size / 2 + b.vx * k, b.y + b.size / 2 + b.vy * k + 900 * k * k); g.rotate(b.rot * k); g.scale(1 - k * .5, 1 - k * .5);
      g.drawImage(snapshot, b.x * sw, b.y * sw, b.size * sw, b.size * sw, -b.size / 2, -b.size / 2, b.size, b.size);
      g.restore();
    }
    if (!film) letterbox(1 - ease(t / .8));
    if (!alive && t > 1) finish();
  }

  /* ---------- Laço principal ---------- */
  function goto(i) {
    const plan = shots();
    if (i >= plan.length) { shatter(); return; }
    shotIndex = i; shotStart = clock; sceneTime=0;particles = [];voiceCue=false;
    el.dataset.shot=plan[i].id;el.dataset.index=String(i);$('intro-subtitle').hidden=true;$('intro-subtitle').textContent='';
    if (film) { if (plan[i].cue) soundCue(plan[i].cue); return; }
    S.prologueCue(plan[i].id);
    plan[i].enter?.();
  }
  let padSkip = false;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
    if (holding || holdKeys.size || padSkip) { hold += dt; if (hold > .9 && !blocks) shatter(); } else hold = Math.max(0, hold - dt * 3);
    updateSkip();
    if (blocks) { drawShatter(clock - shotStart); raf = requestAnimationFrame(frame); return; }
    let t;
    if (film) {
      // o relógio é o próprio vídeo: imagem, som e legenda nunca se desencontram
      const ct = video.currentTime;
      if (ct === vLast && !video.ended) { vStall += dt; if (vStall > 12) toProcedural(); } else vStall = 0;
      vLast = ct;
    }
    if (film) {
      const ct = video.currentTime;
      if (video.ended || ct >= VEND - .04) { goto(VSHOTS.length); raf = requestAnimationFrame(frame); return; }
      let idx = 0; while (idx < VSHOTS.length - 1 && ct >= VSTART[idx + 1]) idx++;
      while (shotIndex < idx) goto(shotIndex + 1);
      t = Math.max(0, ct - VSTART[shotIndex]);
    } else {
      t = clock - shotStart;
      if (t >= SHOTS[shotIndex].dur) { goto(shotIndex + 1); t = 0; if (blocks) { raf = requestAnimationFrame(frame); return; } }
    }
    sceneTime=t;
    g.save();
    g.imageSmoothingEnabled = false;
    if (film) drawFilm(shotIndex, t, dt);   // o filme já traz a própria luz: sem vinheta, grão nem faixas por cima
    else { fill('#000'); SHOTS[shotIndex].draw(t, dt); stepParticles(dt); drawParticles(); vignette(.75); filmGrain(); letterbox(1); }
    subtitle(t);
    g.restore();
    raf = requestAnimationFrame(frame);
  }
  function resize() {
    dpr = Math.min(2, root.devicePixelRatio || 1);
    W = el.clientWidth; H = el.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function updateSkip() {
    const ring = $('cine-skip');
    ring.style.setProperty('--hold', Math.min(1, hold / .9));
    ring.classList.toggle('is-holding', hold > .05);
    ring.classList.toggle('is-idle', clock - lastInput > 3.5 && hold <= .05);
  }
  let lastInput = 0;
  function advance() {
    lastInput = clock;
    if (blocks || shotIndex >= shots().length) return;
    const next = shotIndex + 1;
    if (film && next < VSHOTS.length) { video.currentTime = VSTART[next] + .001; vLast = -1; vStall = 0; }
    goto(next);
  }
  function finish() {
    if(!running)return;
    running = false; padSkip = false;holding=false;holdKeys.clear(); cancelAnimationFrame(raf);
    if (video) { try { video.pause(); } catch {} }
    $('intro-subtitle').hidden=true;S.stopScene(.2);
    el.hidden = true; blocks = snapshot = null; particles = [];
    removeEventListener('resize', resize);
    onDone?.();
  }
  /* Entrada: toque/clique curto avança; segurar (toque, Espaço, Enter ou Esc) pula tudo. */
  let pressAt = 0;
  function bind() {
    el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; holding = true; pressAt = clock; lastInput = clock; });
    const release = e => { if (!holding) return; holding = false; if (clock - pressAt < .3 && !e.target.closest?.('button')) advance(); };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', () => { holding = false; });
    addEventListener('keydown', e => {
      if (!running || e.altKey || e.ctrlKey || e.metaKey) return;
      if (['Space', 'Enter', 'Escape', 'NumpadEnter'].includes(e.code)) {
        e.preventDefault(); lastInput = clock;
        if (!e.repeat) { holdKeys.add(e.code); pressAt = clock; }
      } else if (e.code === 'ArrowRight' && !e.repeat) { e.preventDefault(); advance(); }
    });
    addEventListener('keyup', e => {
      if (!holdKeys.has(e.code)) return;
      holdKeys.delete(e.code);
      if (running && clock - pressAt < .3) advance();
    });
    $('cine-sound').onclick = () => { S.setEnabled(!S.enabled); S.unlock(); syncSound(); };
  }
  function syncSound() {
    const b = $('cine-sound');
    b.setAttribute('aria-pressed', S.enabled);
    b.setAttribute('aria-label', S.enabled ? 'Som ligado' : 'Som desligado');
    b.classList.toggle('is-off', !S.enabled);
    if (video) video.muted = !S.enabled;
  }
  let bound = false, ready = null;
  function load() {
    if (ready) return ready;
    const image=new Image();art=image;
    const imageReady=new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{image.onload=image.onerror=null;reject(new Error('Prólogo: tempo de carregamento excedido'));},8000);
      image.onload=()=>{clearTimeout(timer);image.onload=image.onerror=null;image.naturalWidth===1536&&image.naturalHeight===1024?resolve():reject(new Error('Prólogo: imagem inválida'));};
      image.onerror=()=>{clearTimeout(timer);image.onload=image.onerror=null;reject(new Error('Prólogo: imagem indisponível'));};
      image.src='kalandra/assets/prologo.png';
    });
    const fonts=Promise.race([document.fonts?.load('40px Pixelify').catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1200))]);
    ready=Promise.all([imageReady,fonts]).catch(error=>{ready=null;throw error;});
    return ready;
  }
  async function play(opts = {}) {
    if(running||loading)return false;loading=true;
    el = $('intro-cine'); canvas = $('cine'); g = canvas.getContext('2d');
    if (!grain) makeTextures();
    if (!bound) { bind(); bound = true; }
    onReveal = opts.onReveal; onDone = opts.onDone;
    el.hidden = false;
    resize(); addEventListener('resize', resize);
    fill('#000');
    // o filme precisa começar dentro do gesto do jogador (celulares só liberam som assim)
    film = !reduced.matches && !!filmVideo().canPlayType('video/mp4');
    syncSound();
    S.unlock();
    if (film) { video.volume = 1; startFilm(); }
    try{await load();}catch(error){
      if(video){try{video.pause();video.currentTime=0;}catch{}}
      loading=false;running=false;el.hidden=true;removeEventListener('resize',resize);S.stopScene(.2);S.stopMusic(.2);opts.onError?.(error);return false;
    }
    loading=false;
    clock = 0; hold = 0; holding = false;padSkip=false; holdKeys.clear(); blocks = snapshot = null; lastInput = 0;
    running = true; last = performance.now();
    if (film) {
      S.stopMusic(.6); vLast = -1; vStall = 0;
      if (video.currentTime > .5) video.currentTime = 0;
      if (video.paused) startFilm();
    }
    goto(0);
    raf = requestAnimationFrame(frame);
    return true;
  }
  function skip() { if (running && !blocks) shatter(); }
  function gamepad(next, skipHeld) {
    if (!running) return;
    if (next) advance();
    padSkip = skipHeld;
    const hint = $('cine-skip').querySelector('.cine-hint');
    const lbl = root.AuroraGamepad?.label ? root.AuroraGamepad.label('b') : 'B';
    const label = root.AuroraGamepad?.active ? `Segure ${lbl} para pular` : 'Segure para pular';
    if (hint.textContent !== label) hint.textContent = label;
  }
  root.KalandraIntro = { play, skip, load, gamepad, get running() { return running||loading; }, get film() { return film; }, TOTAL };
})(window);
