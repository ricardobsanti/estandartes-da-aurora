/*
 * Constantes de jogo da masmorra.
 * Os tempos e as distâncias vêm da observação documentada em
 * docs/REFERENCIA-MOONLIGHTER-OBSERVADA.md (1 unidade = 1 pixel lógico).
 */
(function (root) {
  'use strict';

  const TUNING = {
    view: { height: 288, minWidth: 480, maxWidth: 720 },
    tile: 32,
    room: { cols: 15, rows: 9 }, // 480 x 288: a sala ocupa a tela, como na referência
    roomTransition: 0.38, // deslizamento da câmera entre salas
    roomGrace: 0.55, // inimigos aguardam um instante ao entrar na sala
    doorAnim: 0.22,

    hero: {
      radius: 6,
      speed: 105, // caminhada medida: ~105 px/s, sem aceleração e parada instantânea
      maxHp: 100,
      potions: 2,
      brews: { energyPotion: 50, dawnEssence: 100 }, // energia que cada frasco da cozinha devolve
      potion: { duration: 0.75, healAt: 0.6, heal: 35 },
      hurt: { knock: 0.14, knockSpeed: 150, invulnerable: 0.8 },
      // Queda (0.44): cambaleia, apoia a mão, fica de joelhos e se desfaz em luz. Instantes em s desde o golpe.
      fall: { hitstop: 0.14, stagger: 0.26, knockSpeed: 92, kneel: 0.5, dissolve: 0.78, gone: 1.55, summary: 2.3 },
      walkFrameDistance: 4, // troca de quadro de caminhada pela distância: 12 quadros, uma passada dupla a cada 48 px
      runFrameDistance: 5.4, // corrida: 12 quadros, uma passada dupla a cada 65 px
    },

    // Rolamento medido: ~0,45 s e ~58 px; mergulho (~0,16 s, ~165 px/s) e cambalhota desacelerando.
    roll: {
      duration: 0.45,
      dive: 0.16,
      diveSpeed: 168,
      tuckEnd: 0.38,
      tuckEndSpeed: 60,
      invulnerableUntil: 0.36,
      lift: 6, // altura do corpo no mergulho (a sombra fica no chão)
      cooldown: 0.04,
      buffer: 0.28, // rolar apertado no começo de um golpe ainda sai no fim dele
      perfectWindow: 0.15, // "Esquiva!" (energia e câmera lenta) só no começo do rolamento; depois, só evita o dano
    },

    // Ritmo medido na referência (~15 quadros/s, golpe final com recuperação longa); poses próprias: corte → estocada → golpe pesado.
    combo: [
      // Corte horizontal limpo.
      { name: 'corte', windup: 0.1, active: 0.1, chainAt: 0.22, duration: 0.38, reach: 30, arc: 150, mult: 1, lunge: 5, knock: 70 },
      // Estocada: alcance maior e arco estreito, com avanço.
      { name: 'estocada', windup: 0.08, active: 0.1, chainAt: 0.22, duration: 0.4, reach: 38, arc: 60, mult: 1, lunge: 12, knock: 80 },
      // Golpe pesado acima da cabeça: preparação mais longa, onda de choque e recuperação longa.
      { name: 'pesado', windup: 0.14, active: 0.1, chainAt: 99, duration: 0.6, reach: 36, arc: 180, mult: 1.6, lunge: 6, knock: 170, heavy: true },
    ],
    // Golpe especial "Alvorada": barra de energia enche ao acertar; câmera lenta, zoom e explosão de luz.
    special: {
      max: 100, gain: { hit: 7, heavy: 12 },
      charge: 0.62, recover: 0.5, slowScale: 0.12, fxLife: .83,
      radius: 150, damage: 40, attackScale: 1.6, knock: 260, // dano = 40 + 1,6 × ataque (82 com o ataque inicial)
    },
    jump: { duration:.56, height:23, speed:110 },
    finishing: { duration:.55, slow:.57 },
    // Defesa: segurando, anda devagar e reduz o dano frontal; erguer a guarda logo antes do golpe apara.
    // Defender reduz o dano (mínimo 1) e acumula carga; acima do limite a guarda quebra e Aurora fica tonta.
    guard: { speed: 0.45, parryWindow: 0.17, reduce: 0.2, parryEnergy: 20, staggerOnParry: 0.9,
      defenseDiv: 3, breakAt: 45, breakDecay: 25, breakStun: 0.36 },
    // Mira assistida: o golpe puxa para o inimigo mais próximo dentro do cone e do alcance extra.
    aimAssist: { angle: 35, extra: 24 },
    // Correr: segurar o botão do rolamento depois de rolar.
    run: { mult: 1.65, dustEvery: 12 },
    attack: { base: 25, buffer: 0.35, rollCancelAfterActive: true },

    // Adaptação própria do estudo de Nonstop 2; segundos e pixels do Aurora.
    weapons: {
      starter: { tempo: 1, reach: 1, knock: 1, label: 'Ágil' },
      blade: { tempo: 1.1, reach: 1.05, knock: 1.1, label: 'Equilibrada' },
      ironsword: { tempo: 1.4, reach: 1.2, knock: 1.35, label: 'Pesada' },
      runeblade: { tempo: .9, reach: 1.1, knock: 1, label: 'Veloz' },
      thornSpear: { tempo: 1.24, reach: 1.36, knock: 1.12, label: 'Alcance longo' },
      forestSpear: { tempo: 1.16, reach: 1.34, knock: 1.1, label: 'Alcance longo' },
      // Prêmios dos mini-chefes (0.56), cada um com um dom:
      // wave = onda do golpe final · energy = Alvorada por acerto · echo = pétala que volta · crit = força do crítico
      // tip = acerto com a ponta · heal = vida no golpe final · burn = chamas que ficam no alvo · toll = o golpe final ressoa · crosta = casca de gelo que amortece o próximo golpe · fio = o golpe final passa parte do corte a um vizinho · pavio = o acerto de número n no mesmo alvo estoura · arremata = quem tem pouca vida sofre mais. Na batalha por turnos, ver attackAct em turn-battle.js.
      quebraCasco: { tempo: 1.42, reach: 1.14, knock: 1.6, label: 'Demolidora', wave: { radius: 52, mult: .35 } },
      sabreMare: { tempo: 1.02, reach: 1.08, knock: 1, label: 'Fluida', energy: 3 },
      laminaPetala: { tempo: .86, reach: 1.05, knock: .85, label: 'Ligeira', echo: .2 },
      espadaVitral: { tempo: 1.1, reach: 1.12, knock: 1.1, label: 'Certeira', crit: 2.15 },
      lancaRoseira: { tempo: 1.26, reach: 1.42, knock: 1.25, label: 'Alcance longo', tip: 1.25 },
      penaLua: { tempo: .95, reach: 1.12, knock: 1, label: 'Serena', heal: 3 },
      linguaBrasa: { tempo: 1.06, reach: 1.2, knock: 1.05, label: 'Ardente', burn: { time: 3, power: 5, turns: 2, mult: .3 } },
      vozSino: { tempo: 1.12, reach: 1.12, knock: 1.25, label: 'Ressoante', toll: [.3, .15] },
      chifreGeada: { tempo: 1.16, reach: 1.16, knock: 1.4, label: 'Encouraçada', crosta: { mult: .6, time: 9 } },
      bordaoMudo: { tempo: 1.22, reach: 1.24, knock: 1.35, label: 'Silenciosa', guarda: { n: 3, mult: 1.15, raio: 88, turnos: 2, turno: .85 } },
      varaVigilia: { tempo: 1.1, reach: 1.34, knock: 1.1, label: 'Acesa', pavio: { n: 3, mult: .7, raio: 46, perto: .45 } },
      tesouraNomes: { tempo: .92, reach: 1.18, knock: .95, label: 'Implacável', arremata: { abaixo: .35, mult: 1.55 } },
      agulhaVidro: { tempo: .98, reach: 1.28, knock: .95, label: 'Perfurante', fio: { mult: .45, longe: 150 } },
    },
    // Técnicas (0.38): uma é selecionada por vez (Q lança, R troca) e cada uso gasta cartas de energia
    // (25 por carta), as mesmas que enchem a Alvorada. A recarga curta só evita repetição acidental.
    technique: { cast: 'Q', swap: 'R', card: 25 },
    skills: {
      whirlwind: { name: 'Giro da Brasa', cost: 50, windup: .22, recover: .62, moveSpeed: 108, fxLife: .78, zoom: .025, slow: .9, cooldown: .5, reach: 54, arc: 360, mult: 1.25, knock: 110 },
      frost: { name: 'Sopro Boreal', cost: 25, windup: .32, recover: .3, fxLife: .78, zoom: .035, slow: .88, cooldown: .5, reach: 92, arc: 75, mult: .8, knock: 45, chill: 3, slowFactor: .55 },
    },

    dash: { duration: .48, zoom: .055, slow: .76, heroSlow: .90 },

    hitstop: 0.072,
    flash: { red: 0.05, white: 0.05 },
    numbers: { life: 0.8, rise: 12 },
    enemyBar: { chipDelay: 0.3, chipSpeed: 1.6 },
    death: { pale: 0.32, puff: 0.15, dust: 0.42 },
    loot: { bounce: 0.45, pickupDelay: 0.75, pickupRadius: 12, magnetRadius: 18 },

    sentinelBoss: {
      hp: 230, radius: 14, idle: .76, telegraph: .54, recover: .54,
      projectileSpeed: 152, projectileRadius: 4, damage: 17, range: 285, knockResist: 1,
    },
    enemies: {
      eco: {
        hp: 78, radius: 9, speed: 48, sight: 190,
        attackRange: 50, windup: 0.5, lunge: 0.2, lungeSpeed: 215, recover: 0.5,
        damage: 16, contactRadius: 12, knockResist: 0.4,
      },
      sentinela: {
        hp: 95, radius: 11, idle: 1.0, telegraph: 0.35, recover: 0.32,
        projectileSpeed: 138, projectileRadius: 4, damage: 14, range: 265, knockResist: 1,
      },
    },
  };

  /* Corações do HUD: um a cada 20 de vida máxima, e a vida se divide igualmente entre eles.
     Traje e forja somam de 10 em 10 (ou menos): com a conta fixa de 20, o último nunca enchia. */
  TUNING.coracoes = (hp, maxHp) => {
    const n = Math.max(1, Math.ceil(maxHp / 20));
    return { n, quartos: Math.max(0, Math.min(n * 4, Math.ceil(hp / maxHp * n * 4 - 1e-6))) };
  };

  root.AuroraTuning = TUNING;
  if (typeof module !== 'undefined') module.exports = TUNING;
})(typeof window === 'undefined' ? globalThis : window);
