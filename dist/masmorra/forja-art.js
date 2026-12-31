/* Desenhos da Forja (0.64): cada forma tem um mapa de 12×12 e cada metal, uma paleta. O miolo colore a guarda.
 * w claro, l corpo, d sombra, g miolo (guarda, fecho ou pedra), b cabo ou couro, k contorno. */
(function (root) {
  'use strict';
  const K = '#1a1220', I = root.AuroraIcons;
  const METAL = {
    cobre: ['#ffd6a8', '#d0783f', '#8a4526'], ferro: ['#e4eaf0', '#8d9aa8', '#4c5666'], prata: ['#e8fff8', '#7fd0c8', '#2c7480'], vidro: ['#fff0c0', '#b06cd8', '#5c2c8c'],
    ambar: ['#fff0b0', '#eca83c', '#9a5a18'], gelo: ['#cfe4ff', '#4c5f9c', '#1f2850'], aurora: ['#ffffff', '#ffd2a0', '#d0709c'], vigilia: ['#fff6d8', '#e0b47c', '#5a3c78'],
  };
  const MIOLO = { nada: '#c9a24a', osso: '#efe6d0', rocha: '#c6a878', eco: '#7ff0e4', brasa: '#ff7a3c', seiva: '#8fdc7c', mare: '#5cc4f0', runa: '#c49cff', vento: '#9be8c0', gema: '#ff9ccc' };
  const MAPA = {
    sabre: ['.........kk.', '........kwk.', '.......kwlk.', '......kwldk.', '.....kwldk..', '....kwldk...', '.kkkwldk....', '.kgkldk.....', '..kggk......', '..kbkgk.....', '.kbkkkk.....', '.kk.........'],
    espadao: ['........kkkk', '.......kwwlk', '......kwwldk', '.....kwwldk.', '....kwwldk..', '.kkkwwldk...', '.kgkwldk....', '..kgkdk.....', '..kbkgk.....', '.kbkkkgk....', 'kbk...kk....', 'kk..........'],
    punhal: ['............', '........kk..', '.......kwk..', '......kwlk..', '.....kwldk..', '..kkkwldk...', '..kgkldk....', '...kggk.....', '...kbkgk....', '..kbkkk.....', '..kk........', '............'],
    lanca: ['.......kkkk.', '......kwwlk.', '.....kwwldk.', '....kwwldk..', '....kwldk...', '....kgdk....', '...kbkkk....', '..kbk.......', '.kbk........', 'kbk.........', 'kk..........', '............'],
    foice: ['...kkkkkk...', '..kwwwwllk..', '.kwlldddkbk.', 'kwldkkkkbk..', 'kldk..kgk...', 'kdk..kbk....', 'kk..kbk.....', '...kbk......', '..kbk.......', '.kbk........', 'kbk.........', 'kk..........'],
    martelo: ['....kkk.....', '...kwwlkk...', '..kwwllldk..', '.kwwlllddk..', '.kwlggddk...', '..kllddkbk..', '...kddkkbk..', '....kk..kbk.', '.........kbk', '..........kk', '............', '............'],
    florete: ['..........kk', '.........kwk', '........kwk.', '.......kwk..', '......kwk...', '.....klk....', '.kkkklk.....', '.kggkk......', '.kg.gk......', '..kbggk.....', '.kbkkk......', '.kk.........'],
    machado: ['...kkkk.....', '..kwwllk....', '.kwwlldgk...', '.kwlldkbk...', '.kllddkkbk..', '..kddk.kbk..', '...kk...kbk.', '........kbk.', '.........kbk', '..........kk', '............', '............'],
    manto: ['....kkkk....', '...kllllk...', '..kwlgglwk..', '.kwlllllldk.', '.kwlllllldk.', '.kwlldllldk.', 'kwllldlllldk', 'kwllldlllldk', 'kwlldlldlldk', 'kwlldlldlldk', '.kddkddkddk.', '..kk.kk.kk..'],
    cota: ['..kk....kk..', '.kwlkkkklwk.', 'kwllwllwlldk', 'klkklggllkdk', '.k.kwldlk.k.', '...kldwdk...', '...kwldlk...', '...kldwdk...', '...kwldlk...', '...kldwdk...', '...kdkkdk...', '....k..k....'],
    casaco: ['...kkkkkk...', '..kblwwlbk..', '.kwllwwlldk.', 'kwllkggklldk', 'kwlkllllkldk', 'kwlkllllkldk', 'kddkllllkddk', '.kkkllldkkk.', '...klkkdk...', '..kwlkkldk..', '..kddkkddk..', '...kk..kk...'],
    capa: ['....kkkk....', '...kglllk...', '..kwlgllk...', '..kwlllldk..', '.kwlllllldk.', '.kwlldllldk.', '.kwlldlllddk', 'kwlldllldddk', 'kwlldlllddk.', 'kwldllldddk.', '.kkkddddkk..', '....kkkk....'],
    couraca: ['.kkk....kkk.', 'kwwlkkkklldk', 'kwllwwlllldk', '.kkwwllldkk.', '..kwlgglldk.', '..kwlgglddk.', '..kwllllddk.', '...kwllddk..', '...kbbbbk...', '..kwllllddk.', '..kldkkldk..', '...kk..kk...'],
    selo: ['............', '...kkkkkk...', '..kwwllldk..', '.kwlkkkkldk.', '.kwkggggkdk.', '.klkgwggkdk.', '.klkggggkdk.', '.klkggggkdk.', '.klkkkkkddk.', '..kllllddk..', '...kkkkkk...', '............'],
    pingente: ['...kk..kk...', '..kbk..kbk..', '...kb..bk...', '....kbbk....', '....kllk....', '...kwgglk...', '..kwgwggdk..', '..klggggdk..', '..klggggdk..', '...klggdk...', '....kddk....', '.....kk.....'],
    colar: ['..kkkkkkkk..', '.kwk....kdk.', 'kwk......kdk', 'klk......kdk', 'kwk......kdk', 'klk......kdk', '.kwk....kdk.', '..klkkkkdk..', '...kwggdk...', '...kgwggk...', '....kggk....', '.....kk.....'],
    guizo: ['....kkkk....', '....kbbk....', '...kkggkk...', '..kwwllldk..', '.kwwllllldk.', '.kwlllllldk.', '.klkkkkkkdk.', '.kllkggkldk.', '.kdlkggkddk.', '..kddkkddk..', '...kkkkkk...', '............'],
  };
  const material = {
    sal: { pal: { k: K, w: '#ffffff', l: '#a8ecdc', d: '#3c9098', g: '#1c5468' }, map: ['............', '.....kk.....', '....kwlk....', '..kkwlldkk..', '.kwlklldwlk.', '.klldkdkldk.', 'kkddwlkddkk.', 'kwlkllldkwlk', 'klldklddklgk', '.kddkkddkdk.', '..kk..kk.k..', '............'] },
    vidro: { pal: { k: K, w: '#ffffff', l: '#d8a4ff', d: '#8c48c4', g: '#7cd88c' }, map: ['......kk....', '.....kwk....', '....kwlk.kk.', '....kwldkwk.', '...kwwldkldk', '...kwlldkldk', '.kkkwlddkdk.', '.kwkllddkk..', '.klkklddk...', '..kgkddkgk..', '...kggggk...', '....kkkk....'] },
    ambar: { pal: { k: K, w: '#fff6c8', l: '#f8b848', d: '#b06420', g: '#68c8e8' }, map: ['............', '....kkkk....', '...kwwllk...', '..kwwllllk..', '.kwwlkklldk.', '.kwlkgwkldk.', '.kllkggkldk.', '.klllkklddk.', '..kllllddk..', '...kddddk...', '....kkkk....', '............'] },
    gelonegro: { pal: { k: '#0c0a18', w: '#d4e8ff', l: '#4a5a98', d: '#232c58', g: '#141a38' }, map: ['.....kk.....', '....kwlk....', '...kwlldk...', '...kwlldk.k.', '.k.klldgkkwk', 'kwkklddgkwlk', 'kllkldggklgk', 'klldkdgkldgk', '.kldkdgkdgk.', '..kdkggkgk..', '...kkkkkk...', '............'] },
    cera: { pal: { k: K, w: '#fffbe8', l: '#f0dcb0', d: '#b48a68', g: '#ffb040' }, map: ['.....kk.....', '....kggk....', '....kwgk....', '.....kk.....', '...kkkkkk...', '..kwwlldlk..', '..klwllddk..', '..kwllldlk..', '..klwlkddkk.', '.kwlldkddldk', '.kkkkkkkkkk.', '............'] },
  };
  Object.assign(I.ITEMS, material);
  const base = I.item, pronto = new Map();
  // Desenho de uma receita, mesmo antes de a peça existir (prévia da bancada).
  function recipe(r) {
    const m = METAL[r.metal], q = r.tempera || 0, key = [r.forma, r.metal, r.miolo, q].join();
    if (pronto.has(key)) return pronto.get(key);
    const pal = { k: K, w: m[0], l: m[1], d: m[2], g: MIOLO[r.miolo] || MIOLO.nada, b: '#7a4a2c' }, rects = [];
    MAPA[r.forma].forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) rects.push(`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[c]}"/>`); }));
    // Obra-prima: um brilho em cruz no canto livre.
    if (q === 3) for (const [x, y] of [[2, 1], [1, 2], [2, 2], [3, 2], [2, 3]]) rects.push(`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${x === 2 && y === 2 ? '#ffffff' : '#ffe08a'}"/>`);
    const svg = `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${rects.join('')}</svg>`;
    pronto.set(key, svg); return svg;
  }
  I.item = id => { if (I.ITEMS[id]) return base(id); const r = root.AuroraForja?.receita(id); return r ? recipe(r) : ''; };
  root.AuroraForjaArt = { recipe, METAL, MIOLO, MAPA };
})(window);
