/*
 * Itens da masmorra (amplia o catálogo da mochila) e tabelas de loot.
 * Raridades: Comum, Incomum, Raro (e Material para recursos).
 */
(function (root) {
  'use strict';
  const Bag = root.SanctuaryBag || require('../santuario/bag.js');

  const NEW_ITEMS = {
    forestSpear: {name:'Lança da Chuva',type:'weapon',icon:'sword',rarity:'Raro',attack:32,description:'Lâmina das ruínas da floresta, temperada pela água das quedas.'},
    forestMantle: {name:'Manto das Copas',type:'armor',icon:'hero',rarity:'Raro',defense:9,description:'Trama de fibras das copas antigas. Reduz o dano recebido em 9.'},
    forestCharm: {name:'Semente de Âmbar',type:'charm',icon:'magic',rarity:'Raro',energy:7,description:'A memória de uma estação. Concede +7 de energia de Alvorada por golpe.'},
    crossingMantle: { name: 'Manto da Travessia', type: 'armor', icon: 'hero', rarity: 'Comum', defense: 2,
      description: 'Presente de Iara, tecido para dissipar os ecos da viagem entre mundos. Reduz o dano recebido em 2.' },
    thornSpear: { name: 'Lança de Espinho', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 26,
      description: 'Uma haste de âmbar endurecido. Alcança mais longe que uma espada, com golpes mais lentos.' },
    barkMantle: { name: 'Manto de Casca-Viva', type: 'armor', icon: 'hero', rarity: 'Raro', defense: 7,
      description: 'Placas flexíveis do Regente costuradas sobre tecido leve. Reduz o dano recebido em 7.' },
    dewCharm: { name: 'Pingente de Orvalho', type: 'charm', icon: 'magic', rarity: 'Raro', energy: 5,
      description: 'Seiva de vidro suspensa num aro. Concede +5 de energia de Alvorada por golpe.' },
    // Prêmios únicos dos mini-chefes: cada arma tem rastro, impacto e som próprios (weapon-fx.js) e um dom (tuning.js).
    quebraCasco: { name: 'Quebra-Casco', type: 'weapon', icon: 'sword', rarity: 'Incomum', attack: 23, unique: true,
      description: 'Espada larga talhada num pedaço do casco do Ermitão. Pesada, abre caminho na pancada.',
      gift: 'O golpe final solta uma onda de pedra que fere quem estiver por perto.' },
    sabreMare: { name: 'Sabre da Maré', type: 'weapon', icon: 'sword', rarity: 'Incomum', attack: 21, unique: true,
      description: 'O clarão da Moreia ficou preso no aço, e a lâmina nunca seca.',
      gift: 'Cada acerto rende mais energia para a Alvorada.' },
    laminaPetala: { name: 'Lâmina-Pétala', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 24, unique: true,
      description: 'Fina como a pétala de onde veio, corta antes que alguém perceba o gesto.',
      gift: 'Depois de cada acerto, uma pétala volta e corta de novo, mais fraca.' },
    espadaVitral: { name: 'Espada de Vitral', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 27, unique: true,
      description: 'Cacos do Caracol-Vitral unidos com chumbo. Cada cor guarda uma luz.',
      gift: 'Os golpes críticos e os acertos em cheio ferem ainda mais.' },
    lancaRoseira: { name: 'Lança da Roseira', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 29, unique: true,
      description: 'A lança do Cavaleiro ainda floresce, e cada rosa lembra um juramento.',
      gift: 'Acertar com a ponta fere mais. Nos turnos, o golpe final quebra uma trava a mais.' },
    penaLua: { name: 'Pena da Lua', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 33, unique: true,
      description: 'Uma pena da Mãe-da-Lua que endureceu ao luar. Leve e silenciosa.',
      gift: 'O golpe final devolve um pouco de vida.' },
    linguaBrasa: { name: 'Língua de Brasa', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 35, unique: true,
      description: 'A ponta da língua da Serpente-Fornalha, fria no cabo e acesa no fio.',
      gift: 'O golpe final deixa o alvo em chamas por algum tempo.' },
    vozSino: { name: 'Voz do Sino', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 36, unique: true,
      description: 'Fundida com a borda do sino que a aldeia tocava nas cheias. Ainda guarda a última hora.',
      gift: 'O golpe final ressoa e fere mais duas vezes, cada vez mais baixo.' },
    chifreGeada: { name: 'Chifre de Geada', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 39, unique: true,
      description: 'A ponta do chifre do Carneiro-Avalanche. Quem o segura escuta, bem longe, um rebanho.',
      gift: 'O golpe final cobre a Aurora com uma casca de gelo, que amortece o próximo golpe.' },
    agulhaVidro: { name: 'Agulha de Vidro', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 41, unique: true,
      description: 'A pata mais fina da Aranha-Cristal. O fio ainda sai dela, como se faltasse terminar alguma coisa.',
      gift: 'O golpe final costura o alvo a outro inimigo próximo, que sente parte do corte.' },
    bordaoMudo: { name: 'Bordão do Silêncio', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 43, unique: true,
      description: 'O badalo que o Monge arrancou do próprio sino. Pesa como uma conversa que não aconteceu.',
      gift: 'Guarda o som dos golpes finais. No terceiro, solta tudo de uma vez em volta da Aurora.' },
    varaVigilia: { name: 'Vara do Acendedor', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 46, unique: true,
      description: 'Apagou a cidade inteira, uma janela por vez. O gancho ainda serve para o contrário.',
      gift: 'Cada acerto acende um pavio no alvo. O terceiro estoura, e o fogo alcança quem estiver perto.' },
    tesouraNomes: { name: 'Tesoura da Tecelã', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 48, unique: true,
      description: 'Uma lâmina só, da tesoura que cortava os nomes do pano. A outra metade nunca foi achada.',
      gift: 'Quem já está por um fio sente o corte muito mais.' },
    conchaSonora: { name: 'Concha Sonora', type: 'charm', icon: 'magic', rarity: 'Incomum', energy: 3, unique: true,
      description: 'Quem a encosta no ouvido escuta a cisterna cheia, como era antes. Concede +3 de energia de Alvorada por golpe.' },
    capaParreira: { name: 'Capa da Parreira', type: 'armor', icon: 'hero', rarity: 'Incomum', defense: 5, unique: true,
      description: 'Folhas de parreira curtidas no mosto da adega. Reduz o dano recebido em 5.' },
    colarAvela: { name: 'Colar de Avelãs', type: 'charm', icon: 'magic', rarity: 'Raro', energy: 6, unique: true,
      description: 'Avelãs da primeira lua do outono. Os ouriços juram que dão sorte. Concede +6 de energia de Alvorada por golpe.' },
    mantoFuligem: { name: 'Manto de Fuligem', type: 'armor', icon: 'hero', rarity: 'Raro', defense: 7, unique: true,
      description: 'O avental de quem cuidava dos fornos. Nem o fogo quis ficar com ele. Reduz o dano recebido em 7.' },
    guizoBarqueiro: { name: 'Guizo do Barqueiro', type: 'charm', icon: 'magic', rarity: 'Raro', energy: 7, unique: true,
      description: 'Pendia da proa do último barco a deixar a aldeia. Concede +7 de energia de Alvorada por golpe.' },
    veuGeleira: { name: 'Véu da Geleira', type: 'armor', icon: 'hero', rarity: 'Raro', defense: 11, unique: true,
      description: 'A Guardiã o usou enquanto esperava. Ainda guarda um pouco do calor de quem o teceu. Reduz o dano recebido em 11.' },
    cachecolVila: { name: 'Cachecol da Vila', type: 'armor', icon: 'hero', rarity: 'Raro', defense: 8, unique: true,
      description: 'Tricotado a muitas mãos na véspera da nevasca, para quem ainda ia chegar. Reduz o dano recebido em 8.' },
    energyPotion: { name: 'Poção de Energia', type: 'use', icon: 'potion', rarity: 'Incomum', description: 'Seiva fervida com um eco que não quis ir embora. Devolve duas cartas de energia.' },
    dawnEssence: { name: 'Essência da Alvorada', type: 'use', icon: 'potion', rarity: 'Raro', description: 'A gema se desfez na seiva quente e deixou a luz para trás. Enche toda a energia.' },
    bone: { name: 'Osso Antigo', type: 'material', icon: 'bone', rarity: 'Material', description: 'Restos de quem guardou a cripta antes de você. Os artesãos sabem o que fazer com ele.' },
    shroud: { name: 'Mortalha Rúnica', type: 'material', icon: 'cloth', rarity: 'Incomum', description: 'Tecido gasto com runas ainda quentes. Usado para encantar trajes.' },
    gem: { name: 'Gema da Aurora', type: 'material', icon: 'gem', rarity: 'Raro', description: 'Uma luz presa em cristal. Rara e muito valiosa.' },
    ironsword: { name: 'Espada de Ferro Antigo', type: 'weapon', icon: 'sword', rarity: 'Incomum', attack: 22, description: 'Pesada e confiável, forjada antes da queda do Bastião.' },
    runeblade: { name: 'Lâmina Rúnica', type: 'weapon', icon: 'sword', rarity: 'Raro', attack: 28, description: 'As runas brilham a cada golpe certeiro.' },
    cryptmail: { name: 'Cota da Cripta', type: 'armor', icon: 'hero', rarity: 'Incomum', defense: 4, description: 'Malha de anéis escurecida pelo tempo. Reduz o dano recebido em 4.' },
    wardencloak: { name: 'Manto do Guardião', type: 'armor', icon: 'hero', rarity: 'Raro', defense: 6, description: 'Tecido rúnico dos antigos guardiões. Reduz o dano recebido em 6.' },
    eggEmber: { name: 'Ovo adormecido', type: 'material', icon: 'egg', rarity: 'Raro', quest: true, description: 'Morno ao toque. Há mais de uma respiração lá dentro.' },
    moonamulet: { name: 'Amuleto Lunar', type: 'charm', icon: 'magic', rarity: 'Raro', energy: 4, description: 'Enche a barra da Alvorada mais rápido (+4 por golpe).' },
  };
  for (const [id, def] of Object.entries(NEW_ITEMS)) if (!Bag.items[id]) Bag.items[id] = def;
  // Descrições alinhadas aos valores mostrados no diário.
  if (Bag.items.blade) Bag.items.blade.description = 'Cobre temperado com uma centelha do santuário. Golpes mais fortes que o sabre inicial.';
  Bag.items.blade.description += ' Ritmo equilibrado, um pouco mais lento que o sabre.';
  Bag.items.ironsword.description += ' Maior alcance e impacto, com preparação e recuperação mais longas.';
  Bag.items.runeblade.description += ' Ritmo veloz e alcance ampliado.';
  if (Bag.items.coat) Bag.items.coat.description = 'Tecido reforçado para a estrada. Reduz o dano recebido em 2.';
  // O Selo da Brasa também passa a acelerar a Alvorada.
  if (Bag.items.charm) Bag.items.charm.description = 'Uma pequena luz guardada em cobre. Enche a barra da Alvorada mais rápido (+2 por golpe).';
  // Propriedades secundárias de RPG (Sorte, Crítico % e Velocidade de Ataque %) nos equipamentos.
  const EXTRA_PROPS = {
    starter: { crit: 0, luck: 0, atkSpeed: 0 },
    blade: { crit: 6, luck: 2, atkSpeed: 5 },
    ironsword: { crit: 10, luck: 2, atkSpeed: 0 },
    runeblade: { crit: 14, luck: 4, atkSpeed: 12 },
    thornSpear: { crit: 16, luck: 3, atkSpeed: 0 },
    coat: { luck: 1 },
    crossingMantle: { crit: 3, luck: 2 },
    cryptmail: { crit: 4, luck: 2 },
    wardencloak: { crit: 6, luck: 4, atkSpeed: 4 },
    barkMantle: { crit: 7, luck: 3, atkSpeed: 6 },
    charm: { crit: 6, luck: 3, atkSpeed: 4 },
    moonamulet: { crit: 10, luck: 6, atkSpeed: 8 },
    dewCharm: { crit: 12, luck: 8, atkSpeed: 10 },
    quebraCasco: { crit: 6, luck: 2 },
    sabreMare: { crit: 8, luck: 3, atkSpeed: 4 },
    laminaPetala: { crit: 12, luck: 4, atkSpeed: 8 },
    espadaVitral: { crit: 22, luck: 4 },
    lancaRoseira: { crit: 12, luck: 3 },
    penaLua: { crit: 16, luck: 5, atkSpeed: 6 },
    linguaBrasa: { crit: 15, luck: 4, atkSpeed: 5 },
    vozSino: { crit: 14, luck: 5, atkSpeed: 4 },
    chifreGeada: { crit: 13, luck: 5, atkSpeed: 4 },
    bordaoMudo: { crit: 12, luck: 6, atkSpeed: 3 },
    varaVigilia: { crit: 15, luck: 7, atkSpeed: 5 },
    tesouraNomes: { crit: 18, luck: 5, atkSpeed: 8 },
    agulhaVidro: { crit: 17, luck: 5, atkSpeed: 6 },
    veuGeleira: { crit: 11, luck: 8, atkSpeed: 7 },
    cachecolVila: { crit: 8, luck: 6, atkSpeed: 5 },
    guizoBarqueiro: { crit: 13, luck: 10, atkSpeed: 9 },
    mantoFuligem: { crit: 6, luck: 4, atkSpeed: 4 },
    conchaSonora: { crit: 8, luck: 4, atkSpeed: 4 },
    capaParreira: { crit: 5, luck: 3, atkSpeed: 3 },
    colarAvela: { crit: 12, luck: 9, atkSpeed: 9 },
  };
  for (const [id, props] of Object.entries(EXTRA_PROPS)) {
    if (Bag.items[id]) Object.assign(Bag.items[id], props);
  }

  const RARITY_COLOR = { Comum: '#d8ccb0', Incomum: '#7ff0a8', Raro: '#7fc8ff', Material: '#d9a24e' };
  const EQUIPMENT = { Comum: ['blade', 'coat'], Incomum: ['ironsword', 'cryptmail', 'charm'], Raro: ['runeblade', 'wardencloak', 'moonamulet'] };

  // Cada entrada: [id, chance] ou ['coin', chance, min, max] ou ['equip', chance, pesos de raridade].
  const TABLES = {
    eco: [['coin', 1, 3, 7], ['ember', 0.5], ['bone', 0.35], ['sap', 0.2], ['equip', 0.06, { Comum: 6, Incomum: 3, Raro: 1 }]],
    sentinela: [['coin', 1, 6, 12], ['ore', 0.7], ['shroud', 0.25], ['ember', 0.3], ['equip', 0.12, { Comum: 4, Incomum: 4, Raro: 2 }]],
    pot: [['coin', 0.55, 1, 4], ['sap', 0.2], ['bone', 0.15], ['tonic', 0.05]],
    chest: [['coin', 1, 16, 32], ['equip', 1, { Comum: 2, Incomum: 5, Raro: 3 }], ['tonic', 0.25], ['gem', 0.25], ['shroud', 0.5], ['ember', 0.6], ['ore', 0.5]],
    marcado: [['coin', 1, 6, 12], ['ore', 0.5], ['ember', 0.5], ['gem', 0.12], ['tonic', 0.3]], // o que uma criatura marcada deixa a mais
  };

  // Baús das salas grandes: o sorteio de sempre e mais uma peça que só existe ali.
  Object.assign(TABLES, { cisternChest: [...TABLES.chest, ['conchaSonora', 1]], cellarChest: [...TABLES.chest, ['capaParreira', 1]], groveChest: [...TABLES.chest, ['colarAvela', 1]], kilnChest: [...TABLES.chest, ['mantoFuligem', 1]], hamletChest: [...TABLES.chest, ['guizoBarqueiro', 1]], mountainChest: [...TABLES.chest, ['cachecolVila', 1]] });
  // Peça única que a Aurora já tem não se repete: no lugar dela vem uma gema.
  const fresh = (bag, drops) => drops.map(d => Bag.items[d.id]?.unique && (Bag.count(bag, d.id) || Object.values(bag.equipment).includes(d.id)) ? { id: 'gem', qty: 1 } : d);

  function pickRarity(weights, rand) {
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    let r = rand() * total;
    for (const [k, w] of Object.entries(weights)) { if ((r -= w) <= 0) return k; }
    return 'Comum';
  }

  // Sorteia a lista de drops: [{ id, qty }], moedas com id 'coin' e qty = valor.
  function roll(table, rand = Math.random) {
    const out = [];
    for (const e of TABLES[table] || []) {
      if (rand() > e[1]) continue;
      if (e[0] === 'coin') out.push({ id: 'coin', qty: e[2] + Math.floor(rand() * (e[3] - e[2] + 1)) });
      else if (e[0] === 'equip') { const pool = EQUIPMENT[pickRarity(e[2], rand)]; out.push({ id: pool[Math.floor(rand() * pool.length)], qty: 1 }); }
      else out.push({ id: e[0], qty: 1 });
    }
    return out;
  }

  const api = { NEW_ITEMS, RARITY_COLOR, EQUIPMENT, TABLES, roll, fresh, rarityOf: (id) => (id === 'coin' ? 'Material' : (Bag.items[id] || {}).rarity) };
  root.AuroraItems = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
