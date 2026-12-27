/*
 * Som do capítulo (masmorra): usa o mesmo motor do Pátio (KalandraAudio.engine), com
 * amostras CC0 de combate, ambiente de caverna por sala, passos, e trilha que muda
 * entre exploração, sala escura e chefe. Cada efeito tem uma camada sintetizada que
 * reforça o corpo do golpe e serve de reserva se a amostra não carregar.
 */
(function (root) {
  'use strict';
  const K = root.KalandraAudio;
  if (!K?.engine) { root.AuroraSound = { start() {}, events() {}, frame() {}, ui() {}, pause() {}, stop() {} }; return; }
  const E = K.engine;
  const SET = ['passo-1', 'passo-2', 'passo-3', 'passo-4', 'passo-5', 'moedas', 'moeda', 'gema', 'magia', 'casca', 'portal', 'trava',
    'vinheta-sucesso', 'vinheta-objetivo', 'vinheta-local', 'vinheta-curta', 'vinheta-eclosao', 'ui-foco', 'ui-clique', 'ui-abrir', 'ui-fechar', 'ui-negado',
    'golpe-1', 'golpe-2', 'golpe-3', 'impacto-1', 'impacto-2', 'impacto-3', 'impacto-pesado', 'dano-heroi', 'corte-1', 'corte-2', 'impacto-pedra',
    'bloqueio', 'aparar', 'rolar', 'morte-eco', 'eco-ataque', 'eco-dor', 'disparo', 'projetil-estoura', 'pinca', 'casco-rola', 'casco-bloqueio',
    'casco-racha', 'mariposa-grito', 'mariposa-morte', 'larva', 'ninho-pulso', 'larva-nasce', 'ninho-morte', 'vigia-rugido', 'vigia-fase',
    'porta-fecha', 'corrente', 'porta-abre', 'bau', 'tonico', 'bolhas', 'acender', 'lancas', 'alvorada', 'giro-brasa', 'sopro-gelo', 'atordoa',
    'selo', 'ambiente-fogo', 'ambiente-caverna'];
  const MUSIC = { explore: 'musica-masmorra', dark: 'musica-sombra', boss: 'musica-chefe' };
  let started = false, amb = null, mood = null, foot = 0, last = { x: 0, y: 0, walk: 0 }, roomRef = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const sfx = () => E.buses.sfx;

  /* Amostra com variação natural de altura e volume; devolve false se não existir. */
  function s(name, v = .5, o = {}) {
    if (!E.live) return false;
    return E.play(name, { v: v * rnd(.88, 1), rate: (o.rate ?? 1) * rnd(1 - (o.vary ?? .05), 1 + (o.vary ?? .05)), pan: o.pan ?? 0, at: o.at, dest: o.dest });
  }
  const now = () => E.ctx.currentTime;
  const thud = (f, v, d = .18, at = now()) => E.tone(sfx(), { f, end: f * .45, at, a: .002, d, v });
  const air = (f, to, v, d = .14, at = now(), pan = 0) => E.burst(sfx(), { at, type: 'bandpass', f, to, q: 1.3, a: .004, d, v, pan });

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
      const k = ev.combo || 0;
      s(['golpe-1', 'golpe-3', 'golpe-2'][k], [.42, .45, .55][k], { rate: [1.05, 1.2, .82][k] });
      air(k === 2 ? 700 : 1400, k === 2 ? 2600 : 4200, k === 2 ? .09 : .06, k === 2 ? .2 : .12);
    },
    heavy() { thud(70, .22, .3); s('impacto-pedra', .3, { rate: .7 }); },
    // Passo-relâmpago: zunido que sobe ao sumir e um sino curto ao reaparecer.
    dashAttack() { air(900, 5200, .07, .1); s('magia', .18, { rate: 1.7 }); },
    dashArrive() { air(5200, 1200, .05, .12); E.bell(sfx(), 86, now(), .025, 0, .6); },
    roll() { s('rolar', .32, { rate: 1.1 }); air(500, 1600, .05, .22); },
    guardUp() { s('trava', .12, { rate: 1.4 }); },
    block() { s('bloqueio', .42, { rate: 1.1 }); thud(160, .08, .1); },
    guardBreak() { s('bloqueio', .6, { rate: .72 }); thud(70, .2, .28); },
    wallSlam() { thud(60, .22, .3); s('impacto-pedra', .4, { rate: .6 }); },
    // Queda: joelhos no chão e, depois, a luz levando o corpo (sinos descendo devagar).
    heroKneel() { thud(52, .2, .32); s('rolar', .16, { rate: .62 }); },
    heroFade() {
      const t = now();
      s('magia', .2, { rate: .55 }); air(700, 4800, .04, 1.1);
      E.bell(sfx(), 81, t + .05, .03, 0, 1.6); E.bell(sfx(), 76, t + .3, .026, 0, 1.8); E.bell(sfx(), 69, t + .6, .022, 0, 2.4);
    },
    waveHit() { s('bolhas', .4, { rate: .8 }); air(420, 1500, .11, .32); thud(74, .16, .24); },
    bolt() { s('bolhas', .28, { rate: 1.5 }); air(700, 2300, .07, .2); },
    parry() { s('aparar', .6); s('bloqueio', .35, { rate: 1.45 }); E.bell(sfx(), 93, now() + .02, .05, 0, 1.4); },
    enemyHit(ev) {
      const heavy = ev.heavy, stone = ev.enemy === 'sentinela' || ev.enemy === 'cascudo';
      if (stone) s('impacto-pedra', heavy ? .55 : .42, { rate: heavy ? .8 : 1 });
      else { s(pick(['corte-1', 'corte-2']), .32); s(pick(['impacto-1', 'impacto-2', 'impacto-3']), heavy ? .5 : .38, { rate: heavy ? .85 : 1.05 }); }
      if (heavy) { s('impacto-pesado', .55); thud(55, .26, .35); }
      if (ev.enemy === 'eco' && Math.random() < .5) s('eco-dor', .22, { rate: 1.15 });
      if (ev.enemy === 'larva' || ev.enemy === 'ninho') s('larva', .25, { rate: 1.2 });
    },
    enemyDied(ev) {
      const t = ev.enemy;
      if (t === 'eco') s('morte-eco', .38, { rate: 1.1 });
      else if (t === 'sentinela' || t === 'cascudo') { s('casco-racha', .45, { rate: .9 }); thud(60, .2, .4); }
      else if (t === 'mariposa') { s('mariposa-morte', .4); air(3000, 900, .05, .3); }
      else if (t === 'larva') s('larva', .28, { rate: .8 });
      else if (t === 'ninho') { s('ninho-morte', .5, { rate: .8 }); thud(48, .25, .5); }
      setTimeout(() => s('bolhas', .1, { rate: .7 }), 260);
    },
    heroHurt() { s('dano-heroi', .5); thud(90, .15, .2); },
    heroDied() { s('dano-heroi', .6, { rate: .7 }); thud(40, .3, 1.2); setMood(null); },
    shot(ev) {
      s('disparo', .28, { rate: ev.skin === 'spore' ? .73 : 1.1 });
      if (ev.skin === 'spore') air(580, 1600, .08, .23);
      if (ev.skin === 'glass') E.bell(sfx(), 84, now(), .06, 0, .5);
    },
    potion() { s('tonico', .45); setTimeout(() => s('bolhas', .3), 180); },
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
      if (ev.skill === 'whirlwind') { s('giro-brasa', .4); s('golpe-1', .45, { rate: .75 }); }
      else { s('sopro-gelo', .45, { rate: 1.3 }); air(7000, 2500, .07, .6); }
    },
    specialReady() { E.bell(sfx(), 88, now(), .04, 0, 2); E.bell(sfx(), 93, now() + .1, .035, 0, 2.4); },
    specialStart() { air(300, 3000, .08, .65); E.tone(sfx(), { f: 110, end: 440, at: now(), a: .3, d: .6, v: .06, type: 'sawtooth' }); },
    specialRelease() {
      const t=now();
      s('alvorada',.66);
      s('impacto-pesado',.57,{rate:.69});
      thud(47,.36,.7,t);
      air(3200,380,.17,.43,t+.035);
      air(1800,300,.08,.46,t+.14,-.52);
      air(2100,370,.09,.48,t+.2,.52);
      [62,74,81,86].forEach((note,i)=>E.bell(sfx(),note,t+i*.075,.062-i*.009,i%2?.5:-.5,1.7));
    },
    // Companheiro: cada elemento tem o próprio golpe; o apoio sobe em sinos.
    petStrike(ev) {
      const q = 1, el = ev.element;
      if (el === 'fire') { s('acender', .34 * q, { rate: 1.35 }); air(900, 2600, .06 * q, .2); }
      else if (el === 'water') { s('bolhas', .34 * q, { rate: 1.6 }); air(2600, 6000, .05 * q, .22); }
      else if (el === 'wind') { air(1200, 5200, .1 * q, .2); s('golpe-1', .22 * q, { rate: 1.5 }); }
      else { s('impacto-pedra', .3 * q, { rate: .9 }); thud(80, .14 * q, .2); }
    },
    petWindup(ev) { // juntando força: um sopro que sobe até o disparo
      const [a, b] = { fire: [200, 1300], water: [500, 2600], wind: [700, 4200], earth: [90, 420] }[ev.element];
      air(a, b, .05, .5); if (ev.element === 'earth') s('casco-rola', .2, { rate: .7 }); else if (ev.element === 'water') s('bolhas', .16, { rate: 1.1 });
    },
    strikeBurst(ev) { // o estouro de cada elemento; no golpe conjunto, com um peso grave e um acorde
      const q = ev.joint ? 1.5 : ev.big ? 1 : .7, el = ev.element;
      if (el === 'fire') { s('acender', .34 * q, { rate: .75 }); air(1600, 180, .1 * q, .4); thud(62, .2 * q, .34); }
      else if (el === 'water') { s('bolhas', .3 * q, { rate: 1.3 }); s('casco-racha', .22 * q, { rate: 1.7 }); air(5200, 1400, .07 * q, .34); }
      else if (el === 'wind') { s('corte-2', .28 * q, { rate: 1.25 }); air(6200, 900, .1 * q, .32); }
      else { s('impacto-pedra', .4 * q, { rate: .7 }); thud(50, .26 * q, .42); }
      if (ev.joint) { s('impacto-pesado', .6, { rate: .7 }); thud(40, .36, .8); const b = { fire: 50, water: 57, wind: 62, earth: 45 }[el]; [0, 7, 12, 19, 24].forEach((n, i) => E.bell(sfx(), b + n + 12, now() + .05 + i * .03, .05, i % 2 ? .5 : -.5, 2.4)); }
    },
    rumble() { s('casco-rola', .4, { rate: .5 }); thud(46, .24, .7); },
    jointStart(ev) { air(300, 3600, .1, .6); s('magia', .34, { rate: .85 }); const b = { fire: 62, water: 69, wind: 74, earth: 57 }[ev.element]; [0, 7, 12, 16, 19].forEach((n, i) => E.bell(sfx(), b + n, now() + i * .08, .06, i % 2 ? .4 : -.4, 1.6)); },
    petAid(ev) {
      const base = { fire: 67, water: 72, wind: 76, earth: 64 }[ev.element] || 70;
      s('magia', .22, { rate: 1.15 });
      [0, 4, 7, 12].forEach((n, i) => E.bell(sfx(), base + n, now() + .1 + i * .09, .045, i % 2 ? .3 : -.3, 1.3));
    },
    interrupt() { s('atordoa', .4); },
    burn() { if (Math.random() < .35) s('acender', .12, { rate: 1.6 }); },
    // Bestiário
    pincer() { s('pinca', .45); },
    shellTuck() { s('casco-bloqueio', .2, { rate: .6 }); },
    shellRoll() { s('casco-rola', .5, { rate: .9 }); setTimeout(() => s('casco-rola', .4, { rate: .95 }), 600); },
    shellCrash() { s('impacto-pesado', .5, { rate: .8 }); s('atordoa', .3, { rate: .8 }); thud(55, .25, .4); },
    shellBlock() { s('casco-bloqueio', .38, { rate: rnd(1.05, 1.25) }); },
    shellBreak() { s('casco-racha', .55); thud(70, .2, .3); },
    mothScreech() { s('mariposa-grito', .3, { rate: rnd(1.05, 1.3) }); },
    mothBurn() { s('acender', .25, { rate: 1.3 }); },
    nestPulse() { s('ninho-pulso', .35, { rate: .9 }); },
    larvaBorn() { s('larva-nasce', .35); },
    // Capítulo
    roomEnter(ev) { if (ev.first) s('vinheta-local', .22); setTimeout(() => roomAmbience(ev.room), 50); },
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
    fountain() { s('magia', .4, { rate: .9 }); s('bolhas', .35); E.bell(sfx(), 79, now(), .04, 0, 2.6); E.bell(sfx(), 86, now() + .14, .03, 0, 2.6); },
    bossIntro(ev) {
      setMood('boss');
      thud(40, .35, 1.5);
      if (!ev.garden) s('vigia-rugido', .6, { rate: .8 });
      else {
        air(310, 1100, .1, .65);
        E.bell(sfx(), 53, now() + .08, .12, -.2, 1.4);
        E.bell(sfx(), 65, now() + .3, .09, .2, 1.7);
      }
    },
    bossPhase(ev) {
      thud(45, .3, 1);
      if (!ev.garden) {
        s('vigia-fase', .55, { rate: .85 });
        s('vigia-rugido', .4, { rate: .7 });
      } else {
        s('casco-racha', .38, { rate: ev.phase === 2 ? 1.15 : .86 });
        E.bell(sfx(), ev.phase === 2 ? 77 : 82, now() + .08, .11, -.16, 1.3);
        E.bell(sfx(), ev.phase === 2 ? 84 : 89, now() + .17, .08, .16, 1);
      }
    },
    ringWave() { s('selo', .3, { rate: .7 }); thud(65, .2, .5); air(400, 120, .08, .7); },
    summon() { s('eco-ataque', .35, { rate: .8 }); },
    bossDown() { setMood(null); s('vigia-rugido', .5, { rate: .6 }); setTimeout(() => s('vinheta-eclosao', .5), 900); },
    eggFound() { setTimeout(() => s('gema', .45), 1400); },
    portalOpen() { s('portal', .45, { rate: 1.1 }); },
    chapterDone() { s('vinheta-sucesso', .45); setTimeout(() => setMood('explore'), 4000); },
  };

  /* ---------- Trilha ---------- */
  function setMood(next) {
    if (mood === next) return;
    mood = next;
    if (!next) { K.stopMusic(2.2); return; }
    K.startMusic(next === 'boss' ? .6 : 3, MUSIC[next], next === 'boss' ? -1 : 8, next === 'boss' ? .8 : .7);
  }

  /* ---------- Ambiente por sala ---------- */
  function roomAmbience(room) {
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
    setMood(room.boss && !room.cleared ? 'boss' : (theme === 'lantern' || theme === 'mirror') && !room.cleared ? 'dark' : 'explore');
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
    if (world.room !== roomRef) roomAmbience(world.room);
    if (!world.room.forest && h.state === 'move' && h.moving) {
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
      for (const p of world.room.props) if (p.kind === 'brazier' && p.lit !== false) fire += Math.max(0, 1 - Math.hypot(p.x - h.x, p.y - h.y) / 230);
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
  function pause(on) { K.duck(on ? 2 : 0); if (amb) E.ramp(amb.bus.gain, on ? .35 : 1, now() + .3); }

  root.AuroraSound = { start, stop, events, frame, ui, pause, setMood, get mood() { return mood; }, SET };
})(window);
