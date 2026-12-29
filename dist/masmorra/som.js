/*
 * Som do capítulo (masmorra): usa o mesmo motor do Pátio (KalandraAudio.engine), com
 * amostras CC0 de combate, ambiente de caverna por sala, passos, e trilha que muda
 * entre exploração, sala escura, batalha por turnos e chefe. Os golpes são misturas em camadas
 * (ataque, corpo, subgrave e detritos: tools/sons/camadas.py) escolhidas pela matéria de quem
 * apanha e pelo elemento; na fúria, tambores entram por cima da trilha, no compasso.
 */
(function (root) {
  'use strict';
  const K = root.KalandraAudio;
  if (!K?.engine) { root.AuroraSound = { start() {}, events() {}, frame() {}, ui() {}, camp() {}, pause() {}, stop() {} }; return; }
  const E = K.engine;
  const SET = ['passo-1', 'passo-2', 'passo-3', 'passo-4', 'passo-5', 'moedas', 'moeda', 'gema', 'magia', 'casca', 'portal', 'trava',
    'vinheta-sucesso', 'vinheta-objetivo', 'vinheta-local', 'vinheta-curta', 'vinheta-eclosao', 'ui-foco', 'ui-clique', 'ui-abrir', 'ui-fechar', 'ui-negado',
    'golpe-1', 'golpe-2', 'golpe-3', 'impacto-1', 'impacto-2', 'impacto-3', 'impacto-pesado', 'dano-heroi', 'corte-1', 'corte-2', 'impacto-pedra',
    'bloqueio', 'aparar', 'rolar', 'morte-eco', 'eco-ataque', 'eco-dor', 'disparo', 'projetil-estoura', 'pinca', 'casco-rola', 'casco-bloqueio',
    'casco-racha', 'mariposa-grito', 'mariposa-morte', 'larva', 'ninho-pulso', 'larva-nasce', 'ninho-morte', 'vigia-rugido', 'vigia-fase',
    'porta-fecha', 'corrente', 'porta-abre', 'bau', 'tonico', 'bolhas', 'acender', 'lancas', 'alvorada', 'giro-brasa', 'sopro-gelo', 'atordoa',
    'selo', 'ambiente-fogo', 'ambiente-caverna', 'bigorna', 'forja',
    'lamina-1', 'lamina-2', 'lamina-3', 'lamina-4', 'lamina-pesada', 'golpe-carne-1', 'golpe-carne-2', 'golpe-carne-3', 'golpe-carne-4',
    'golpe-pedra-1', 'golpe-pedra-2', 'golpe-pedra-3', 'golpe-vidro-1', 'golpe-vidro-2', 'golpe-vidro-3', 'golpe-lenho-1', 'golpe-lenho-2', 'golpe-lenho-3',
    'golpe-casca-1', 'golpe-casca-2', 'peso-1', 'peso-2', 'critico', 'ferida-1', 'ferida-2', 'ferida-3', 'ferida-grave', 'guarda-1', 'guarda-2', 'aparada', 'quebra',
    'fogo-explode', 'gelo-parte', 'agua-explode', 'vento-corta', 'terra-parte', 'luz-explode', 'toxina',
    'rugido-pedra', 'rugido-fera', 'rugido-lamina', 'rugido-fundo', 'queda-chefe', 'tesoura-1', 'tesoura-2', 'asas', 'petalas', 'raizes', 'impulso', 'chamado', 'carga'];
  const MUSIC = { explore: 'musica-masmorra', dark: 'musica-sombra', battle: 'musica-chefe', boss: 'musica-chefe' };
  // De que é feito quem apanha, e a voz de cada chefe.
  const BODY = { sentinela: 'pedra', ermitao: 'casca', cascudo: 'casca', regente: 'vidro', ceifeira: 'vidro', caracol: 'vidro', caramujo: 'vidro', cavaleiro: 'pedra', escudeiro: 'pedra', espinheiro: 'lenho', esporeira: 'lenho', tocoVivo: 'lenho', urutau: 'lenho', ourico: 'lenho', fagulha: 'lenho', cincerro: 'casca', fornalha: 'casca',
    javaliCasca: 'lenho', guardiaoPonte: 'lenho', cervalAntigo: 'lenho', vespaAmbar: 'vidro' };
  const VOICE = { vigia: ['rugido-pedra', .92], ermitao: ['rugido-pedra', 1.12], moreia: ['rugido-fundo', 1], ceifeira: ['rugido-lamina', 1.06], caracol: ['rugido-fundo', 1.18], cavaleiro: ['rugido-pedra', .8], urutau: ['rugido-fera', 1.34], fornalha: ['rugido-fundo', .82], sineiro: ['rugido-fundo', 1.36], regente: ['rugido-lamina', .84], cervalAntigo: ['rugido-fera', .92] };
  let started = false, amb = null, mood = null, foot = 0, last = { x: 0, y: 0, walk: 0 }, roomRef = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const sfx = () => E.buses.sfx;

  // As misturas em camadas têm o pico mais alto que as amostras antigas pediam: este ganho as põe à frente da trilha.
  const FRONT = 1.45, front = new Set(SET.slice(SET.indexOf('lamina-1')));
  /* Amostra com variação natural de altura e volume; devolve false se não existir. */
  function s(name, v = .5, o = {}) {
    if (!E.live) return false;
    return E.play(name, { v: v * rnd(.88, 1) * (front.has(name) ? FRONT : 1), rate: (o.rate ?? 1) * rnd(1 - (o.vary ?? .05), 1 + (o.vary ?? .05)), pan: o.pan ?? 0, at: o.at, dest: o.dest });
  }
  const now = () => E.ctx.currentTime;
  const thud = (f, v, d = .18, at = now()) => E.tone(sfx(), { f, end: f * .45, at, a: .002, d, v });
  const air = (f, to, v, d = .14, at = now(), pan = 0) => E.burst(sfx(), { at, type: 'bandpass', f, to, q: 1.3, a: .004, d, v, pan });

  /* Sino de torre: o zumbido uma oitava abaixo dura mais, a terça menor dá o tom triste e os parciais altos morrem no choque. */
  function sino(midi, v, len = 3, o = {}) {
    if (!E.live) return;
    const f = 440 * 2 ** ((midi - 69) / 12), at = o.at ?? now(), pan = o.pan ?? 0;
    for (const [m, lv, d] of [[.5, .55, 1.25], [1, 1, 1], [1.19, .55, .72], [1.5, .22, .5], [2, .62, .55], [2.52, .2, .32], [3.01, .16, .24], [4.17, .12, .14], [5.43, .08, .09]])
      E.tone(sfx(), { f: f * m, at, a: .003, d: len * d, v: v * lv, pan });
    E.burst(sfx(), { at, type: 'bandpass', f: f * 5, to: f * 2.4, q: 1, a: .001, d: .05, v: v * .8, pan });
  }
  // Coaxo: pancadinhas graves muito juntas, que incham e murcham, como o papo do sapo.
  function coaxo(v, n, f, at = now()) {
    if (!E.live) return;
    for (let i = 0; i < n; i++) { const k = Math.sin((i + .6) / n * Math.PI), t = at + i * .034; E.tone(sfx(), { type: 'triangle', f: f * (1 + k * .22), end: f * .7, at: t, a: .003, d: .045, v: v * (.35 + .65 * k) }); E.burst(sfx(), { at: t, type: 'bandpass', f: 520 + 260 * k, q: 4, a: .002, d: .028, v: v * .8 * k }); }
  }

  /* Variações numeradas (nome-1..n) sem repetir a última: a mesma pancada duas vezes seguidas soa falsa. */
  const used = {};
  function um(name, n, v, o) {
    let k = 1 + Math.floor(Math.random() * n);
    if (k === used[name] && n > 1) k = k % n + 1;
    used[name] = k; return s(name + '-' + k, v, o);
  }
  /* Golpes que chegam juntos dividem o volume: seis inimigos no mesmo giro não viram uma parede de ruído. */
  let crowd = { at: -1, n: 0 };
  function share() {
    const t = now(); crowd = t - crowd.at < .06 ? { at: crowd.at, n: crowd.n + 1 } : { at: t, n: 1 };
    return crowd.n > 3 ? 0 : 1 / (1 + (crowd.n - 1) * .8);
  }
  const roar = (who, v = .6, rate = 1, at) => { const [name, k] = VOICE[who] || VOICE.vigia; return s(name, v, { rate: k * rate, vary: .03, at }); };
  // Urutau: quatro assobios que descem, cada um mais grave que o anterior; q é a força e pan o lado de onde vem.
  function canto(tom = 0, q = 1, pan = 0) {
    [587, 523, 440, 392].forEach((f, i) => { const at = now() + i * .11, k = f * (tom ? .89 : 1) * (q < 1 ? .94 : 1); E.tone(sfx(), { f: k * 1.04, end: k * .93, at, a: .03, d: .24, v: .13 * q * (1 - i * .12), pan }); E.tone(sfx(), { f: k * 2.08, end: k * 1.86, at, a: .03, d: .16, v: .026 * q, pan }); });
    air(700, 420, .05 * q, .5, now(), pan);
  }
  // O elemento deixa a própria marca por cima do impacto.
  const MARK = {
    brasa: v => s('fogo-explode', .3 * v, { rate: 1.25 }), fire: v => s('fogo-explode', .34 * v, { rate: 1.15 }),
    gelo: v => s('gelo-parte', .4 * v, { rate: 1.12 }), water: v => s('agua-explode', .36 * v, { rate: 1.2 }),
    luz: v => s('luz-explode', .32 * v, { rate: 1.2 }), wind: v => s('vento-corta', .4 * v, { rate: 1.05 }), earth: v => s('terra-parte', .34 * v, { rate: 1.15 }),
  };

  /* Voz de cada arma (0.56): corta = passada da lâmina, pesa = golpe final, bate = o que soa por cima do impacto. */
  const passa = (v, rate, k) => um('lamina', 4, v, { rate: rate * (k ? 1.1 : 1), pan: k ? .12 : -.12 });
  const ARMA = {
    blade: { corta: k => passa(.46, .94, k), bate: v => E.bell(sfx(), 83, now(), .012 * v, 0, .3) },
    ironsword: { corta: k => { passa(.42, .8, k); air(700, 300, .06, .2); }, pesa: () => { s('lamina-pesada', .62, { rate: .84 }); um('peso', 2, .42, { rate: .92, at: now() + .08 }); }, bate: v => um('golpe-pedra', 3, .16 * v, { rate: 1.3 }) },
    runeblade: { corta: k => { passa(.42, 1.12, k); E.bell(sfx(), k ? 88 : 86, now(), .016, 0, .5); }, bate: (v, h) => { E.bell(sfx(), h ? 81 : 93, now(), .03 * v, 0, .8); } },
    thornSpear: { corta: k => { passa(.4, 1.18, k); air(1400, 3600, .04, .12); }, bate: v => um('golpe-lenho', 3, .2 * v, { rate: 1.35 }) },
    forestSpear: { corta: k => { passa(.4, 1.1, k); s('bolhas', .12, { rate: 1.6 }); }, bate: v => s('agua-explode', .2 * v, { rate: 1.45 }) },
    quebraCasco: { corta: k => { passa(.4, .72, k); air(420, 180, .09, .24); }, pesa: () => { s('lamina-pesada', .56, { rate: .74 }); s('terra-parte', .42, { rate: .86, at: now() + .08 }); um('peso', 2, .5, { rate: .8, at: now() + .08 }); }, bate: (v, h) => { um('golpe-pedra', 3, (h ? .42 : .26) * v, { rate: .86 }); if (h) s('casco-racha', .26 * v, { rate: .9 }); } },
    sabreMare: { corta: k => { passa(.36, 1.04, k); s('agua-explode', .13, { rate: 1.7 }); }, pesa: () => { s('lamina-pesada', .5, { rate: 1.05 }); s('agua-explode', .36, { rate: .95 }); }, bate: (v, h) => { s('agua-explode', (h ? .34 : .22) * v, { rate: h ? 1.05 : 1.35 }); s('bolhas', .16 * v, { rate: 1.3 }); } },
    laminaPetala: { corta: k => { s('tesoura-' + (k ? 2 : 1), .3, { rate: 1.35 }); s('petalas', .22, { rate: 1.2 }); }, pesa: () => { s('tesoura-2', .46, { rate: 1.05 }); s('petalas', .42); }, bate: v => s('petalas', .2 * v, { rate: 1.35 }) },
    espadaVitral: { corta: k => { passa(.38, 1.16, k); E.bell(sfx(), k ? 91 : 88, now(), .014, 0, .4); }, bate: (v, h, crit) => { um('golpe-vidro', 3, (h ? .36 : .24) * v, { rate: 1.12 }); if (crit) { s('quebra', .34 * v, { rate: 1.3 }); E.bell(sfx(), 95, now() + .03, .04 * v, 0, 1); } } },
    lancaRoseira: { corta: k => { passa(.42, .98, k); air(900, 2600, .06, .14); }, pesa: () => { s('lamina-pesada', .56, { rate: .94 }); s('raizes', .34, { rate: 1.15 }); }, bate: (v, h) => { um('golpe-lenho', 3, .22 * v, { rate: 1.05 }); if (h) s('petalas', .3 * v, { rate: .95 }); } },
    linguaBrasa: { corta: k => { passa(.38, 1.02, k); air(700, 2600, .08, .22); }, pesa: () => { s('lamina-pesada', .5, { rate: .96 }); s('fogo-explode', .28, { rate: 1.35 }); }, bate: (v, h) => { s('fogo-explode', (h ? .34 : .16) * v, { rate: h ? 1.15 : 1.6 }); air(500, 180, .05 * v, .3); } },
    vozSino: { corta: k => { passa(.4, .92, k); sino(k ? 71 : 69, .012, .7); }, pesa: () => { s('lamina-pesada', .52, { rate: .88 }); sino(50, .05, 2.2, { at: now() + .08 }); }, bate: (v, h) => { sino(h ? 57 : 66, (h ? .075 : .026) * v, h ? 2.4 : .9); if (h) um('golpe-pedra', 3, .2 * v, { rate: .8 }); } },
    penaLua: { corta: k => { air(1500, 4200, .05, .16); s('asas', .24, { rate: 1.45 }); passa(.24, 1.3, k); }, pesa: () => { s('asas', .44, { rate: 1.1 }); s('lamina-pesada', .4, { rate: 1.16 }); }, bate: (v, h) => { E.bell(sfx(), h ? 79 : 86, now(), .026 * v, 0, 1.1); if (h) E.bell(sfx(), 91, now() + .06, .02 * v, .2, 1.3); } },
  };

  /* ---------- Efeitos por evento ---------- */
  const ON = {
    forestBridgeCreak(ev){
      const v=ev.volume??.2,t=now();E.tone(sfx(),{type:'triangle',f:rnd(125,155),end:85,at:t,a:.018,d:.22,v:v*.13});E.burst(sfx(),{type:'bandpass',f:650,to:390,q:5,a:.025,d:.24,v:v*.18});E.tone(sfx(),{type:'sine',f:310,end:195,at:t+.035,a:.03,d:.16,v:v*.025});
    },
    forestFootstep(ev){
      const v=ev.volume??1,pan=ev.pan||0;
      if(ev.material==='water'){s('bolhas',.09*v,{rate:rnd(1.3,1.6),pan});E.burst(sfx(),{type:'lowpass',f:950,a:.002,d:.11,v:.055*v,pan});}
      else if(ev.material==='wood'){E.tone(sfx(),{type:'triangle',f:rnd(160,200),end:80,a:.002,d:.095,v:.065*v,pan});E.burst(sfx(),{type:'bandpass',f:720,q:1.5,a:.001,d:.045,v:.045*v,pan});}
      else {s('passo-'+(1+Math.floor(Math.random()*5)),(ev.material==='stone'?.16:.10)*v,{rate:ev.material==='stone'?rnd(.95,1.12):rnd(.75,.95),pan});if(ev.material==='stone')E.burst(sfx(),{type:'highpass',f:1600,a:.001,d:.025,v:.022*v,pan});}
    },
    swing(ev) {
      if (ARMA[ev.arma]?.corta) return ARMA[ev.arma].corta(ev.combo || 0);
      const k = ev.combo || 0;
      if (k === 2) { s('lamina-pesada', .55, { rate: 1.12 }); um('lamina', 4, .2, { rate: .8 }); }
      else um('lamina', 4, .46, { rate: k ? 1.12 : 1, pan: k ? .12 : -.12 });
    },
    // Pétala da Lâmina-Pétala que volta: um corte fino, quase só ar.
    burnTick() { s('fogo-explode', .16, { rate: 1.5 }); air(420, 160, .05, .3); },
    tollReturn(ev) { sino(57, .05 / (ev.n || 1), 1.8 / (ev.n || 1) + .5, { pan: ev.n > 1 ? .25 : -.25 }); },
    petalReturn() { um('lamina', 4, .2, { rate: 1.75 }); s('petalas', .2, { rate: 1.5 }); },
    heavy(ev) {
      if (ARMA[ev?.arma]?.pesa) return ARMA[ev.arma].pesa();
      s('lamina-pesada', .6); um('peso', 2, .3, { rate: 1.1, at: now() + .09 }); },
    // Passo-relâmpago: zunido que sobe ao sumir e um sino curto ao reaparecer.
    dashAttack() { air(900, 5200, .07, .1); s('magia', .18, { rate: 1.7 }); },
    dashArrive() { air(5200, 1200, .05, .12); E.bell(sfx(), 86, now(), .025, 0, .6); },
    roll() { s('rolar', .32, { rate: 1.1 }); air(500, 1600, .05, .22); },
    guardUp() { s('trava', .12, { rate: 1.4 }); },
    block(ev) {
      um('guarda', 2, ev.heavy ? .62 : .5); if (ev.heavy) um('peso', 2, .35);
      if (ev.timed) { s('aparada', .3, { rate: 1.12 }); K.dip(.6, .08); }
    },
    guardBreak() { s('quebra', .62); um('guarda', 2, .4, { rate: .72 }); K.dip(.4, .2); },
    wallSlam() { um('golpe-pedra', 3, .5, { rate: .85 }); um('peso', 2, .4); },
    // Queda: joelhos no chão e, depois, a luz levando o corpo (sinos descendo devagar).
    heroKneel() { thud(52, .2, .32); s('rolar', .16, { rate: .62 }); },
    heroFade() {
      const t = now();
      s('magia', .2, { rate: .55 }); air(700, 4800, .04, 1.1);
      E.bell(sfx(), 81, t + .05, .03, 0, 1.6); E.bell(sfx(), 76, t + .3, .026, 0, 1.8); E.bell(sfx(), 69, t + .6, .022, 0, 2.4);
    },
    waveHit() { s('agua-explode', .5); s('bolhas', .22, { rate: .8 }); },
    bolt() { s('impulso', .4, { rate: 1.35 }); s('bolhas', .24, { rate: 1.5 }); },
    // Na batalha por turnos é o bônus do tempo certo: só o brilho, porque o impacto já soou.
    parry(ev) {
      if (ev.battle) { E.bell(sfx(), 93, now() + .02, .05, 0, 1.4); E.bell(sfx(), 100, now() + .07, .03, .2, 1.1); return; }
      s('aparada', .7); E.bell(sfx(), 93, now() + .02, .05, 0, 1.4); K.dip(.4, .14);
    },
    enemyHit(ev) {
      const v = share(); if (!v) return;
      const body = BODY[ev.enemy] || 'carne', pan = Math.max(-.3, Math.min(.3, (ev.dir?.x || 0) * .25)), heavy = ev.heavy;
      um('golpe-' + body, { carne: 4, casca: 2 }[body] || 3, (heavy ? .66 : .52) * v, { rate: heavy ? .9 : 1.04, pan, vary: .07 });
      if (heavy) um('peso', 2, (ev.joint ? .62 : .44) * v, { rate: ev.joint ? .9 : 1.05 });
      if (ev.crit) { s('critico', .5 * v); K.dip(.45, .12); } else if (ev.joint) K.dip(.4, .22); else K.dip(heavy ? .5 : .68, .06);
      if (!ev.joint) MARK[ev.element]?.(v);
      ARMA[ev.arma]?.bate?.(v, heavy, ev.crit);
      if (ev.enemy === 'cincerro') sino(pick([64, 67, 71]), .045 * v, .9, { pan });
      if (ev.enemy === 'eco' && Math.random() < .5) s('eco-dor', .22, { rate: 1.15 });
      if (ev.enemy === 'larva' || ev.enemy === 'ninho') s('larva', .25, { rate: 1.2 });
    },
    enemyDied(ev) {
      const t = ev.enemy; if (ev.battle && VOICE[t]) return; // a queda do mini-chefe tem som próprio
      if (BODY[t] === 'lenho') { um('golpe-lenho', 3, .5, { rate: .75 }); um('peso', 2, .3, { rate: 1.2 }); }
      else if (BODY[t] === 'vidro') s('quebra', .35, { rate: 1.25 });
      if (t === 'eco') s('morte-eco', .38, { rate: 1.1 });
      else if (t === 'sentinela' || t === 'cascudo') { s('casco-racha', .45, { rate: .9 }); thud(60, .2, .4); }
      else if (t === 'mariposa') { s('mariposa-morte', .4); air(3000, 900, .05, .3); }
      else if (t === 'larva') s('larva', .28, { rate: .8 });
      else if (t === 'ninho') { s('ninho-morte', .5, { rate: .8 }); thud(48, .25, .5); }
      setTimeout(() => s('bolhas', .1, { rate: .7 }), 260);
    },
    heroHurt(ev) {
      const strong = ev.heavy || ev.damage >= 20;
      if (strong) s('ferida-grave', .72); um('ferida', 3, strong ? .4 : .62);
      if (ev.battle && ev.heavy) ({ ermitao: () => s('terra-parte', .4), moreia: () => s('agua-explode', .4), ceifeira: () => s('quebra', .3, { rate: 1.2 }), caracol: () => { s('terra-parte', .34); s('quebra', .34); }, cavaleiro: () => { s('terra-parte', .32); um('lamina', 4, .3, { rate: .8 }); }, urutau: () => { s('asas', .4, { rate: .9 }); s('vento-corta', .34); }, fornalha: () => s('fogo-explode', .4, { rate: .9 }), sineiro: () => { sino(45, .06, 1.8); s('agua-explode', .34, { rate: .85 }); } })[ev.enemy]?.();
      K.dip(strong ? .3 : .5, strong ? .26 : .14);
    },
    heroDied() { s('ferida-grave', .8, { rate: .8 }); s('dano-heroi', .4, { rate: .7 }); setMood(null); },
    shot(ev) {
      if (ev.skin === 'forestEmber') { s('fogo-explode', .2, { rate: 1.7 }); air(900, 300, .06, .16); return; }
      if (ev.skin === 'forestToll') { sino(74, .03, .8); sino(77, .02, .6, { at: now() + .07 }); return; }
      if (ev.skin === 'forestQuill') { um('lamina', 4, .3, { rate: 1.6 }); s('petalas', .3, { rate: 1.2 }); return; }
      s('disparo', .28, { rate: ev.skin === 'spore' ? .73 : 1.1 });
      if (ev.skin === 'spore') s('toxina', .34);
      if (ev.skin === 'glass') E.bell(sfx(), 84, now(), .06, 0, .5);
    },
    potion() { s('tonico', .45); setTimeout(() => s('bolhas', .3), 180); },
    brewed(ev) { s('magia', .26, { rate: ev.id === 'dawnEssence' ? 1.05 : 1.45 }); for (let i = 0; i < (ev.id === 'dawnEssence' ? 5 : 3); i++) E.bell(sfx(), 76 + [0, 4, 7, 12, 16][i], now() + i * .07, .026, 0, 1.2); },
    healed() { s('magia', .22, { rate: 1.3 }); E.bell(sfx(), 84, now(), .03, 0, 1.6); },
    coin() { s(pick(['moeda', 'moedas']), .28, { rate: rnd(.95, 1.15) }); },
    pickup(ev) { s(ev.rarity === 'Raro' ? 'gema' : 'trava', ev.rarity === 'Raro' ? .4 : .25); if (ev.rarity === 'Raro') s('vinheta-curta', .25); },
    denied() { s('ui-negado', .25); },
    chestAppeared() { s('selo', .3, { rate: 1.2 }); E.bell(sfx(), 81, now() + .1, .035, 0, 2); },
    chestOpened() { s('bau', .45); setTimeout(() => s('vinheta-curta', .32), 240); },
    potBroken() { s('casca', .45, { rate: rnd(.8, 1.1) }); },
    doorsLock() { s('porta-fecha', .45, { rate: .85 }); setTimeout(() => s('corrente', .35, { rate: .9 }), 120); },
    roomCleared() { s('porta-abre', .4, { rate: .9 }); s('selo', .35); setTimeout(() => s('vinheta-objetivo', .3), 250); },
    skillSwap(ev) { s('trava', .3, { rate: ev.skill === 'frost' ? 1.35 : 1.1 }); E.bell(sfx(), ev.skill === 'frost' ? 88 : 81, now(), .03, 0, .9); },
    skillStart(ev) { if (ev.skill === 'frost') air(5000, 9000, .04, .3); else air(600, 1800, .06, .25); },
    skillRelease(ev) {
      if (ev.skill === 'whirlwind') { s('fogo-explode', .55); s('giro-brasa', .34); s('lamina-pesada', .4, { rate: .9 }); }
      else { s('gelo-parte', .5); s('sopro-gelo', .36, { rate: 1.3 }); air(7000, 2500, .07, .6); }
      K.dip(.55, .16);
    },
    specialReady() { E.bell(sfx(), 88, now(), .04, 0, 2); E.bell(sfx(), 93, now() + .1, .035, 0, 2.4); },
    specialStart() { air(300, 3000, .08, .65); E.tone(sfx(), { f: 110, end: 440, at: now(), a: .3, d: .6, v: .06, type: 'sawtooth' }); },
    specialRelease() {
      const t=now();
      s('alvorada',.5);
      s('luz-explode',.78,{rate:.94});
      K.dip(.3,.4);
      air(3200,380,.17,.43,t+.035);
      air(1800,300,.08,.46,t+.14,-.52);
      air(2100,370,.09,.48,t+.2,.52);
      [62,74,81,86].forEach((note,i)=>E.bell(sfx(),note,t+i*.075,.062-i*.009,i%2?.5:-.5,1.7));
    },
    // Companheiro: cada elemento tem o próprio golpe; o apoio sobe em sinos.
    petStrike(ev) {
      const el = ev.element;
      if (el === 'fire') { s('impulso', .36, { rate: 1.2 }); s('acender', .3, { rate: 1.35 }); }
      else if (el === 'water') { s('impulso', .3, { rate: 1.4 }); s('bolhas', .32, { rate: 1.6 }); }
      else if (el === 'wind') s('vento-corta', .42, { rate: 1.1 });
      else { um('golpe-pedra', 3, .42); s('impulso', .3); }
    },
    petWindup(ev) { // juntando força: um sopro que sobe até o disparo
      const [a, b] = { fire: [200, 1300], water: [500, 2600], wind: [700, 4200], earth: [90, 420] }[ev.element];
      air(a, b, .05, .5); if (ev.element === 'earth') s('casco-rola', .2, { rate: .7 }); else if (ev.element === 'water') s('bolhas', .16, { rate: 1.1 });
    },
    strikeBurst(ev) { // o estouro de cada elemento; no golpe conjunto, com um peso grave e um acorde
      const q = ev.joint ? 1.5 : ev.big ? 1 : .7, el = ev.element;
      if (el === 'fire') s('fogo-explode', .46 * q, { rate: ev.joint ? .85 : 1.1 });
      else if (el === 'water') { s('agua-explode', .4 * q, { rate: ev.joint ? .9 : 1.15 }); s('gelo-parte', .26 * q, { rate: 1.2 }); }
      else if (el === 'wind') { s('vento-corta', .5 * q, { rate: ev.joint ? .85 : 1 }); air(6200, 900, .08 * q, .32); }
      else s('terra-parte', .48 * q, { rate: ev.joint ? .88 : 1.1 });
      if (ev.joint) { um('peso', 2, .7, { rate: .85 }); K.dip(.25, .5); const b = { fire: 50, water: 57, wind: 62, earth: 45 }[el]; [0, 7, 12, 19, 24].forEach((n, i) => E.bell(sfx(), b + n + 12, now() + .05 + i * .03, .05, i % 2 ? .5 : -.5, 2.4)); }
    },
    rumble() { s('casco-rola', .3, { rate: .5 }); s('terra-parte', .4, { rate: .75 }); },
    jointStart(ev) { s('carga', .5, { rate: 1.3 }); K.dip(.5, .5); s('magia', .34, { rate: .85 }); const b = { fire: 62, water: 69, wind: 74, earth: 57 }[ev.element]; [0, 7, 12, 16, 19].forEach((n, i) => E.bell(sfx(), b + n, now() + i * .08, .06, i % 2 ? .4 : -.4, 1.6)); },
    petAid(ev) {
      const base = { fire: 67, water: 72, wind: 76, earth: 64 }[ev.element] || 70;
      s('magia', .22, { rate: 1.15 });
      [0, 4, 7, 12].forEach((n, i) => E.bell(sfx(), base + n, now() + .1 + i * .09, .045, i % 2 ? .3 : -.3, 1.3));
    },
    interrupt() { s('quebra', .6); s('atordoa', .3); K.dip(.4, .2); },
    burn() { if (Math.random() < .35) s('acender', .12, { rate: 1.6 }); },
    // Bestiário
    pincer() { s('pinca', .45); },
    shellTuck() { s('casco-bloqueio', .2, { rate: .6 }); },
    shellRoll() { s('casco-rola', .5, { rate: .9 }); setTimeout(() => s('casco-rola', .4, { rate: .95 }), 600); },
    shellCrash() { s('terra-parte', .55); s('atordoa', .24, { rate: .8 }); },
    shellBlock() { um('golpe-casca', 2, .4, { rate: 1.15 }); s('casco-bloqueio', .24, { rate: rnd(1.05, 1.25) }); },
    shellBreak(ev) { if (ev.battle) { um('golpe-vidro', 3, .4, { rate: 1.2 }); E.bell(sfx(), 88, now() + .02, .04, 0, .8); } else { s('quebra', .55); s('casco-racha', .3); } },
    mothScreech() { s('mariposa-grito', .3, { rate: rnd(1.05, 1.3) }); },
    mothBurn() { s('acender', .25, { rate: 1.3 }); },
    nestPulse() { s('ninho-pulso', .35, { rate: .9 }); },
    larvaBorn() { s('larva-nasce', .35); },
    // Capítulo
    roomEnter(ev) { if (ev.first) s('vinheta-local', .22); setTimeout(() => { if (roomRef !== ev.room) roomAmbience(ev.room); }, 50); },
    brazierLit() { s('acender', .5); E.bell(sfx(), 76, now() + .1, .03, 0, 2.2); },
    sealOpen() { s('selo', .5); s('porta-abre', .35); setTimeout(() => s('vinheta-objetivo', .3), 300); },
    jumpStart() { air(520,1450,.065,.18); },
    jumpLand() { thud(87,.11,.17); },
    platformLand() { thud(108,.08,.12); E.bell(sfx(),72,now(),.038,0,.46); },
    gardenSecret() { E.bell(sfx(),77,now(),.1,0,.55); E.bell(sfx(),86,now()+.15,.075,0,.84); },
    gardenSplash() { s('bolhas',.35,{rate:1.2}); air(430,800,.05,.26); },
    gardenWarning() { E.bell(sfx(),75,now(),.07,0,.7); },
    forestSluiceStart() {
      s('corrente',.4,{rate:.65});s('impacto-pedra',.28,{rate:.65});
      thud(72,.14,.65);air(350,110,.09,.8);
    },
    forestSluiceFlow(ev) {
      const k=ev.strength??1;
      s('corrente',.09,{rate:.85+k*.4});
      E.burst(sfx(),{type:'lowpass',f:1000+k*900,to:450,a:.08,d:.45,v:.045+k*.03});
    },
    forestSluiceStop() {
      thud(94,.12,.3);s('porta-abre',.18,{rate:.75});
      for(const [i,n]of [72,79,84].entries())E.bell(sfx(),n,now()+i*.13,.045,0,1.1);
    },
    gardenPlate() { E.bell(sfx(),79,now(),.09,0,1); E.bell(sfx(),86,now()+.1,.065,0,.8); },
    lightTurn(ev) { s('impacto-pedra', .16, { rate: ev.prism ? 1.55 : 1.25 }); E.bell(sfx(), ev.prism ? 84 : 74, now() + .05, .03, 0, .5); },
    lightTarget() { E.bell(sfx(), 81, now(), .06, 0, 1.2); E.bell(sfx(), 88, now() + .08, .045, 0, 1); },
    trapArm() { s('corrente', .12, { rate: 1.6 }); },
    trapStrike() { s('lancas', .32, { rate: rnd(.95, 1.1) }); },
    tideRise() { s('bolhas', .3, { rate: .6 }); air(200, 900, .05, 1.6); },
    tideFall() { air(900, 300, .04, 1.4); },
    campRest() { s('fogo-explode', .2, { rate: .8 }); s('magia', .3, { rate: .8 }); E.bell(sfx(), 74, now(), .04, 0, 2.6); E.bell(sfx(), 81, now() + .16, .03, 0, 2.8); },
    fountain() { s('magia', .4, { rate: .9 }); s('bolhas', .35); E.bell(sfx(), 79, now(), .04, 0, 2.6); E.bell(sfx(), 86, now() + .14, .03, 0, 2.6); },
    battleStart() { s('chamado', .72); K.dip(.4, .9); },
    battleCast(ev) { s('carga', .42, { rate: .95 }); if (foe) roar(foe, .26, 1.18, now() + .1); },
    battleRelease() { if (foe) roar(foe, .46, 1.08); s('impulso', .45); },
    battleBoost(ev) { const n = ev.level || 1; s('impulso', .2 + n * .08, { rate: 1.1 + n * .12 }); E.bell(sfx(), 76 + n * 5, now(), .045, 0, .8); },
    battleEarly() { E.tone(sfx(), { type: 'triangle', f: 210, end: 150, a: .003, d: .1, v: .06 }); },
    battleEnd() { foe = null; setTimeout(() => { if (roomRef && !roomRef.boss) setMood(calmMood(roomRef)); }, 1400); },
    foeCue(ev) {
      ({
        glide: () => s('asas', .34), draw: () => { um('lamina', 4, .3, { rate: .7 }); E.bell(sfx(), 90, now() + .05, .03, 0, .7); },
        cut: () => s('tesoura-1', .56), cut2: () => s('tesoura-2', .62), crouch: () => { s('raizes', .22, { rate: 1.3 }); s('carga', .22, { rate: 1.6 }); },
        leap: () => { s('impulso', .5, { rate: 1.1 }); s('asas', .4, { rate: 1.2 }); }, dive: () => { air(4200, 500, .1, .26); s('lamina-pesada', .42, { rate: .9 }); },
        petals: () => s('petalas', .5), volley: () => um('lamina', 4, .34, { rate: 1.3 }), grow: () => s('raizes', .5), bloom: () => { s('petalas', .46, { rate: .85 }); s('magia', .24, { rate: .8 }); },
        // A guarda dos mini-chefes: patas, asas, terra, bolha, folhas e lança.
        scuttle: () => { for (let i = 0; i < 4; i++) um('golpe-pedra', 3, .1, { rate: 1.9, at: now() + i * .05 }); }, snapclaw: () => { s('pinca', .6); um('lamina', 4, .3, { rate: 1.3 }); }, stomp: () => { um('peso', 2, .5, { rate: .95 }); s('terra-parte', .24, { rate: 1.2 }); },
        flutter: () => { s('asas', .3, { rate: 1.5 }); setTimeout(() => s('asas', .24, { rate: 1.6 }), 170); }, wingdust: () => { s('asas', .4, { rate: 1.25 }); for (let i = 0; i < 3; i++) E.bell(sfx(), 94 + i * 3, now() + .1 + i * .05, .018, rnd(-.4, .4), .6); },
        paw: () => { s('raizes', .24, { rate: 1.5 }); setTimeout(() => s('raizes', .22, { rate: 1.6 }), 150); }, trot: () => { for (let i = 0; i < 6; i++) um('peso', 2, .13, { rate: 1.7, at: now() + i * .075 }); }, skid: () => { s('terra-parte', .34, { rate: 1.4 }); air(1400, 400, .1, .24); },
        puff: () => { s('toxina', .3, { rate: 1.1 }); air(500, 180, .13, .34); }, spintop: () => { s('casco-rola', .5, { rate: 1.5 }); s('golpe-vidro-2', .14, { rate: 1.6 }); }, bubble: () => { s('bolhas', .34, { rate: .6 }); air(220, 620, .06, .5); }, pop: () => { s('bolhas', .4, { rate: 1.8 }); s('agua-explode', .34, { rate: 1.3 }); um('golpe-vidro', 3, .2, { rate: 1.5 }); },
        leaves: () => { s('petalas', .5, { rate: .75 }); air(2600, 1500, .07, .4); }, dig: () => { s('terra-parte', .3, { rate: 1.5 }); s('raizes', .3, { rate: 1.3 }); }, leafburst: () => { s('petalas', .6, { rate: .7 }); s('terra-parte', .4, { rate: 1.1 }); s('impulso', .34, { rate: 1.2 }); },
        quills: () => { um('lamina', 4, .34, { rate: 1.6 }); s('petalas', .4, { rate: 1.2 }); air(900, 3800, .12, .2); }, quillhit: () => { for (let i = 0; i < 4; i++) um('golpe-lenho', 3, .15, { rate: 1.7, at: now() + i * .025 }); }, march: () => { for (let i = 0; i < 4; i++) um('golpe-pedra', 3, .12, { rate: .9, at: now() + i * .13 }); },
        stab: () => { um('lamina', 4, .42, { rate: 1.15 }); air(3800, 1200, .1, .08); },
        // Caracol-Vitral: vidro que fecha, casca que rola, mosto e luz.
        shut: () => { s('casca', .5, { rate: .85 }); s('trava', .3, { rate: .7 }); }, rev: () => { s('casco-rola', .5, { rate: 1.25 }); s('carga', .3, { rate: 1.3 }); }, roll: () => { s('casco-rola', .62, { rate: .95 }); s('impulso', .5, { rate: .9 }); },
        bounce: () => { s('impulso', .36, { rate: 1.3 }); um('golpe-vidro', 3, .3); }, spit: () => { s('bolhas', .4, { rate: 1.5 }); s('impulso', .34, { rate: 1.3 }); }, gulp: () => s('bolhas', .4, { rate: .8 }),
        // Cavaleiro Roseira: aço pesado, raízes e a rosa que se abre.
        lower: () => { um('golpe-pedra', 3, .24, { rate: .7 }); s('raizes', .3, { rate: 1.2 }); }, gallop: () => { s('impulso', .56, { rate: .8 }); for (let i = 0; i < 4; i++) um('peso', 2, .16 + i * .05, { rate: 1.3, at: now() + i * .1 }); }, pierce: () => s('lamina-pesada', .5, { rate: 1.15 }), sweep: () => { s('lamina-pesada', .56, { rate: .82 }); air(3200, 420, .1, .3); },
        vines: () => s('raizes', .5, { rate: 1.1 }), whip: () => { air(5200, 900, .12, .1); um('lamina', 4, .32, { rate: 1.45 }); s('raizes', .2, { rate: 1.6 }); }, crack: () => { s('terra-parte', .5, { rate: .9 }); s('raizes', .44, { rate: .8 }); }, thorn: () => { s('raizes', .4, { rate: 1.4 }); um('golpe-lenho', 3, .3, { rate: 1.1 }); },
        cage: () => { s('raizes', .56, { rate: .7 }); s('carga', .4, { rate: .8 }); }, rosebloom: () => { s('petalas', .56, { rate: .8 }); s('luz-explode', .34, { rate: .9 }); }, oath: () => { s('chamado', .5, { rate: .8 }); um('peso', 2, .4, { rate: .7 }); },
        // Mãe-da-Lua: penas, garras e o canto do urutau, uma escala triste que desce e volta mais baixa da mata.
        hunch: () => { s('raizes', .2, { rate: 1.5 }); s('petalas', .24, { rate: .8 }); }, swoop: () => { s('asas', .56, { rate: .8 }); air(900, 260, .14, .42); }, claws: () => { um('lamina', 4, .42, { rate: 1.2 }); s('tesoura-2', .34, { rate: .9 }); }, wing: () => { s('asas', .6, { rate: .7 }); s('vento-corta', .46, { rate: .85 }); },
        inhale: () => air(300, 1100, .07, .5), moan: () => canto(0), moan2: () => canto(1), echo: () => canto(0, .5, -.5), soar: () => { s('asas', .6, { rate: .75 }); setTimeout(() => s('asas', .34, { rate: .8 }), 260); }, hush: () => { K.dip(.35, 1.2); air(260, 120, .1, 1.1); },
        feathers: () => { um('lamina', 4, .26, { rate: 1.6 }); s('petalas', .4, { rate: 1.3 }); }, crackle: () => { s('casco-racha', .4, { rate: .7 }); s('carga', .3, { rate: .8 }); },
        beam: () => { s('magia', .36, { rate: 1.1 }); E.bell(sfx(), 84, now(), .05, 0, 1); }, spiral: () => { s('luz-explode', .26, { rate: .7 }); s('carga', .4, { rate: .9 }); }, burst: () => { s('quebra', .55, { rate: .95 }); s('vento-corta', .4); },
        // Serpente-Fornalha: brasa que corre, olhos que se abrem e a luz engolida.
        emberSink: () => { air(700, 160, .12, .4); s('raizes', .22, { rate: .8 }); }, emberRun: () => { air(240, 900, .1, .62); for (let i = 0; i < 6; i++) um('golpe-lenho', 3, .08, { rate: 1.6 + i * .06, at: now() + i * .09 }); }, emberRise: () => { s('fogo-explode', .36, { rate: .95 }); air(200, 1300, .09, .3); },
        emberBite: () => { s('pinca', .5, { rate: .8 }); s('fogo-explode', .3, { rate: 1.3 }); }, emberTail: () => { s('lamina-pesada', .46, { rate: .76 }); air(1800, 260, .13, .32); },
        eyesOpen: () => { for (let i = 0; i < 5; i++) E.bell(sfx(), 62 + [0, 3, 6, 9, 12][i], now() + i * .09, .03, rnd(-.4, .4), .9); s('carga', .24, { rate: .7 }); }, eyeFly: () => { E.bell(sfx(), 74, now(), .03, rnd(-.4, .4), .6); air(500, 1500, .05, .3); }, eyeDart: () => { air(2600, 500, .08, .16); s('fogo-explode', .22, { rate: 1.5, at: now() + .15 }); },
        emberBreath: () => { s('carga', .34, { rate: .75 }); air(180, 1100, .14, .55); }, ringTight: () => { s('fogo-explode', .3, { rate: 1.2 }); s('raizes', .3, { rate: .75 }); }, emberBurst: () => { s('fogo-explode', .62, { rate: .8 }); um('peso', 2, .5, { rate: .8 }); K.dip(.5, .3); },
        // Sapo-Sineiro e Cincerro: papo, língua, água e bronze. As horas soam sempre na mesma nota; quem conta é o ouvido.
        croak: () => coaxo(.17, 8, 96), croakLong: () => { coaxo(.22, 17, 72); air(160, 90, .06, .6); },
        toll: () => sino(50, .085, 2.6), tollBig: () => { sino(43, .13, 3.6); thud(52, .26, .4); K.dip(.5, .3); }, tollHuge: () => { sino(38, .17, 5); sino(50, .05, 3, { at: now() + .05 }); um('peso', 2, .5, { rate: .75 }); K.dip(.35, .7); },
        hour0: () => sino(50, .075, 2.2), hour1: () => sino(50, .085, 2.3), hour2: () => sino(50, .095, 2.4), hour3: () => sino(50, .105, 2.5),
        ropeOut: () => { s('bolhas', .3, { rate: 1.5 }); air(700, 3200, .12, .16); }, ropeCoil: () => { s('raizes', .34, { rate: 1.5 }); s('bolhas', .3, { rate: 1.1 }); }, ropePull: () => { air(2800, 500, .12, .24); um('peso', 2, .34, { rate: 1.2 }); },
        frogLeap: () => { s('impulso', .44, { rate: .85 }); s('agua-explode', .36, { rate: 1.15 }); }, frogLand: () => { s('agua-explode', .6, { rate: .75 }); um('peso', 2, .56, { rate: .78 }); K.dip(.5, .22); }, frogStep: () => { um('peso', 2, .2, { rate: 1.1 }); s('bolhas', .14, { rate: 1.2 }); },
        ghostBells: () => { for (let i = 0; i < 5; i++) sino(74 + [0, 3, 1, 5, 2][i], .018, .5, { at: now() + i * .075, pan: rnd(-.5, .5) }); air(300, 700, .05, .5); },
        ghostToll0: () => sino(64, .05, 1.4, { pan: -.35 }), ghostToll1: () => sino(61, .055, 1.5, { pan: .35 }), ghostToll2: () => sino(57, .065, 1.8),
        count1: () => sino(62, .05, 1), count2: () => sino(65, .05, 1), count3: () => sino(67, .055, 1.1), count4: () => sino(70, .055, 1.2), count5: () => sino(74, .06, 1.4),
        ding0: () => sino(69, .04, .8, { pan: -.2 }), ding1: () => sino(72, .042, .8, { pan: .2 }), ding2: () => sino(76, .046, 1.1), bonk: () => { sino(47, .09, 1.6); um('golpe-casca', 2, .4, { rate: .8 }); },
        lightDrink: () => { K.dip(.3, 1.5); air(1600, 140, .12, .95); s('magia', .28, { rate: .55 }); }, lightGulp: () => { s('bolhas', .34, { rate: .5 }); thud(48, .3, .5); },
        emberHop: () => { um('golpe-lenho', 3, .2, { rate: 1.45 }); air(800, 300, .04, .1); }, emberPop: () => { s('fogo-explode', .26, { rate: 1.55 }); um('golpe-lenho', 3, .16, { rate: 1.2 }); }, emberSpit: () => { s('disparo', .2, { rate: .8 }); air(1200, 400, .06, .14); },
      })[ev.id]?.();
    },
    bossIntro(ev) {
      foe = ev.enemy || (ev.garden ? 'regente' : 'vigia');
      setMood(ev.battle ? 'battle' : 'boss');
      if (!ev.battle) s('chamado', .66);
      roar(foe, .62, 1, now() + (ev.battle ? .75 : .55));
    },
    // Fúria: a voz do chefe, o peso, e a trilha cede um instante.
    bossPhase(ev) {
      um('peso', 2, .55, { rate: .85 }); roar(ev.enemy, .7, ev.phase >= 3 ? .88 : .96, now() + .08);
      if (ev.garden || ['ceifeira', 'caracol', 'cavaleiro'].includes(ev.enemy)) s('quebra', .3, { rate: 1.2 });
      K.dip(.3, .7);
    },
    ringWave() { s('selo', .3, { rate: .7 }); thud(65, .2, .5); air(400, 120, .08, .7); },
    summon() { s('eco-ataque', .35, { rate: .8 }); },
    // Postura partida: a guarda estala e o ar some por um instante.
    postureBreak(ev) { s('casco-racha', .5, { rate: ev.boss ? .8 : 1.05 }); um('guarda', 2, .4, { rate: .7 }); E.bell(sfx(), 74, now() + .03, .05, 0, 1.2); K.dip(.4, .18); },
    fuseLit() { s('carga', .36, { rate: 1.3 }); air(600, 3400, .05, .9); },
    fuseBurst() { s('luz-explode', .5, { rate: .8 }); thud(50, .3, .5); K.dip(.5, .16); },
    // Emboscada: um sopro grave antes de o chão se abrir.
    ambush() { s('chamado', .26, { rate: 1.3 }); thud(46, .22, .7); air(260, 90, .08, .8); },
    markHeal() { s('magia', .2, { rate: .7 }); E.bell(sfx(), 70, now(), .03, 0, .9); },
    // A sombra de Aurora: a mesma magia, tocada ao contrário do que ela costuma soar.
    shadowWake() { s('eco-ataque', .4, { rate: .6 }); s('magia', .26, { rate: .5 }); thud(44, .28, .9); },
    shadowFell() { s('morte-eco', .44, { rate: .8 }); E.bell(sfx(), 69, now() + .15, .035, 0, 2); E.bell(sfx(), 76, now() + .4, .03, 0, 2.2); },
    bossDown(ev) { setMood(null); s('queda-chefe', .7); roar(ev.enemy, .5, .7); setTimeout(() => s('vinheta-eclosao', .5), ev.battle ? 1700 : 1300); },
    eggFound() { setTimeout(() => s('gema', .45), 1400); },
    portalOpen() { s('portal', .45, { rate: 1.1 }); },
    chapterDone() { s('vinheta-sucesso', .45); setTimeout(() => setMood('explore'), 4000); },
  };

  /* ---------- Trilha ---------- */
  let foe = null;   // chefe da vez, para dar voz às conjurações
  const calmMood = room => (room.theme === 'lantern' || room.theme === 'mirror') && !room.cleared ? 'dark' : 'explore';
  function setMood(next) {
    if (mood === next) return;
    mood = next;
    if (!next) { K.stopMusic(2.2); return; }
    const war = next === 'battle' || next === 'boss';
    K.startMusic(war ? .6 : 3, MUSIC[next], war ? -1 : 8, .7);
  }

  /* ---------- Ambiente por sala ---------- */
  function roomAmbience(room, fighting) {
    if (!E.live || !room) return;
    roomRef = room;
    const theme = room.theme || 'archive';
    if (!amb) {
      const bus = E.gainNode(0);
      bus.connect(E.buses.amb);
      E.ramp(bus.gain, 1, now() + 2);
      amb = { bus, layers: {}, drip: 0, fireGain: E.gainNode(0) };
      amb.fireGain.connect(bus);
      // Ar da caverna gravado (laço de 40 s; entra quando o arquivo chega) e um grave sintetizado por baixo.
      const hum = E.noise(true), lp = E.filter('lowpass', 140, .7), hg = E.gainNode(.05);
      hum.connect(lp).connect(hg).connect(bus); hum.start();
      amb.hum = hum;
      // Água corrente (sala da maré) e fogo (braseiros) ficam prontos com volume zero.
      const water = E.noise(true), bp = E.filter('bandpass', 900, .6), wg = E.gainNode(0), lfo = E.ctx.createOscillator(), lg = E.gainNode(300);
      lfo.frequency.value = .23; lfo.connect(lg).connect(bp.frequency); lfo.start();
      water.connect(bp).connect(wg).connect(bus); water.start();
      amb.layers.water = wg; amb.water = water; amb.lfo = lfo;
    }
    const wet = theme === 'tide' || theme === 'cistern' || theme === 'deep' ? .1 : theme === 'dew' ? .065 : theme === 'coral' ? .035 : 0;
    amb.layers.water.gain.setTargetAtTime(wet, now(), 1.2);
    amb.dark = theme === 'lantern' || theme === 'mirror';
    setMood(fighting ? 'battle' : room.boss && !room.cleared ? 'boss' : calmMood(room));
    // A trilha da luta vem antes da luta: decodificar a música leva mais que um instante.
    if (room.miniboss ? !room.minibossDone : room.boss && !room.cleared) K.loadSet([MUSIC.boss]);
  }
  function drip() {
    if (!amb || !E.live) return;
    // Gota: tom curto que cai de altura, com o reverb da câmara.
    const f = rnd(1300, 2600), t = now(), pan = rnd(-.7, .7);
    E.tone(E.buses.amb, { f, end: f * .55, at: t, a: .001, d: .09, v: rnd(.012, .03), pan });
    if (Math.random() < .4) E.tone(E.buses.amb, { f: f * 1.5, end: f * .9, at: t + .05, a: .001, d: .05, v: .008, pan });
  }

  /* ---------- Por quadro: passos, fogo dos braseiros e gotas ---------- */
  function frame(world, dt) {
    if (!started || !world || !E.live) return;
    const h = world.hero;
    if (world.room !== roomRef) roomAmbience(world.room, !!world.battle);
    if (!world.room.forest && !world.room.mata && h.state === 'move' && h.moving) {
      last.walk += Math.hypot(h.x - last.x, h.y - last.y);
      if (last.walk > (h.running ? 15 : 19)) {
        last.walk = 0;
        const wet = world.tide?.wet?.(h.x, h.y);
        if (wet) { s('bolhas', .1, { rate: rnd(1.3, 1.6) }); E.burst(sfx(), { type: 'lowpass', f: 900, a: .003, d: .1, v: .05 }); }
        else s('passo-' + (1 + Math.floor(Math.random() * 5)), h.running ? .2 : .15, { rate: rnd(.85, 1.05), pan: (foot ^= 1) ? -.05 : .05 });
      }
    }
    last.x = h.x; last.y = h.y;
    if (amb) {
      // Fogo: soma dos braseiros acesos, mais alto perto de Aurora.
      let fire = 0;
      for (const p of world.room.props) if ((p.kind === 'brazier' && p.lit !== false) || p.kind === 'hallFogueira') fire += Math.max(0, 1 - Math.hypot(p.x - h.x, p.y - h.y) / 230);
      if (!amb.cave && E.has('ambiente-caverna')) amb.cave = E.play('ambiente-caverna', { dest: amb.bus, v: .34, loop: true });
      if (!amb.fireSrc && E.has('ambiente-fogo')) amb.fireSrc = E.play('ambiente-fogo', { dest: amb.fireGain, v: 1, loop: true });
      amb.fireGain.gain.setTargetAtTime(Math.min(.45, fire * .28), now(), .4);
      amb.drip -= dt;
      if (amb.drip <= 0) { amb.drip = rnd(.6, 3.2) * (amb.dark ? .7 : 1); drip(); }
    }
  }

  function start(world) {
    if (!E.ensure()) return;
    E.ctx.resume().catch(() => {});
    if (!started) { started = true; K.loadSet(SET); }
    if (world) { roomRef = null; frame(world, 0); }
  }
  function stop() { setMood(null); if (amb) { const a = amb; amb = null; E.ramp(a.bus.gain, 0, now() + 1); setTimeout(() => { for (const n of [a.cave, a.hum, a.water, a.lfo, a.fireSrc]) try { n?.stop(); } catch {} a.bus.disconnect(); }, 1300); } roomRef = null; }
  function events(list) { if (!started || !E.live) return; for (const ev of list) ON[ev.type]?.(ev); }
  function ui(kind) { if (!E.ensure()) return; E.ctx.resume().catch(() => {}); if (!started) { started = true; K.loadSet(SET); } ({ hover: () => s('ui-foco', .1, { vary: .03 }), click: () => s('ui-clique', .3), open: () => s('ui-abrir', .35), close: () => s('ui-fechar', .3), deny: () => s('ui-negado', .25) })[kind]?.(); }
  // Acampamento: três marteladas com fagulhas, ou o caldo que ferve, pega e brilha.
  function camp(kind) {
    if (!E.live) return;
    if (kind === 'forge') { for (let i = 0; i < 3; i++) { s('bigorna', .42 + i * .1, { at: now() + i * .24, rate: 1 - i * .04 }); air(3200, 900, .05, .16, now() + i * .24); } s('fogo-explode', .2, { rate: 1.3 }); setTimeout(() => s('vinheta-curta', .3), 760); }
    else { s('bolhas', .5, { rate: .75 }); s('bolhas', .4, { rate: 1.05, at: now() + .22 }); air(300, 1200, .08, .6); s('magia', .22, { rate: 1.2, at: now() + .4 }); for (let i = 0; i < 3; i++) E.bell(sfx(), 79 + [0, 5, 12][i], now() + .5 + i * .09, .03, 0, 1.3); }
  }
  function pause(on) { K.duck(on ? 2 : 0); if (amb) E.ramp(amb.bus.gain, on ? .35 : 1, now() + .3); }

  root.AuroraSound = { start, stop, events, frame, ui, camp, pause, setMood, get mood() { return mood; }, SET };
})(window);
