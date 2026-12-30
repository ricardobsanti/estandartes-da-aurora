/*
 * Abertura do estúdio (0.38.8): "RibS Games apresenta", antes da tela de título.
 * Pixel art de verdade: tudo é desenhado num quadro de baixa resolução (1 px lógico = 2–5 px de tela),
 * com paleta fechada, pontilhado Bayer e nenhum desfoque. Linha do tempo (~5,8 s):
 *   0,2 s  noite estrelada e cortinas de aurora surgem do preto
 *   0,5 s  os pixels do emblema (losango de pedra com gema e monograma R) chegam em espiral
 *   1,9 s  impacto: clarão, onda de choque pontilhada e faíscas
 *   2,15 s o nome RibS é revelado por uma varredura de luz; GAMES acende letra a letra
 *   2,95 s APRESENTA é datilografado com o losango-cursor do caderno
 *   3,3 s  reflexo atravessa emblema e nome; brasas sobem
 *   5,0 s  tudo se desfaz em blocos pontilhados até o preto, e o título entra
 * O primeiro gesto libera o som; depois, tecla, clique, toque ou controle pula para o desfecho.
 *   AuroraStudioSplash.play({ onDone, onGesture, audio }) → { skip() }
 */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pk = h => ((255 << 24) | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16)) >>> 0;
  const STONE = ['#1a1424', '#2b2236', '#382c44', '#463852', '#584862', '#6b5a70', '#8a7a8e', '#b4a6b0'].map(pk);
  const TEAL = ['#071c26', '#0e3a48', '#1d6f76', '#2fa3ad', '#43c9d8', '#a6f6f8', '#e8ffff'].map(pk);
  const GOLD = ['#3a2210', '#6e4524', '#b07a3a', '#e0a85a', '#f2cf88', '#fff3c4'].map(pk);
  const SKY = ['#000000', '#020309', '#050914', '#09111f', '#0e1a2e'].map(pk);
  const AUR = ['#052025', '#0a3a3e', '#12605e', '#23907e', '#48c09a', '#9ff0c8'].map(pk);
  const VIO = ['#1a1236', '#33205e', '#5a3a96'].map(pk);
  const SKYSET = new Set(SKY);
  const INK = pk('#120a16'), BLACK = pk('#000000'), WHITE = pk('#ffffff');
  // Fonte de 5×7 para GAMES e APRESENTA (nítida em qualquer escala).
  const GLYPH = {
    A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
    G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
    M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
    N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
    P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
    R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
    S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
    T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  };
  const MONO = ['#######..', '##....##.', '##.....##', '##.....##', '##....##.', '#######..', '##..##...', '##...##..', '##....##.', '##.....##', '##.....##'];

  /* ---------- Sprites ---------- */
  function sprite(w, h) { return { w, h, px: new Uint32Array(w * h) }; }
  function finish(s) {   // lista de pixels opacos (para a montagem em espiral)
    s.list = [];
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.px[y * s.w + x]) s.list.push(x, y);
    return s;
  }
  // Emblema: losango de pedra chanfrada, gema teal com facetas, monograma R dourado e lâminas laterais.
  function emblem() {
    const B = 15, S = 37, c = 18, s = sprite(S + B * 2, S), set = (x, y, v) => { if (x >= 0 && y >= 0 && x < s.w && y < s.h) s.px[y * s.w + x] = v; };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - c, dy = y - c, d = Math.abs(dx) + Math.abs(dy);
      if (d > 17) continue;
      let v;
      if (d === 17) v = INK;
      else if (d >= 13) {
        const side = dx <= 0 && dy <= 0 ? 6 : dx > 0 && dy <= 0 ? 5 : dx <= 0 ? 4 : 3;
        let i = side - (d === 16 ? 1 : 0) - (d === 13 ? 2 : 0) + (hash(x * 7 + y * 13) > .84 ? 1 : 0) - (hash(x * 3 + y * 29) > .9 ? 1 : 0);
        v = STONE[clamp(i, 1, 7)];
      } else if (d === 12) v = dy < 0 || (dy === 0 && dx < 0) ? TEAL[5] : TEAL[4];
      else {
        const lit = (dx < 0) === (dy < 0) ? 1 : 0, k = 1 - d / 12;
        v = TEAL[clamp(Math.floor(k * 2.2 + lit * .9 + bay(x, y) * .9), 0, 3)];
        if (dx === 0 || dy === 0) v = TEAL[clamp(Math.floor(k * 2.2 + 1.4), 1, 4)];   // arestas das facetas
      }
      set(x + B, y, v);
    }
    // Rebites dourados nas quatro pontas
    for (const [x, y] of [[c, 2], [c, S - 3], [2, c], [S - 3, c]]) { set(x + B, y, GOLD[4]); }
    // Monograma: sombra de tinta, depois o R com luz à esquerda e base mais escura
    const ox = c - 4 + B, oy = c - 5;
    for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) if (MONO[y][x] === '#') set(ox + x + 1, oy + y + 1, INK);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) if (MONO[y][x] === '#') {
      const edge = x === 0 || MONO[y][x - 1] !== '#';
      set(ox + x, oy + y, edge ? GOLD[5] : y > 7 ? GOLD[3] : GOLD[4]);
    }
    // Lâminas laterais com losango na ponta
    for (const dir of [-1, 1]) {
      const x0 = dir < 0 ? B : B + S - 1;
      for (let k = 0; k < B - 3; k++) {
        const x = x0 + dir * k, th = k < 3 ? 1 : 0;
        set(x, c, k > B - 7 ? GOLD[5] : GOLD[3]);
        set(x, c - 1, th ? GOLD[2] : INK); set(x, c + 1, th ? GOLD[1] : INK);
        if (th) { set(x, c - 2, INK); set(x, c + 2, INK); }
      }
      const tx = x0 + dir * (B - 2);
      for (const [dx, dy, v] of [[0, -2, INK], [0, 2, INK], [dir, -1, INK], [dir, 1, INK], [dir * 2, 0, INK], [0, -1, GOLD[5]], [0, 1, GOLD[2]], [dir, 0, GOLD[4]], [0, 0, GOLD[5]], [-dir, -1, INK], [-dir, 1, INK]])
        set(tx + dx, c + dy, v);
    }
    return finish(s);
  }
  // Texto pela fonte do jogo (Pixelify), recortado em máscara e pintado como pedra com luz teal.
  function wordmark(text, size, font) {
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = `400 ${size}px ${font}`;
    const w = Math.ceil(probe.measureText(text).width) + 6, h = Math.ceil(size * 1.3) + 4;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'); g.font = probe.font; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    g.fillText(text, 3, Math.round(size * 1.02) + 1);
    const a = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h);
    let top = h, bottom = 0;
    for (let i = 0; i < w * h; i++) if (a[i * 4 + 3] > 118) { m[i] = 1; const y = (i / w) | 0; top = Math.min(top, y); bottom = Math.max(bottom, y); }
    const s = sprite(w, h), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x];
    const span = Math.max(1, bottom - top);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (on(x, y)) {
        const k = (y - top) / span;
        let v = STONE[clamp(7 - Math.floor(k * 4.6 + bay(x, y) * .95), 2, 7)];
        if (hash(x * 11 + y * 17) > .93) v = STONE[clamp(5 - Math.floor(k * 3), 1, 7)];   // grão da pedra
        if (!on(x, y - 1)) v = TEAL[5];
        else if (!on(x - 1, y)) v = k < .5 ? STONE[7] : STONE[6];
        else if (!on(x, y + 1)) v = STONE[1];
        s.px[y * w + x] = v;
      } else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) s.px[y * w + x] = INK;
    }
    s.top = top; s.bottom = bottom;
    return finish(s);
  }
  function bitText(text, gap, colors) {   // fonte 5×7 com contorno fino
    const w = text.length * (5 + gap) - gap + 2, s = sprite(w, 9);
    let x0 = 1;
    for (const ch of text) {
      const gl = GLYPH[ch];
      if (gl) for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (gl[y][x] === '#') s.px[(y + 1) * w + x0 + x] = colors[y < 3 ? 0 : y < 5 ? 1 : 2];
      x0 += 5 + gap;
    }
    const base = s.px.slice();
    for (let y = 0; y < 9; y++) for (let x = 0; x < w; x++) {
      if (base[y * w + x]) continue;
      if ((x > 0 && base[y * w + x - 1]) || (x < w - 1 && base[y * w + x + 1]) || (y > 0 && base[(y - 1) * w + x]) || (y < 8 && base[(y + 1) * w + x])) s.px[y * w + x] = INK;
    }
    s.cols = []; x0 = 1;
    for (let i = 0; i < text.length; i++) { s.cols.push([x0 - 1, x0 + 6]); x0 += 5 + gap; }
    return finish(s);
  }

  const CREDIT='by Thizzuda!';
  function creditText(){
    // Smaller 3×5 companion to GAMES, with the same ink border and gold palette.
    const letters={
      T:['###','.#.','.#.','.#.','.#.'],h:['#..','#..','##.','#.#','#.#'],i:['.#.','...','.#.','.#.','.#.'],z:['...','###','..#','.#.','###'],u:['...','#.#','#.#','#.#','.##'],d:['..#','..#','.##','#.#','.##'],
      b:['#..','#..','##.','#.#','##.'],y:['...','#.#','#.#','.##','..#'],
      D:['##.','#.#','#.#','#.#','##.'],o:['...','.##','#.#','#.#','.##'],
      n:['...','##.','#.#','#.#','#.#'],a:['...','.##','#.#','###','#.#'],
      S:['.##','#..','.#.','..#','##.'],g:['...','.##','#.#','.##','..#'],
      r:['...','##.','#..','#..','#..'],'!':['.#.','.#.','.#.','...','.#.']
    };
    const w=CREDIT.length*4+1,s=sprite(w,7);s.cols=[];
    for(let i=0;i<CREDIT.length;i++){
      const rows=letters[CREDIT[i]],ox=1+i*4;s.cols.push([ox-1,ox+4]);
      if(rows)for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(rows[y][x]==='#')s.px[(y+1)*w+ox+x]=[GOLD[5],GOLD[4],GOLD[3]][y<2?0:y<4?1:2];
    }
    const base=s.px.slice();for(let y=0;y<7;y++)for(let x=0;x<w;x++)if(!base[y*w+x]&&((x&&base[y*w+x-1])||(x<w-1&&base[y*w+x+1])||(y&&base[(y-1)*w+x])||(y<6&&base[(y+1)*w+x])))s.px[y*w+x]=INK;
    return finish(s);
  }

  /* ---------- Abertura ---------- */
  function wanted() {
    if (/[?&]abertura=0/.test(location.search)) return false;
    // Testes automatizados vão direto ao título, a menos que peçam a abertura (?abertura=1).
    if (navigator.webdriver && !/[?&]abertura=1/.test(location.search)) return false;
    return !!document.createElement('canvas').getContext;
  }

  function play(opts = {}) {
    const host = document.getElementById('studio-splash') || Object.assign(document.createElement('div'), { id: 'studio-splash', className: 'studio-splash' });
    if (!host.isConnected) document.body.prepend(host);
    host.hidden = false;
    host.removeAttribute('aria-hidden');host.setAttribute('role', 'region'); host.setAttribute('aria-label', 'RibS Games apresenta · '+CREDIT);
    const canvas = document.createElement('canvas');
    host.replaceChildren(canvas);
    // "Pressione para começar" de jogo: só texto piscando com losangos, sem caixa (o gesto libera o som do navegador).
    const touchStart=matchMedia('(pointer: coarse)').matches;
    const prompt=document.createElement('button');prompt.type='button';prompt.className='studio-start';prompt.textContent=touchStart?'Toque para começar':'Pressione qualquer tecla';prompt.hidden=true;host.append(prompt);
    const g = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, P = 1, img = null, buf = null, sky = null, stars = [], layout = null;
    let t0 = 0, ended = false, raf = 0, fontOk = false, ready=false, started=false, requested=false, sound=null, fontTimer=0;
    const T = { ASM: .5, IMP: 1.9, WORD: 2.15, GAMES: 2.55, AP: 2.95, SHINE: 3.3, OUT: 5.0, OUTD: .75 };
    let outAt = T.OUT, outD = T.OUTD;

    function resize() {
      const vw = innerWidth, vh = innerHeight;
      const p = Math.max(2, Math.floor(Math.min(vh / 165, vw / 270)));
      const w = Math.ceil(vw / p), h = Math.ceil(vh / p);
      if (w === W && h === H && p === P) return;
      W = w; H = h; P = p;
      canvas.width = W; canvas.height = H;
      canvas.style.width = W * P + 'px'; canvas.style.height = H * P + 'px';
      img = g.createImageData(W, H); buf = new Uint32Array(img.data.buffer);
      // Céu: degradê pontilhado com vinheta (pré-calculado)
      sky = new Uint32Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const vx = (x / W - .5) * 1.6, vy = (y / H - .42) * 1.8, v = 1 - Math.min(1, vx * vx + vy * vy);
        sky[y * W + x] = SKY[clamp(Math.floor(v * 3.4 + bay(x, y) * .9), 0, 4)];
      }
      stars = Array.from({ length: Math.round(W * H / 300) }, (_, i) => ({ x: Math.floor(hash(i) * W), y: Math.floor(hash(i + 51) * H), b: hash(i + 7), s: 1 + hash(i + 13) * 3, ph: hash(i + 3) * TAU }));
      build();
    }
    function build() {
      const big = W >= 260 && H >= 165;
      const em = emblem();
      const word = wordmark('RibS', big ? 34 : 26, fontOk ? 'AuroraPixel' : 'monospace');
      const games = bitText('GAMES', 3, [GOLD[5], GOLD[4], GOLD[3]]);
      const ap = bitText('APRESENTA', 2, [TEAL[6], TEAL[5], TEAL[4]]);
      const credit=creditText();
      const wordH = word.bottom - word.top + 3;
      const total = em.h + 7 + wordH + 5 + games.h + 14 + ap.h;
      const cx = Math.floor(W / 2), y0 = Math.round(H * .47 - total / 2);
      layout = {
        credit,creditX:Math.max(4,W-credit.w-4),creditY:H-credit.h-5,
        em, emX: cx - Math.floor(em.w / 2), emY: y0,
        word, wordX: cx - Math.floor(word.w / 2), wordY: y0 + em.h + 7 - word.top + 1,
        games, gamesX: cx - Math.floor(games.w / 2), gamesY: y0 + em.h + 7 + wordH + 5,
        ap, apX: cx - Math.floor(ap.w / 2), apY: y0 + em.h + 7 + wordH + 5 + games.h + 14,
        cx, cy: y0 + Math.floor(em.h / 2),
      };
    }

    const put = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = v; };
    function blit(s, ox, oy, keep) {
      for (let i = 0; i < s.list.length; i += 2) {
        const x = s.list[i], y = s.list[i + 1];
        let v = s.px[y * s.w + x];
        if (keep) { const r = keep(x, y, v); if (r === 0) continue; if (r !== undefined) v = r; }   // 0 esconde; undefined mantém
        put(ox + x, oy + y, v);
      }
    }
    function background(t) {
      const k = smooth((t - .15) / 1.3);
      for (let i = 0; i < W * H; i++) buf[i] = k >= 1 ? sky[i] : (bay(i % W, (i / W) | 0) < k ? sky[i] : BLACK);
      // Cortinas de aurora: barra inferior acesa que ondula, raios verticais finos e topo violeta que some
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const band = Math.sin(u * 5.1 + t * .3) * .5 + Math.sin(u * 2.3 - t * .17 + 1.1) * .5 + .15;
        if (band <= 0) continue;
        const rays = .55 + .45 * Math.sin(u * 95 + Math.sin(u * 9 + t * .6) * 4 + t * .9) ** 2;
        const hem = H * (.3 + .05 * Math.sin(u * 4.2 + t * .35) + .025 * Math.sin(u * 13 - t * .5)), span = H * (.2 + .06 * Math.sin(u * 3 + 2));
        const a = Math.min(1, band) * rays * k;
        for (let y = Math.max(0, Math.floor(hem - span)); y < Math.min(H, hem + 4); y++) {
          const d = y <= hem ? ((y - (hem - span)) / span) ** 1.6 : 1 - (y - hem) / 4;
          const v = a * d;
          const lvl = Math.floor(v * 5.2 + bay(x, y) - 1);   // em v = 0 nada acende: o topo some pontilhado
          if (lvl < 0) continue;
          buf[y * W + x] = d < .3 ? VIO[Math.min(2, lvl)] : AUR[Math.min(5, lvl)];
        }
      }
      // Estrelas cintilando
      for (const s of stars) {
        if (bay(s.x, s.y) > k) continue;
        const tw = .5 + .5 * Math.sin(t * s.s + s.ph);
        const v = s.b * tw;
        if (v < .25) continue;
        put(s.x, s.y, v > .8 ? WHITE : v > .55 ? TEAL[5] : TEAL[3]);
        if (s.b > .93 && tw > .8) { put(s.x - 1, s.y, TEAL[3]); put(s.x + 1, s.y, TEAL[3]); put(s.x, s.y - 1, TEAL[3]); put(s.x, s.y + 1, TEAL[3]); }
      }
    }
    function glow(t) {   // brilho pontilhado atrás do emblema depois do impacto
      const k = smooth((t - T.IMP) / .5); if (k <= 0) return;
      const { cx, cy } = layout, R = (26 + Math.sin(t * 2.1) * 2) * k;
      for (let y = Math.floor(cy - R * 1.4); y <= cy + R * 1.4; y++) for (let x = Math.floor(cx - R * 2); x <= cx + R * 2; x++) {
        const d = Math.hypot((x - cx) / 2, (y - cy) / 1.4) / R; if (d >= 1) continue;
        const lvl = Math.floor((1 - d) * 2.6 + bay(x, y) - .5); if (lvl < 0) continue;
        if (x < 0 || y < 0 || x >= W || y >= H || !SKYSET.has(buf[y * W + x])) continue;   // não apaga aurora nem estrelas
        put(x, y, TEAL[Math.min(2, lvl)]);
      }
    }
    function emblemPhase(t) {
      const { em, emX, emY } = layout, L = em.list, n = L.length / 2;
      if (t >= T.IMP) {
        const flash = t - T.IMP;
        if (flash < .14) { blit(em, emX, emY, (x, y, v) => v === INK ? INK : ((x + y + Math.floor(flash * 40)) & 1 ? WHITE : TEAL[6])); return; }
        blit(em, emX, emY);
        return;
      }
      // Montagem: cada pixel parte de um ponto da espiral e chega no seu lugar (atraso pela distância).
      for (let i = 0; i < n; i++) {
        const tx = L[i * 2], ty = L[i * 2 + 1];
        const dist = Math.hypot(tx - em.w / 2, ty - em.h / 2);
        const delay = hash(i * 3.1) * .3 + dist * .008, u = clamp((t - T.ASM - delay) / .85, 0, 1);
        if (u <= 0) continue;
        if (u >= 1) { put(emX + tx, emY + ty, em.px[ty * em.w + tx]); continue; }
        const e = 1 - (1 - u) ** 3, a0 = hash(i) * TAU, r0 = 60 + hash(i + 1) * 110;
        const a = a0 + (1 - e) * 2.4, r = r0 * (1 - e);
        const x = emX + tx + Math.cos(a) * r, y = emY + ty + Math.sin(a) * r * .7;
        put(x, y, u > .8 ? TEAL[6] : i & 1 ? TEAL[5] : TEAL[4]);
        if (u < .85) { const a2 = a + .12, r2 = r * 1.06; put(emX + tx + Math.cos(a2) * r2, emY + ty + Math.sin(a2) * r2 * .7, TEAL[2]); }
      }
    }
    function shock(t) {
      const k = (t - T.IMP) / .7; if (k <= 0 || k >= 1) return;
      const { cx, cy } = layout, R = 8 + k * 140, n = Math.round(R * 5);
      for (let j = 0; j < n; j++) {
        if (hash(j * 1.3 + Math.floor(k * 9)) < k * .9) continue;
        const a = j / n * TAU;
        for (let th = 0; th < 2; th++) put(cx + Math.cos(a) * (R - th), cy + Math.sin(a) * (R - th) * .62, th ? TEAL[3] : k < .4 ? WHITE : TEAL[5]);
      }
      // Faíscas lançadas pelo impacto
      for (let j = 0; j < 30; j++) {
        const a = hash(j + 90) * TAU, sp = 40 + hash(j + 91) * 70, d = sp * (1 - (1 - k) ** 2) * .9;
        if (hash(j + 92) < k * 1.1) continue;
        put(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .7 + k * k * 10, j % 3 ? GOLD[5] : TEAL[6]);
      }
    }
    function lightLetters(sprite,x,y,elapsed,t){
      const lit=sprite.cols.map((_,i)=>elapsed>i*.07&&(elapsed>i*.07+.12||((Math.floor(t*30)+i)&1)));
      blit(sprite,x,y,xx=>{const i=sprite.cols.findIndex(([a,b])=>xx>=a&&xx<b);return i<0||lit[i]?undefined:0;});
    }
    function words(t) {
      const L = layout;
      // RibS: varredura da esquerda para a direita com coluna de luz na borda
      const kw = (t - T.WORD) / .55;
      if (kw > 0) {
        const edge = kw * (L.word.w + 8) - 4;
        blit(L.word, L.wordX, L.wordY, (x, y, v) => x > edge ? 0 : (x > edge - 2 && kw < 1 && v !== INK) ? TEAL[6] : v);
        if (kw < 1) for (let j = 0; j < 6; j++) { const y = L.wordY + L.word.top + Math.floor(hash(j + Math.floor(t * 30)) * (L.word.bottom - L.word.top)); put(L.wordX + edge + 2 + hash(j * 7 + Math.floor(t * 40)) * 6, y, TEAL[5]); }
      }
      // GAMES: cada letra acende com tremulação; filetes dourados crescem dos lados
      const kg = t - T.GAMES;
      if (kg > 0) {
        lightLetters(L.games,L.gamesX,L.gamesY,kg,t);
        const len = Math.round(smooth(kg / .5) * 16), y = L.gamesY + 4;
        for (let k = 1; k <= len; k++) { const v = k > len - 2 ? GOLD[5] : GOLD[2]; put(L.gamesX - 3 - k, y, v); put(L.gamesX + L.games.w + 2 + k, y, v); }
      }
      const kc=t-(T.GAMES+.4);if(kc>0)lightLetters(L.credit,L.creditX,L.creditY,kc,t);
      // APRESENTA: datilografado; losango-cursor piscando; linhas de pedra abrindo para fora
      const ka = t - T.AP;
      if (ka > 0) {
        const shown = Math.min(9, Math.floor(ka / .075) + 1);
        const limit = L.ap.cols[shown - 1][1];
        blit(L.ap, L.apX, L.apY, x => x < limit ? undefined : 0);
        if (shown < 9) {
          const dx = L.apX + limit + 3, dy = L.apY + 4;
          for (const [a, b] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) put(dx + a, dy + b, Math.abs(a) + Math.abs(b) === 2 ? INK : pk('#a8443a'));
        }
        const len = Math.round(smooth((ka - .2) / .6) * Math.min(60, W * .22)), y = L.apY + 4;
        for (let k = 0; k < len; k++) { const v = k > len - 3 ? STONE[7] : STONE[4]; if (bay(k, 0) < .9) { put(L.apX - 9 - k, y, v); put(L.apX + L.ap.w + 8 + k, y, v); } }
        if (len > 4) for (const x of [L.apX - 9 - len, L.apX + L.ap.w + 8 + len]) { put(x, y - 1, TEAL[5]); put(x - 1, y, TEAL[5]); put(x + 1, y, TEAL[5]); put(x, y + 1, TEAL[5]); put(x, y, WHITE); }
      }
    }
    function shine(t) {   // reflexo diagonal sobre o emblema e o nome
      const k = (t - T.SHINE) / .8; if (k <= 0 || k >= 1) return;
      const L = layout, x0 = Math.min(L.emX, L.wordX), x1 = Math.max(L.emX + L.em.w, L.wordX + L.word.w);
      const pos = x0 - 30 + k * (x1 - x0 + 60);
      for (const [s, ox, oy] of [[L.em, L.emX, L.emY], [L.word, L.wordX, L.wordY]]) {
        for (let i = 0; i < s.list.length; i += 2) {
          const x = s.list[i], y = s.list[i + 1], v = s.px[y * s.w + x]; if (v === INK) continue;
          const d = ox + x + (oy + y - L.cy) * .55 - pos;
          if (d > -2 && d < 2) put(ox + x, oy + y, Math.abs(d) < .9 ? WHITE : TEAL[6]);
        }
      }
    }
    function embers(t) {
      const k = t - T.IMP; if (k <= 0) return;
      const { cx, cy } = layout;
      for (let j = 0; j < 26; j++) {
        const life = 2.6 + hash(j) * 1.8, q = ((k + hash(j + 5) * life) % life) / life;
        if (k < q * life) continue;
        const x = cx + (hash(j + 9) - .5) * 120 + Math.sin(t * 1.3 + j) * 3, y = cy + 40 - q * 110;
        if (q > .85 && bay(j, Math.floor(t * 12)) > (1 - q) * 6) continue;
        put(x, y, j % 4 ? (q < .5 ? GOLD[4] : GOLD[2]) : TEAL[5]);
      }
    }
    function dissolve(t) {   // desfaz em blocos 2×2 pontilhados até o preto
      const k = (t - outAt) / outD; if (k <= 0) return;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const b = bay(x >> 1, y >> 1), keep = Math.hypot(x - layout.cx, (y - layout.cy) * 1.4) / Math.max(W, H);   // o centro some por último
        if (b < k * 1.25 - (.25 - keep * .5)) buf[y * W + x] = BLACK;
      }
    }
    function cues(){
      if(!sound&&opts.audio?.engine?.live)sound=root.AuroraStudioSound?.play(opts.audio,{reduced})||null;
    }
    function begin(){
      if(ended||started||!ready)return;
      started=true;prompt.hidden=true;host.classList.remove('is-waiting');t0=performance.now();
    }
    function activate(){
      if(ended)return;requested=true;opts.onGesture?.();begin();
    }
    function frame(now) {
      if (ended) return;
      raf = requestAnimationFrame(frame);
      resize();
      if(!started){background(3);blit(layout.em,Math.round((W-layout.em.w)/2),Math.round(H*.4-layout.em.h/2));g.putImageData(img,0,0);canvas.dataset.t='ready';return;}
      const el = (now - t0) / 1000, t = reduced ? 4.2 + el : el;   // movimento reduzido: quadro pronto, só segura e sai
      cues();
      background(t); glow(t); emblemPhase(t); shock(t); words(t); shine(t); if (!reduced) embers(t); dissolve(t);
      g.putImageData(img, 0, 0);
      canvas.dataset.t = t.toFixed(2);
      if (t >= outAt + outD + .08) end();
    }
    function end() {
      if (ended) return;
      ended = true; cancelAnimationFrame(raf);clearTimeout(fontTimer);sound?.stop();
      removeEventListener('keydown', onKey, true);
      host.removeEventListener('pointerdown', onPointer);
      host.remove();
      opts.onDone?.();
    }
    function skip() {
      if (ended) return;
      if(!started){activate();return;}
      sound?.stop();
      const t = (performance.now() - t0) / 1000;
      if (!t0 || t < .4) { end(); return; }   // ainda no preto: vai direto
      if (outAt > t) { outAt = t; outD = .45; }
    }
    function onKey(e) {
      if (e.repeat||['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)||/^F([1-9]|1[0-2])$/.test(e.code)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if(!started)activate();else skip();
    }
    function onPointer(e) { e.preventDefault();if(!started)activate();else skip(); }
    addEventListener('keydown', onKey, true);
    host.addEventListener('pointerdown', onPointer);
    prompt.onclick=activate;

    // Começa quando a fonte do jogo estiver pronta (no máximo 1,5 s de espera, sempre no preto).
    const go = () => {
      if (ended || ready) return;
      W = 0; resize();
      ready=true;
      const e=opts.audio?.engine,canSound=opts.audio?.enabled!==false&&(opts.audio?.volume?.sfx??1)>0&&!!e?.ensure?.();
      if(!canSound||e.live||requested)begin();
      else{prompt.hidden=false;host.classList.add('is-waiting');prompt.focus({preventScroll:true});}
      if (reduced) { outAt = 4.2 + 1.8; outD = .3; }
      raf = requestAnimationFrame(frame);
    };
    try {
      const face = new FontFace('AuroraPixel', 'url(assets/fonts/pixelify.ttf?v=2)');
      face.load().then(f => { document.fonts.add(f); fontOk = true; go(); }).catch(go);
    } catch { go(); }
    fontTimer=setTimeout(go,1500);
    return { skip, get running() { return !ended; } };
  }
  root.AuroraStudioSplash = { play, wanted };
})(window);
