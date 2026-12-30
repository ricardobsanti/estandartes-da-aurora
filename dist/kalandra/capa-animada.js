/*
 * Capa Cinematográfica Animada em Pixel Art (16:9 — 1344x756, grade nativa 2x2)
 * Totalmente independente, sem logotipo, sem textos e sem elementos de interface.
 *
 * Uso direto:
 *   Basta incluir <canvas id="cover-canvas"></canvas> e carregar este script,
 *   ou chamar KalandraAnimatedCover.mount(canvasElement, { assetBase: './assets', fit: 'cover' }).
 *
 * No jogo (0.38.1): montada por title-cine.js no #title-cover do menu principal, com
 * assetBase 'kalandra/assets/capa'. Ajustes locais: start()/stop() para pausar quando o menu
 * some, onReady/onError (a reserva é o túnel procedural do title-cine) e pausa com a aba oculta.
 */
(function (root) {
  'use strict';

  const W = 1344, H = 756;
  const PORTAL = { x: 746, y: 122, w: 224, h: 396, cols: 8, total: 48 };
  const AURORA = { x: 1068, y: 390, w: 220, h: 338, cols: 6, total: 24 };
  const SKY_FG_H = 440;
  // 0.63: o rosto da Aurora em anime, ao fundo à direita, num laço de 8 s (pisca, olha o portal, o jogador e o
  // horizonte). O vídeo traz a cor em cima e a transparência embaixo; o portal passa na frente dela.
  const ROSTO = { x: 984, y: 6, w: 480, h: 344, atras: 1054 };

  const LANTERNS = [
    { x: 566, y: 444 },
    { x: 1218, y: 382 },
  ];

  // Estrelas fixas que cintilam sutilmente no céu noturno (coordenadas pares na grade 2x2)
  const TWINKLE_STARS = [
    [68, 56, 0.0, 1.3], [154, 92, 1.1, 1.7], [242, 48, 2.3, 1.1], [318, 126, 0.7, 1.5],
    [412, 66, 1.9, 1.2], [496, 112, 3.1, 1.6], [116, 178, 2.7, 1.4], [218, 212, 1.4, 1.2],
    [354, 188, 0.4, 1.8], [612, 54, 2.1, 1.3], [1084, 62, 1.6, 1.5], [1188, 94, 0.9, 1.2],
    [82, 264, 2.0, 1.1], [462, 174, 0.6, 1.4], [658, 118, 1.8, 1.6], [1268, 52, 2.9, 1.3],
  ];

  const snap2 = (v) => Math.floor(v / 2) * 2;

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
  }

  function montaRosto(src, skyFg, parado) {
    const tela = document.createElement('canvas');
    tela.width = ROSTO.w; tela.height = ROSTO.h;
    const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [
      [gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'],
      [gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;uniform sampler2D v;void main(){float a=smoothstep(.03,.97,texture2D(v,vec2(u.x,.501+u.y*.498)).r);vec3 c=texture2D(v,vec2(u.x,.001+u.y*.498)).rgb;gl_FragColor=vec4(c*a,a);}'],
    ]) { const sh = gl.createShader(tipo); gl.shaderSource(sh, fonte); gl.compileShader(sh); gl.attachShader(prog, sh); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    // O pedaço do portal que fica na frente do rosto, com a emenda desfeita na borda direita.
    const frente = document.createElement('canvas');
    frente.width = ROSTO.atras - ROSTO.x + 8; frente.height = SKY_FG_H;
    const f = frente.getContext('2d'), g = f.createLinearGradient(frente.width - 16, 0, frente.width, 0);
    f.drawImage(skyFg, -ROSTO.x, 0, W, SKY_FG_H);
    g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
    f.globalCompositeOperation = 'destination-in'; f.fillStyle = g; f.fillRect(0, 0, frente.width, SKY_FG_H);
    const video = document.createElement('video');
    video.muted = video.loop = video.playsInline = true; video.preload = 'auto'; video.setAttribute('playsinline', '');
    video.src = src;
    let pronto = false, ultimo = -1, surge = 0;
    const toca = () => { if (!parado && video.paused) video.play()?.catch(() => {}); };
    toca();
    return {
      toca,
      para() { video.pause(); },
      desenha(g2, dt) {
        if (video.readyState >= 2 && video.currentTime !== ultimo) {
          ultimo = video.currentTime;
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
          pronto = true;
        }
        if (!pronto) return;
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        surge = parado ? 1 : Math.min(1, surge + dt / 1.6);
        g2.globalAlpha = surge * surge * (3 - 2 * surge);
        g2.drawImage(tela, ROSTO.x, ROSTO.y);
        g2.globalAlpha = 1;
        g2.drawImage(frente, ROSTO.x, 0);
      },
    };
  }

  function mount(canvas, opts = {}) {
    if (!canvas) return null;
    const assetBase = (opts.assetBase || 'assets').replace(/\/$/, '');
    const fitMode = opts.fit || 'cover'; // 'cover' ou 'contain'
    const focusX = opts.focusX !== undefined ? opts.focusX : 0.62;
    const ctx = canvas.getContext('2d');
    const reduced = !!opts.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;

    const buf = document.createElement('canvas');
    buf.width = W;
    buf.height = H;
    const bctx = buf.getContext('2d');
    bctx.imageSmoothingEnabled = false;

    // Partículas mágicas fluindo suavemente do portal com a brisa
    const motes = Array.from({ length: 22 }, (_, i) => ({
      x0: 790 + ((i * 37) % 140),
      y0: 186 + ((i * 53) % 276),
      vx: 22 + (i % 5) * 8,
      vy: -7 + (i % 7) * 2.5,
      offset: (i * 0.173) % 1,
      speed: 0.13 + (i % 4) * 0.025,
      big: i % 5 === 0,
    }));

    // Sistema natural de estrelas cadentes em pixel art 2x2
    const meteors = [];
    const crumbs = [];
    let nextMeteorAt = 0.9;

    function spawnMeteor(t) {
      // Regiões amplas do céu noturno (terço esquerdo/central ou canto superior direito)
      const rightSide = Math.random() < 0.22;
      const x = rightSide ? 980 + Math.random() * 220 : 40 + Math.random() * 520;
      const y = 22 + Math.random() * 145;
      const angle = (21 + Math.random() * 14) * (Math.PI / 180);
      const dir = rightSide && Math.random() < 0.5 ? -1 : 1;
      const speed = 340 + Math.random() * 170;
      meteors.push({
        x, y,
        vx: Math.cos(angle) * speed * dir,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: 0.52 + Math.random() * 0.30,
        tailLen: 11 + Math.floor(Math.random() * 6),
        lastCrumb: 0,
      });
      // Às vezes vem uma segunda estrela cadente menor logo em seguida, bem natural
      const twin = Math.random() < 0.24;
      nextMeteorAt = t + (twin ? 0.45 + Math.random() * 0.35 : 2.6 + Math.random() * 2.4);
    }

    function updateAndDrawMeteors(t, dt) {
      if (t >= nextMeteorAt) spawnMeteor(t);

      // Rastro residual de poeira estelar 2x2
      for (let i = crumbs.length - 1; i >= 0; i--) {
        const c = crumbs[i];
        c.age += dt;
        if (c.age >= c.life) {
          crumbs.splice(i, 1);
          continue;
        }
        const k = c.age / c.life;
        bctx.fillStyle = k < 0.45 ? '#7ec8f2' : '#315482';
        bctx.fillRect(c.x, c.y, 2, 2);
      }

      const TAIL_PAL = ['#ffffff', '#dffbff', '#9be8ff', '#5eb4e8', '#3a72ab', '#23406e'];
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.age += dt;
        if (m.age >= m.life) {
          meteors.splice(i, 1);
          continue;
        }
        const prog = m.age / m.life;
        const fade = Math.sin(prog * Math.PI); // nasce suave, brilha no meio e some no ar
        const hx = m.x + m.vx * m.age;
        const hy = m.y + m.vy * m.age;

        if (m.age - m.lastCrumb > 0.055 && fade > 0.35) {
          m.lastCrumb = m.age;
          crumbs.push({
            x: snap2(hx - m.vx * 0.03),
            y: snap2(hy - m.vy * 0.03),
            age: 0,
            life: 0.22 + Math.random() * 0.14,
          });
        }

        const mag = Math.hypot(m.vx, m.vy) || 1;
        const ux = m.vx / mag, uy = m.vy / mag;
        const activeSteps = Math.max(3, Math.round(m.tailLen * fade));

        // Desenha cauda da ponta mais escura até a cabeça brilhante em blocos 2x2
        for (let s = activeSteps; s >= 0; s--) {
          const px = snap2(hx - ux * s * 3.2);
          const py = snap2(hy - uy * s * 3.2);
          if (px < 0 || px >= W || py < 0 || py >= SKY_FG_H - 4) continue;
          const frac = s / Math.max(1, activeSteps);
          const palIdx = Math.min(TAIL_PAL.length - 1, Math.floor(frac * TAIL_PAL.length));
          bctx.fillStyle = TAIL_PAL[palIdx];
          bctx.fillRect(px, py, 2, 2);
        }

        // Brilho em cruz 2x2 na cabeça durante o pico
        if (fade > 0.62) {
          const px0 = snap2(hx), py0 = snap2(hy);
          bctx.fillStyle = '#ffffff';
          bctx.fillRect(px0, py0, 2, 2);
          bctx.fillStyle = '#9be8ff';
          bctx.fillRect(px0 - 2, py0, 2, 2);
          bctx.fillRect(px0 + 2, py0, 2, 2);
          bctx.fillRect(px0, py0 - 2, 2, 2);
          bctx.fillRect(px0, py0 + 2, 2, 2);
        }
      }
    }

    function drawTwinkleStars(t) {
      for (let i = 0; i < TWINKLE_STARS.length; i++) {
        const [sx, sy, ph, spd] = TWINKLE_STARS[i];
        const v = Math.sin(t * spd + ph * 2.7);
        if (v > 0.58) {
          bctx.fillStyle = '#e4f8ff';
          bctx.fillRect(sx, sy, 2, 2);
        } else if (v > -0.15) {
          bctx.fillStyle = '#84accf';
          bctx.fillRect(sx, sy, 2, 2);
        }
      }
    }

    function drawLanternsAndMotes(t) {
      // Cintilação natural e orgânica das chamas em pixel art 2x2
      for (let idx = 0; idx < LANTERNS.length; idx++) {
        const l = LANTERNS[idx];
        const wave = Math.sin(t * 7.4 + idx * 2.1) + 0.5 * Math.cos(t * 11.3 + idx);
        const tipY = wave > 0.6 ? -8 : wave > -0.3 ? -6 : -4;
        const tipX = Math.sin(t * 5.2 + idx * 3.0) > 0.55 ? 2 : 0;
        bctx.fillStyle = '#fff6cf';
        bctx.fillRect(l.x, l.y - 2, 4, 4);
        bctx.fillStyle = '#ffcf6e';
        bctx.fillRect(l.x + tipX, l.y + tipY, 2, 4);

        const sp = (t * 0.55 + idx * 0.47) % 1;
        if (sp < 0.78) {
          const sx = snap2(l.x + Math.sin(sp * 6.2 + idx) * 4);
          const sy = snap2(l.y - 12 - sp * 26);
          bctx.fillStyle = sp < 0.36 ? '#ffe394' : '#d8893a';
          bctx.fillRect(sx, sy, 2, 2);
        }
      }

      // Flocos arcanos fluindo suavemente do portal em direção a Aurora
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const k = (t * m.speed + m.offset) % 1;
        const mx = snap2(m.x0 + m.vx * k * 4.5);
        const my = snap2(m.y0 + m.vy * k * 3.2 + Math.sin(k * 6.283 + i) * 7);
        if (k > 0.06 && k < 0.94 && mx < W - 8 && my > 8 && my < H - 8) {
          bctx.fillStyle = k < 0.32 ? '#cdfbff' : k < 0.70 ? '#6ce4ec' : '#2b85b0';
          bctx.fillRect(mx, my, 2, 2);
          if (m.big && k > 0.25 && k < 0.65) {
            bctx.fillStyle = '#3db8cf';
            bctx.fillRect(mx - 2, my, 2, 2);
          }
        }
      }
    }

    // Fase orgânica do vento para Aurora (24 quadros contínuos com rajadas suaves e naturais)
    function auroraWindFrame(t) {
      // Progresso contínuo + modulação suave de rajada (sempre avança de forma fluida, sem saltos bruscos)
      const base = t * 0.42; // ~2.4s por ciclo completo de 24 quadros (~10-14 quadros/s variáveis)
      const gustMod = 0.08 * Math.sin(t * 1.15) + 0.04 * Math.cos(t * 2.05);
      const phase = ((base + gustMod) % 1 + 1) % 1;
      return Math.floor(phase * AURORA.total) % AURORA.total;
    }

    function fitCanvas() {
      const dpr = Math.min(root.devicePixelRatio || 1, 2);
      const cw = Math.max(1, canvas.clientWidth || W);
      const ch = Math.max(1, canvas.clientHeight || H);
      const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      return { cw, ch };
    }

    let raf = 0, lastNow = 0, elapsed = 0, stopped = false;
    let assets = null, rosto = null;

    function tick(now) {
      if (stopped) return;
      raf = requestAnimationFrame(tick);
      if (!assets || document.hidden) { lastNow = 0; rosto?.para(); return; }
      rosto?.toca();

      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016;
      lastNow = now;
      if (!reduced) elapsed += dt;

      const { baseImg, skyFgImg, portalImg, auroraImg } = assets;

      // 1. Cenário-base limpo
      bctx.clearRect(0, 0, W, H);
      bctx.drawImage(baseImg, 0, 0, W, H);

      // 2. Estrelas fixas e estrelas cadentes no céu + camada de oclusão das torres/portal
      if (!reduced) {
        drawTwinkleStars(elapsed);
        updateAndDrawMeteors(elapsed, dt);
        bctx.drawImage(skyFgImg, 0, 0, W, SKY_FG_H);
      }

      // O rosto da Aurora no céu, por trás do portal
      rosto?.desenha(bctx, dt);

      // 3. Vórtice fluido de 48 quadros em pixel art (18 fps -> 2.67s por rotação completa)
      const pf = reduced ? 0 : Math.floor(elapsed * 18) % PORTAL.total;
      const pCol = pf % PORTAL.cols;
      const pRow = Math.floor(pf / PORTAL.cols);
      bctx.drawImage(
        portalImg,
        pCol * PORTAL.w, pRow * PORTAL.h, PORTAL.w, PORTAL.h,
        PORTAL.x, PORTAL.y, PORTAL.w, PORTAL.h
      );

      // 4. Chamas das lanternas e partículas mágicas
      if (!reduced) {
        drawLanternsAndMotes(elapsed);
      }

      // 5. Aurora fluida de 24 quadros em pixel art (cabelos e manto ao vento)
      const af = reduced ? 0 : auroraWindFrame(elapsed);
      const aCol = af % AURORA.cols;
      const aRow = Math.floor(af / AURORA.cols);
      bctx.drawImage(
        auroraImg,
        aCol * AURORA.w, aRow * AURORA.h, AURORA.w, AURORA.h,
        AURORA.x, AURORA.y, AURORA.w, AURORA.h
      );

      // 6. Apresentação nítida no canvas de destino
      const { cw, ch } = fitCanvas();
      const scale = fitMode === 'contain'
        ? Math.min(cw / W, ch / H)
        : Math.max(cw / W, ch / H);
      const dw = Math.round(W * scale), dh = Math.round(H * scale);
      const dx = Math.round((cw - dw) * (fitMode === 'contain' ? 0.5 : focusX));
      const dy = Math.round((ch - dh) * 0.5);

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(buf, 0, 0, W, H, dx, dy, dw, dh);
    }

    Promise.all([
      loadImage(`${assetBase}/capa-base.jpg`),
      loadImage(`${assetBase}/capa-sky-fg.png`),
      loadImage(`${assetBase}/capa-portal.png`),
      loadImage(`${assetBase}/capa-aurora.png`),
    ]).then(([baseImg, skyFgImg, portalImg, auroraImg]) => {
      assets = { baseImg, skyFgImg, portalImg, auroraImg };
      try { rosto = montaRosto(`${assetBase}/capa-rosto.mp4?v=0.63.0`, skyFgImg, reduced); } catch { rosto = null; }
      if (stopped) rosto?.para();
      if (!stopped && !raf) raf = requestAnimationFrame(tick);
      if (opts.onReady) opts.onReady();
    }, (err) => {
      if (opts.onError) opts.onError(err);
    });

    return {
      stop() {
        stopped = true;
        cancelAnimationFrame(raf);
        raf = 0;
        rosto?.para();
      },
      start() {
        if (!stopped) return;
        stopped = false;
        lastNow = 0;
        if (assets) raf = requestAnimationFrame(tick);
      },
      get ready() { return !!assets; },
      buffer: buf,
    };
  }

  root.KalandraAnimatedCover = { mount, width: W, height: H };

  // Auto-inicializa se existir #cover-canvas na página standalone
  const autoCanvas = document.getElementById('cover-canvas');
  if (autoCanvas) mount(autoCanvas);
})(window);
