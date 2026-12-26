/*
 * Diário da expedição: livro que pausa a ação durante a consulta.
 * Abas: Mochila, Bestiário, Mapa e Opções. Teclado, mouse, toque e arraste.
 */
(function (root) {
  'use strict';
  const Bag = root.SanctuaryBag;
  const Icons = root.AuroraIcons;
  const D = root.AuroraDungeon;
  const C = root.AuroraCombat;
  const R = root.AuroraRender;
  const Progression = root.AuroraRoomProgression;
  const $ = (id) => document.getElementById(id);

  const TABS = [
    { id: 'bag', label: 'Mochila', icon: 'bag' },
    { id: 'bestiary', label: 'Bestiário', icon: 'skull' },
    { id: 'map', label: 'Mapa', icon: 'map' },
    ...(root.AuroraRoomRecords ? [{ id: 'records', label: 'Registros', icon: 'scroll' }] : []),
    ...(Progression ? [{ id: 'techniques', label: 'Habilidades', icon: 'star' }] : []),
    { id: 'options', label: 'Opções', icon: 'gear' },
  ];
  const TYPE_LABEL = { weapon: 'Arma', armor: 'Traje', charm: 'Talismã', use: 'Consumível', material: 'Material' };
  const EQUIP = [
    { type: 'weapon', label: 'Arma' },
    { type: 'armor', label: 'Traje' },
    { type: 'charm', label: 'Talismã' },
  ];
  // Floresta (0.43): cada espécie corpo a corpo tem um jeito próprio de atacar.
  const FOREST_MOVES = {
    loboMusgo: ['Contorna você e salta', 'O lobo gira ao seu redor antes do bote: acompanhe o giro e role para o lado de onde ele veio.'],
    javaliCasca: ['Investida até bater', 'A casca aguenta golpes leves durante o bote. Saia da linha da investida: se ele bater numa parede ou árvore, fica tonto.'],
    louvaOrquidea: ['Dois cortes seguidos', 'Depois do primeiro corte vem outro logo em seguida. Espere o segundo passar para contra-atacar.'],
    vespaAmbar: ['Sobe e mergulha', 'A vespa sobe antes do mergulho; a faixa no chão mostra onde ela vai descer.'],
  };
  // Cada criatura da Floresta com elemento e história próprios (antes todas dividiam o mesmo texto).
  const FOREST_LORE = {
    loboMusgo: ['Musgo / Matilha', 'O musgo cobriu o pelo da matilha, que caça em círculos pelas clareiras.'],
    javaliCasca: ['Madeira / Casca', 'A casca das árvores cresceu sobre o couro. Investe sem freio até topar com alguma coisa.'],
    sapoRibeiro: ['Água / Ribeiro', 'Vigia as margens dos ribeiros e dispara de longe quando algo se aproxima da água.'],
    vespaAmbar: ['Âmbar / Ferrão', 'Guarda a seiva endurecida das árvores velhas e ataca do alto.'],
    tocoVivo: ['Madeira / Semente', 'Um toco antigo que despertou zangado e arremessa sementes pesadas.'],
    louvaOrquidea: ['Flor / Lâmina', 'Esconde-se entre as orquídeas e corta duas vezes antes de recuar.'],
    guardiaoPonte: ['Madeira / Pedra', 'O velho protetor da ponte. Lento, mas cada golpe derruba árvores.'],
    cervalAntigo: ['Chuva / Natureza', 'O espírito das cachoeiras, guardião da última lembrança da chuva.'],
  };
  const BESTIARY = {
    ...Object.fromEntries(Object.entries(root.AuroraForest?.enemyData||{}).map(([id,e])=>[id,{name:e.label,element:FOREST_LORE[id]?.[0]||'Floresta / Natureza',pace:id==='cervalAntigo'?'Chefe (3 fases)':id==='guardiaoPonte'?'Minichefe':e.idle?'À distância':'Corpo a corpo',moves:FOREST_MOVES[id]?.[0]||(e.idle?'Preparação visível e disparo':'Perseguição, preparação e investida'),text:FOREST_LORE[id]?.[1]||'Uma criatura da Floresta dos Ecos.',tip:FOREST_MOVES[id]?.[1]||'Observe a preparação do ataque e aproveite a recuperação. Troncos e ruínas oferecem cobertura.'}])),
    espinheiro: {
      name: 'Espinheiro', element: 'Natureza / Espinho', pace: 'Rápido', moves: 'Bote com raízes e investida diagonal',
      text: 'Trepadeira que aprendeu a correr sobre as próprias raízes.',
      tip: 'A crista clareia antes do bote. Role através da passagem e ataque enquanto ele finca as raízes.',
    },
    esporeira: {
      name: 'Esporeira', element: 'Veneno / Esporo', pace: 'À distância', moves: 'Disparo de esporo luminoso',
      text: 'Fungo errante que se enraíza para lançar esporos luminosos.',
      tip: 'O chapéu acende antes do tiro. Aproxime-se pela lateral para forçá-la a se mover.',
    },
    regente: {
      name: 'Regente das Raízes', element: 'Cristal / Natureza', pace: 'Chefe (3 fases)', moves: 'Salva de vidro, ondas de seiva e invocação',
      text: 'As sementes da estufa crescem ao redor do seu coração de vidro.',
      tip: 'Role através dos pulsos e use os intervalos entre os disparos. A coroa muda quando ele chama reforços.',
    },
    eco: {
      name: 'Eco Errante', element: 'Sombra / Memória', pace: 'Médio', moves: 'Perseguição e bote com recuo',
      text: 'Memória presa nas ruínas do Bastião. Persegue quem carrega luz e não desiste da caçada.',
      tip: 'Treme e brilha antes do bote. Role para o lado e contra-ataque enquanto ele se recompõe.',
    },
    sentinela: {
      name: 'Sentinela Rúnica', element: 'Pedra / Arcano', pace: 'Fixa', moves: 'Disparo rúnico telegrafado',
      text: 'Pilar desperto que guarda as passagens. Não se move, mas enxerga longe.',
      tip: 'A runa acende cada vez mais antes do disparo. Avance entre os tiros ou use os pilares como cobertura.',
    },
    cascudo: {
      name: 'Cascudo da Maré', element: 'Água / Carapaça', pace: 'Lento (rápido na água)', moves: 'Pinçada frontal e rolada blindada',
      text: 'Caranguejo de casco grosso que patrulha as galerias alagadas. Na água, corre ainda mais.',
      tip: 'A frente do casco anula golpes leves: ataque pelos lados ou use o golpe pesado para rachá-lo. Quando ele rola e bate na parede, fica tonto e recebe dano extra.',
    },
    mariposa: {
      name: 'Mariposa de Cinza', element: 'Fogo / Cinza', pace: 'Veloz', moves: 'Órbita aérea e mergulho em linha reta',
      text: 'Come luz. Infesta os salões onde os braseiros se apagaram.',
      tip: 'As asas brilham antes do mergulho em linha reta: role para o lado. Acenda os braseiros, pois as que rondam a chama se queimam.',
    },
    ninho: {
      name: 'Ninho de Coral', element: 'Coral / Maré', pace: 'Fixo', moves: 'Pulso orgânico e geração de larvas',
      text: 'Coral vivo que pulsa e solta larvas famintas pela sala.',
      tip: 'Ele incha antes de cada cria. Destrua o ninho primeiro: as larvas se desfazem com ele.',
    },
    larva: {
      name: 'Larva de Coral', element: 'Coral / Maré', pace: 'Muito rápido', moves: 'Bote curto em bando',
      text: 'Pequena, rápida e sempre em bando.',
      tip: 'Dá botes curtos depois de recuar a cabeça. Um giro da lâmina resolve o bando.',
    },
  };

  const state = {
    open: false, closing: false, tab: 'bag', focus: 0, bestiary: 'eco', drag: null,
    world: null, onUse: null, onRestart: null, options: { reduced: false },
  };
  let portraitTimer = 0;

  // ---------- Estrutura ----------

  function build() {
    const tabs = $('menuTabs');
    tabs.replaceChildren();
    TABS.forEach((t, i) => {
      const b = document.createElement('button');
      b.className = 'tab';
      b.dataset.tab = t.id;
      b.style.setProperty('--i', i);
      b.innerHTML = `${Icons.ui(t.icon)}<span>${t.label}</span>`;
      b.setAttribute('aria-label', t.label);
      b.addEventListener('click', () => setTab(t.id));
      tabs.append(b);
    });
    // Fechar: fita de couro presa ao livro, acima das abas (antes era um círculo solto fora do livro).
    const closeTab = $('menuClose');
    closeTab.innerHTML = Icons.ui('close') + '<span>Fechar</span>';
    closeTab.className = 'book-close';
    closeTab.title = 'Fechar diário';
    $('book').append(closeTab);
    closeTab.addEventListener('click', close);
    $('menu').addEventListener('pointerdown', (e) => { if (e.target.id === 'menu') close(); });
  }

  function open(world, tab, options = {}) {
    state.mapOnly = !!options.mapOnly;
    state.onClose = options.onClose;
    $('menuTabs').hidden = state.mapOnly;
    state.world = world;
    state.mapRoom = world.room;
    if (tab) {
      state.tab = tab;
      state.focus = 0; state.recycleArmed = null;
    }
    if(state.tab==='records'){
      const known=(world.recordCatalog||Object.values(root.AuroraRoomRecords?.entries||{})).filter(e=>(world.records||[]).includes(e.id));
      state.focus=Math.max(0,known.findIndex(e=>e.id===world.activeRecord));
    }
    state.open = true;
    state.closing = false;
    const m = $('menu');
    m.hidden = false;
    document.body.classList.add('menu-open');
    m.classList.remove('closing');
    void m.offsetWidth;
    m.classList.add('opening');
    if(tab==='map')state.focus=Math.max(0,root.AuroraChapterMap.explored(world.floor,world.room).sort((a,b)=>a.gy-b.gy||a.gx-b.gx).indexOf(world.room));
    render();
    if(state.mapOnly)$('menuClose').focus({preventScroll:true});
  }

  function close() {
    if (!state.open || state.closing) return;
    state.closing = true;
    const m = $('menu');
    m.classList.remove('opening');
    m.classList.add('closing');
    document.body.classList.remove('menu-open');
    setTimeout(() => { m.hidden = true; m.classList.remove('closing'); state.open = false; state.closing = false; const done=state.onClose; state.onClose=null; done?.(); }, 170);
  }

  function setTab(id) {
    if (state.tab === id) return;
    state.tab = id;
    state.focus = 0; state.recycleArmed = null;
    render(true);
  }

  function cycleTab(dir) {
    const i = TABS.findIndex((t) => t.id === state.tab);
    setTab(TABS[(i + dir + TABS.length) % TABS.length].id);
  }

  // ---------- Mochila ----------

  // Índices de foco: 0..19 grade, 20..22 equipamento.
  function focusedItem() {
    const bag = state.world.bag;
    if (state.focus < 20) {
      const s = bag.slots[state.focus];
      return s ? { ...s, def: Bag.items[s.id], from: 'slot', index: state.focus } : null;
    }
    const type = EQUIP[state.focus - 20].type;
    const id = bag.equipment[type];
    return id ? { id, qty: 1, def: Bag.items[id], from: 'equip', type } : null;
  }

  function statsWith(bag) {
    const s = C.heroStats({ bag, hero: state.world.hero });
    s.energy = Math.max(0, Bag.stats(bag).regen - 5); // bônus de energia por golpe vindo do talismã
    return s;
  }

  function previewStats() {
    const it = focusedItem();
    const base = statsWith(state.world.bag);
    if (!it || it.from !== 'slot' || !['weapon', 'armor', 'charm'].includes(it.def.type)) return { base, next: null };
    const copy = JSON.parse(JSON.stringify(state.world.bag));
    Bag.equip(copy, it.index);
    return { base, next: statsWith(copy) };
  }

  const EQUIPPABLE = ['weapon', 'armor', 'charm'];
  const RARITY_COLOR = { Comum: '#4a3a2e', Incomum: '#1f7a52', Raro: '#2a62a8', Material: '#8a5a26' };

  // Poder principal do item no seu espaço (ataque, defesa ou bônus de Alvorada).
  function power(def) {
    if (!def) return 0;
    return def.type === 'weapon' ? def.attack || 0 : def.type === 'armor' ? def.defense || 0 : def.energy || 0;
  }
  const STAT_NAME = { weapon: 'Ataque', armor: 'Defesa', charm: 'Alvorada' };
  // Mostra o valor efetivo (o mesmo da ficha do herói): ataque da arma convertido para dano.
  const shown = (def) => (def && def.type === 'weapon' ? Math.round((25 * (def.attack || 0)) / 14) : power(def));
  function bonusText(def) {
    if (!def) return '';
    const parts = [];
    if (def.crit) parts.push(`Crít. +${def.crit}%`);
    if (def.luck) parts.push(`Sorte +${def.luck}`);
    if (def.atkSpeed) parts.push(`Vel.Atq. ${def.atkSpeed > 0 ? '+' : ''}${def.atkSpeed}%`);
    return parts.join(' · ');
  }
  const statText = (def) => (def ? `${STAT_NAME[def.type]} ${def.type === 'weapon' ? '' : '+'}${shown(def)}` : '');

  // Compara com o que está equipado: 1 melhor, −1 pior, 0 igual/sem efeito.
  function verdict(def) {
    if (!def || !EQUIPPABLE.includes(def.type)) return 0;
    const cur = Bag.items[state.world.bag.equipment[def.type]];
    const a = power(def), b = power(cur);
    return a > b ? 1 : a < b ? -1 : 0;
  }

  function actionLabel() {
    const it = focusedItem();
    if (!it) return null;
    if (it.from === 'equip') return 'Guardar na mochila';
    if (['weapon', 'armor', 'charm'].includes(it.def.type)) return 'Equipar';
    if (it.id === 'tonic') return 'Beber';
    return null;
  }

  function act() {
    const it = focusedItem();
    if (!it) return;
    const bag = state.world.bag;
    let ok = false, msg = '';
    if (it.from === 'equip') {
      ok = Bag.unequip(bag, it.type);
      msg = ok ? `${it.def.name} guardado` : 'Mochila cheia';
    } else if (EQUIPPABLE.includes(it.def.type)) {
      const before = statsWith(bag);
      ok = Bag.equip(bag, it.index);
      if (ok) {
        const after = statsWith(bag);
        const key = it.def.type === 'weapon' ? 'attack' : it.def.type === 'armor' ? 'defense' : null;
        msg = `${it.def.name} equipado` + (key ? ` · ${key === 'attack' ? 'Ataque' : 'Defesa'} ${before[key]} → ${after[key]}` : ' · Alvorada mais rápida');
        state.pulse = it.def.type;
        state.focus = 20 + EQUIP.findIndex((e) => e.type === it.def.type); // o cursor acompanha o item até o espaço
      } else msg = 'Não foi possível equipar';
    } else if (it.id === 'tonic') {
      if (state.onUse) state.onUse('tonic');
      ok = true;
    } else {
      msg = 'Material: leve aos artesãos da superfície.';
    }
    if (msg) flash(msg, ok);
    render();
    setTimeout(() => { state.pulse = null; }, 600);
  }

  function flash(msg, ok) {
    const el = $('menuNote');
    el.textContent = msg;
    el.className = 'note show' + (ok ? '' : ' bad');
    clearTimeout(flash.timer);
    flash.timer = setTimeout(() => { el.className = 'note'; }, 1500);
  }

  function slotHtml(s) {
    if (!s) return '';
    const def = Bag.items[s.id];
    const v = verdict(def);
    const badge = v > 0 ? '<i class="badge-up" title="Melhor que o equipado">▲</i>' : v < 0 ? '<i class="badge-down" title="Pior que o equipado">▼</i>' : '';
    const stripe = def && def.rarity && def.rarity !== 'Comum' && def.rarity !== 'Material' ? `<i class="stripe" style="background:${RARITY_COLOR[def.rarity]}"></i>` : '';
    return `${Icons.item(s.id)}${s.qty > 1 ? `<b class="qty">${s.qty}</b>` : ''}${badge}${stripe}`;
  }

  function renderBag(left, right) {
    const bag = state.world.bag;
    const used = bag.slots.filter(Boolean).length;
    left.innerHTML = `
      <header><h2>Mochila</h2><span class="count">${used}/20 · <b class="gold">${bag.gold}</b> moedas</span></header>
      <div class="grid" id="bagGrid">${bag.slots.map((s, i) => `<button class="slot${s ? ' full' : ''}" data-i="${i}" aria-label="${s ? Bag.items[s.id].name : 'Espaço vazio'}">${slotHtml(s)}</button>`).join('')}</div>
      <div class="detail" id="itemDetail"></div>`;
    const { base, next } = previewStats();
    const fmt = (k, val) => (k === 'critChance' || k === 'atkSpeed' ? `${val}%` : String(val));
    const row = (icon, label, key) => {
      const v = base[key], n = next ? next[key] : v;
      const delta = n - v;
      return `<li><i class="stat-${key}">${icon}</i><span>${label}</span><b>${fmt(key, n)}</b>${delta ? `<em class="${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '▲' : '▼'}${Math.abs(delta)}</em>` : ''}</li>`;
    };
    right.innerHTML = `
      <header><h2>Herói</h2><span class="count">Vigia da Aurora</span></header>
      <div class="hero-sheet">
        <div class="portrait"><canvas id="portrait" width="48" height="48"></canvas></div>
        <div class="equip">${EQUIP.map((e, k) => {
          const id = bag.equipment[e.type];
          const def = id && Bag.items[id];
          return `<div class="eq-row" data-type="${e.type}"><button class="slot eq${id ? ' full' : ' empty'}${state.pulse === e.type ? ' pulse' : ''}" data-e="${k}" aria-label="${e.label}${id ? ': ' + def.name : ' vazio'}">${id ? Icons.item(id) : `<span class="ghost">${Icons.ui(e.type === 'weapon' ? 'sword' : e.type === 'armor' ? 'bag' : 'star')}</span>`}</button><div class="eq-label"><small>${e.label}</small><span>${def ? def.name : 'vazio'}</span><em>${def ? statText(def) : ''}</em></div></div>`;
        }).join('')}</div>
      </div>
      <ul class="stats">
        ${row('♥', 'Vida', 'maxHp')}${row('⚔', 'Ataque', 'attack')}${row('◆', 'Defesa', 'defense')}${row('✦', 'Alvorada', 'energy')}${row('★', 'Crítico', 'critChance')}${row('♣', 'Sorte', 'luck')}${row('»', 'Vel. Atq.', 'atkSpeed')}
      </ul>`;
    renderDetail();
    drawPortrait();
    bindSlots();
  }

  function recycleFocused() {
    const it = focusedItem();
    if (!it || it.from !== 'slot') return false;
    const gain = Bag.recycleValue(it.id);
    if (!gain) return false;
    // Equipamento e itens raros pedem um segundo toque: reciclar por engano não tem volta.
    const precious = ['weapon', 'armor', 'charm'].includes(Bag.items[it.id]?.type) || Bag.items[it.id]?.rarity === 'Raro';
    if (precious && state.recycleArmed !== state.focus) {
      state.recycleArmed = state.focus;
      flash('Aperte de novo para reciclar ' + (Bag.items[it.id]?.name || 'o item') + '.', false);
      return false;
    }
    state.recycleArmed = null;
    const bag = state.world.bag;
    if (!Bag.recycle(bag, state.focus)) {
      flash('Mochila cheia: abra espaço para receber o Cobre Bruto.', false);
      return false;
    }
    flash(`Reciclado: +${gain} ${gain === 1 ? 'pedra' : 'pedras'} (Cobre Bruto)`, true);
    render();
    return true;
  }

  function renderDetail() {
    const el = $('itemDetail');
    if (!el) return;
    const it = focusedItem();
    if (!it) {
      el.innerHTML = `<p class="empty">${state.focus < 20 ? 'Espaço vazio' : 'Nada equipado em ' + EQUIP[state.focus - 20].label.toLowerCase() + '. Selecione um item com ▲ na mochila e toque em Equipar.'}</p>`;
      document.querySelectorAll('#menuPages .eq-row').forEach((row) => row.classList.remove('target'));
      return;
    }
    const d = it.def;
    const extra = EQUIPPABLE.includes(d.type) ? bonusText(d) : '';
    const effect = EQUIPPABLE.includes(d.type) ? [statText(d), extra].filter(Boolean).join(' · ') : d.id === 'tonic' ? 'Recupera 45 de vida' : '';
    const label = actionLabel();
    const stones = it.from === 'slot' ? Bag.recycleValue(it.id) : 0;
    const touch = document.body.classList.contains('touch');
    let compare = '';
    if (it.from === 'slot' && EQUIPPABLE.includes(d.type)) {
      const cur = Bag.items[state.world.bag.equipment[d.type]];
      const delta = shown(d) - shown(cur);
      compare = `<div class="compare">
        <div><small>Equipado</small><span class="cmp-text">${cur ? `<span class="mini">${Icons.item(state.world.bag.equipment[d.type])}</span>${cur.name} · ${statText(cur)}` : 'nada'}</span></div>
        <div class="${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}"><small>Este item</small><span class="cmp-text"><span class="mini">${Icons.item(it.id)}</span>${statText(d)}</span> <b>${delta > 0 ? '▲ +' + delta : delta < 0 ? '▼ ' + delta : '='}</b></div>
      </div>`;
    } else if (it.from === 'equip') {
      compare = `<div class="compare"><div><small>Em uso</small><span class="cmp-text">${statText(d)}</span></div></div>`;
    }
    const pad = root.AuroraGamepad?.active;
    const lbl = (b) => root.AuroraGamepad?.label ? root.AuroraGamepad.label(b) : b.toUpperCase();
    const btns = [
      label ? `<button class="detail-act" id="detailAct">${touch ? '' : `<kbd>${pad ? lbl('a') : 'J'}</kbd>`}${label}</button>` : '',
      stones ? `<button class="detail-act recycle" id="detailRecycle" title="Transformar em Cobre Bruto para upgrades">${touch ? '' : `<kbd>${pad ? lbl('y') : 'F'}</kbd>`}Reciclar +${stones} ◆</button>` : '',
    ].filter(Boolean).join('');
    el.innerHTML = `
      <div class="detail-head">
        <div class="detail-icon">${Icons.item(it.id)}</div>
        <div><h3 style="color:${RARITY_COLOR[d.rarity] || '#4a3a2e'}">${d.name}</h3>
        <small>${it.qty > 1 ? `×${it.qty} · ` : ''}${TYPE_LABEL[d.type] || ''} · ${d.rarity}${effect ? ' · ' + effect : ''}</small></div>
      </div>
      ${compare || `<p>${d.description}</p>`}
      ${btns ? `<div class="detail-actions">${btns}</div>` : '<p class="hint">Material de forja: leve aos artesãos da superfície.</p>'}`;
    const btn = $('detailAct');
    if (btn) btn.addEventListener('click', () => act());
    const recBtn = $('detailRecycle');
    if (recBtn) recBtn.addEventListener('click', () => recycleFocused());
    // Acende o espaço de destino do equipamento selecionado.
    document.querySelectorAll('#menuPages .eq-row').forEach((row) => row.classList.toggle('target', it.from === 'slot' && row.dataset.type === d.type));
  }

  function drawPortrait() {
    const cv = $('portrait');
    if (!cv || !R.assets.idle) return;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 48, 48);
    const f = Math.floor(performance.now() / 250) % 4;
    g.drawImage(R.assets.idle, f * 48, 0, 48, 48, 0, 0, 48, 48);
  }

  function bindSlots() {
    document.querySelectorAll('#menuPages .slot').forEach((el) => {
      const index = el.dataset.i !== undefined ? +el.dataset.i : 20 + +el.dataset.e;
      el.addEventListener('pointerdown', (e) => startDrag(e, index));
      el.addEventListener('click', () => {
        if (state.focus === index && state.drag === null) act();
        else { state.focus = index; updateFocus(); }
      });
    });
  }

  // Arraste: grade → grade troca de lugar; grade → equipamento equipa.
  function startDrag(e, index) {
    const it = index < 20 ? state.world.bag.slots[index] : null;
    if (!it) return;
    const start = { x: e.clientX, y: e.clientY };
    let ghost = null;
    const move = (ev) => {
      if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 8) return;
      if (!ghost) {
        ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.innerHTML = Icons.item(it.id);
        document.body.append(ghost);
        state.drag = index;
      }
      ghost.style.left = ev.clientX + 'px';
      ghost.style.top = ev.clientY + 'px';
    };
    const up = (ev) => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      if (!ghost) return;
      ghost.remove();
      const target = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.slot');
      const bag = state.world.bag;
      if (target && target.dataset.i !== undefined) {
        Bag.swap(bag, index, +target.dataset.i);
        state.focus = +target.dataset.i;
      } else if (target && target.dataset.e !== undefined) {
        const want = EQUIP[+target.dataset.e].type;
        if (Bag.items[it.id].type === want) { Bag.equip(bag, index); flash(`${Bag.items[it.id].name} equipado`, true); }
        else flash(`Não cabe em ${EQUIP[+target.dataset.e].label.toLowerCase()}`, false);
      }
      setTimeout(() => { state.drag = null; }, 0);
      render();
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
  }

  // ---------- Bestiário ----------

  function renderBestiary(left, right) {
    const kills = {};
    for (const [k, v] of Object.entries(state.world.knownKills || {})) kills[k] = (kills[k] || 0) + v;
    for (const [k, v] of Object.entries(state.world.kills || {})) kills[k] = (kills[k] || 0) + v;
    const seen = new Set([...Object.keys(kills), ...state.world.enemies.map((e) => e.type), ...[...state.world.floor.rooms.values()].filter((r) => r.visited).flatMap((r) => r.spawns.map((s) => s.type))]);
    const keys = Object.keys(BESTIARY);
    if (!seen.has(state.bestiary)) {
      const firstKnown = keys.find(k => seen.has(k));
      if (firstKnown) state.bestiary = firstKnown;
    }
    const prevScroll = left.querySelector('.beasts')?.scrollTop || 0;
    left.innerHTML = `<header><h2>Bestiário</h2><span class="count">${keys.filter((k) => seen.has(k)).length}/${keys.length}</span></header>
      <div class="beasts">${keys.map((k, i) => `<button class="beast${seen.has(k) ? '' : ' unknown'}" data-b="${k}" data-i="${i}"><canvas width="40" height="40" data-p="${k}"></canvas><span>${seen.has(k) ? BESTIARY[k].name : '???'}</span><b>${kills[k] || 0}</b></button>`).join('')}</div>`;
    const newList = left.querySelector('.beasts');
    if (newList && prevScroll) newList.scrollTop = prevScroll;
    const b = BESTIARY[state.bestiary];
    const cfg = root.AuroraTuning?.enemies?.[state.bestiary] || root.AuroraTuning?.bosses?.[state.bestiary] || {};
    const known = seen.has(state.bestiary);
    const dmg = cfg.rollDamage ? `${cfg.damage || 0} / ${cfg.rollDamage}` : (cfg.damage ? String(cfg.damage) : '—');
    right.innerHTML = known
      ? `<header><h2>${b.name}</h2><span class="count">Derrotados: ${kills[state.bestiary] || 0}</span></header>
         <div class="beast-big"><canvas width="48" height="48" data-p="${state.bestiary}" class="big"></canvas></div>
         <dl class="beast-stats">
           <div><dt>HP</dt><dd>${cfg.hp ?? '—'}</dd></div>
           <div><dt>Força</dt><dd>${dmg}</dd></div>
           <div><dt>Elemento</dt><dd>${b.element || '—'}</dd></div>
           <div><dt>Ritmo</dt><dd>${b.pace || '—'}</dd></div>
         </dl>
         <p class="beast-moves"><b>Golpes</b>${b.moves || '—'}</p>
         <p class="lore">${b.text}</p><p class="tip"><b>Dica de combate</b>${b.tip}</p>`
      : `<header><h2>???</h2></header><p class="lore">Ainda não encontrado nesta jornada.</p>`;
    drawPortraits(seen);
    document.querySelectorAll('#menuPages .beast').forEach((el) => {
      el.addEventListener('click', () => { state.bestiary = el.dataset.b; state.focus = +el.dataset.i; render(); });
    });
  }

  // Retratos: cada criatura com o próprio desenho do jogo. As da Floresta só carregam lá; o diário
  // as busca na hora e redesenha quando chegam (antes caíam todas no mesmo pilar de pedra).
  let forestPortraits = null, portraitSeen = new Set();
  function sentinelPortrait(g, size) {
    const motion = root.AuroraRoomMotion;
    if (!motion?.sentinel) return false;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const cg = c.getContext('2d', { willReadFrequently: true }); cg.imageSmoothingEnabled = false;
    motion.sentinel(cg, { type: 'sentinela', state: 'idle', t: 0, dying: -1, hitAt: -9, id: 0, aim: null, x: 0, y: 0 }, { x: 32, y: 58 }, { time: 0 }, true);
    const d = cg.getImageData(0, 0, 64, 64).data;
    let x0 = 64, y0 = 64, x1 = -1, y1 = -1;
    for (let i = 0; i < 64 * 64; i++) if (d[i * 4 + 3] > 40) { const x = i % 64, y = (i / 64) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) return false;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.min((size - 5) / w, (size - 5) / h);
    g.drawImage(c, x0, y0, w, h, Math.round((size - w * s) / 2), Math.round((size - h * s) / 2), Math.round(w * s), Math.round(h * s));
    return true;
  }
  function drawPortraits(seen) {
    portraitSeen = seen;
    let missingForest = false;
    document.querySelectorAll('#menuPages canvas[data-p]').forEach((cv) => {
      const g = cv.getContext('2d');
      g.clearRect(0, 0, cv.width, cv.height);
      g.imageSmoothingEnabled = false;
      const k = cv.dataset.p;
      g.save();
      if (!seen.has(k)) { g.globalAlpha = 0.25; g.filter = 'brightness(0)'; }
      if (root.AuroraGardensArt?.portrait(g, k, cv.width) || root.AuroraChapterArt?.portrait(g, k, cv.width)) {}
      else if (k === 'eco') g.drawImage(R.assets.echo, 0, 0, 48, 48, 0, 0, cv.width, cv.height);
      else if (k === 'sentinela' && sentinelPortrait(g, cv.width)) {}
      else if (root.AuroraForestCreatures?.types?.includes(k)) missingForest = true;
      else g.drawImage(R.assets.tiles[7], 8, 4, 48, 56, cv.width * 0.12, 0, cv.width * 0.76, cv.height);
      g.restore();
    });
    if (missingForest && !forestPortraits && root.AuroraForestCreatures?.load) {
      forestPortraits = root.AuroraForestCreatures.load()
        .then(() => { if (state.open && state.tab === 'bestiary') drawPortraits(portraitSeen); })
        .catch(() => { forestPortraits = null; });
    }
  }

  // ---------- Mapa ----------

  function renderMap(left, right) {
    const w=state.world,model=root.AuroraChapterMap;
    const known=model.explored(w.floor,w.room).sort((a,b)=>a.gy-b.gy||a.gx-b.gx);
    const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const title=r=>r.title||r.short||'Sala explorada';
    const icon=(kind,done=false)=>'<svg class="map-icon" viewBox="0 0 12 9" aria-hidden="true">'+model.glyphs[kind].flatMap((row,y)=>[...row].map((c,x)=>c==='0'?'':`<rect x="${x}" y="${y}" width="1" height="1" fill="${c==='1'?'#49362f':kind==='destination'?'#3d8190':done?'#587c55':'#d69245'}"/>`)).join('')+'</svg>';
    const badges=(r,details=false)=>model.markers(r).map(m=>`<span class="map-badge ${m.kind}${m.done?' done':''}" title="${m.label}" aria-label="${m.label}">${icon(m.glyph||m.kind,m.done)}${m.done&&m.kind!=='puzzle'?'<span aria-hidden="true">✓</span>':''}${details&&m.kind==='puzzle'?'<em class="map-status">'+m.label+'</em>':''}</span>`).join('');
    left.innerHTML=`<header><h2>Mapa</h2></header><canvas id="bigMap" width="480" height="350" role="img" aria-label="Trilha explorada; os números correspondem aos nomes na página ao lado"></canvas><div id="mapSelection" aria-live="polite"></div>`;
    right.innerHTML=`<header><h2>Salas</h2><span class="count">${known.length}</span></header><div id="mapRouteSummary" class="map-route-summary" aria-live="polite"></div><div class="map-room-list">${known.map((r,i)=>`<button class="map-room" data-map-room="${i}" data-i="${i}" aria-pressed="false"><b>${String(i+1).padStart(2,'0')}</b><span>${esc(title(r))}${r===w.room?'<small>Você está aqui</small>':''}</span><span class="map-badges">${badges(r)}</span></button>`).join('')}</div>`;
    const cv=$('bigMap'),g=cv.getContext('2d'),xs=known.map(r=>r.gx),ys=known.map(r=>r.gy);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    const cw=Math.min(74,460/(maxX-minX+1)),ch=Math.min(64,326/(maxY-minY+1));
    const ox=(480-cw*(maxX-minX+1))/2,oy=(350-ch*(maxY-minY+1))/2;
    const at=r=>({x:Math.round(ox+(r.gx-minX+.5)*cw),y:Math.round(oy+(r.gy-minY+.5)*ch)});
    const buttons=[...right.querySelectorAll('[data-map-room]')];
    function select(index,scroll=false){
      const selected=known[index];state.mapRoom=selected;
      const target=model.destination(w),path=target?model.route(w,target):null;
      const pathRooms=new Set(path||[]),onPath=(a,b)=>!!path?.some((r,i)=>i>0&&((path[i-1]===a&&r===b)||(path[i-1]===b&&r===a)));
      const summary=$('mapRouteSummary');summary.dataset.route=!target?'none':!path?'blocked':path.length===1?'arrived':'ready';
      summary.innerHTML=target?'<strong>Destino: '+esc(title(target))+'</strong><span>'+(!path?'Sem rota liberada entre as salas exploradas.':path.length===1?'Você chegou ao destino.':(path.length===2?'1 passagem':(path.length-1)+' passagens')+' · siga a trilha azul.')+'</span>'+(path&&path.length>1?'<small>'+path.map(r=>String(known.indexOf(r)+1).padStart(2,'0')).join(' → ')+'</small>':''):'';
g.clearRect(0,0,480,350);g.lineWidth=3;g.strokeStyle='#90704b';
      for(const route of model.connections(w)){
        const highlighted=onPath(route.a,route.b),blocked=route.blocked&&!highlighted;
        const p=at(route.a),q=at(route.b),x=Math.round((p.x+q.x)/2)-6,y=Math.round((p.y+q.y)/2)-4;
        g.lineWidth=highlighted?6:3;g.strokeStyle=highlighted?'#347d8e':blocked?'#a15d42':'#587754';g.setLineDash(blocked?[3,3]:[]);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();g.setLineDash([]);
        g.fillStyle='#f4dfb0';g.fillRect(x-1,y-1,14,11);
        model.glyphs[blocked?'passageLocked':'passageOpen'].forEach((row,dy)=>[...row].forEach((c,dx)=>{if(c!=='0'){g.fillStyle=c==='1'?'#49362f':highlighted?'#63a6b1':blocked?'#bd7844':'#75936b';g.fillRect(x+dx,y+dy,1,1);}}));
      }
      known.forEach((r,i)=>{const p=at(r),bw=Math.floor(cw-18),bh=Math.floor(ch-18);
        g.fillStyle=r===w.room?'#c9733a':pathRooms.has(r)?'#9bbdc0':'#b89a6c';g.fillRect(p.x-bw/2,p.y-bh/2,bw,bh);g.lineWidth=r===selected?3:2;g.strokeStyle=r===target?'#287486':r===selected?'#8c3d31':'#5f4934';g.strokeRect(p.x-bw/2-1,p.y-bh/2-1,bw+2,bh+2);
        if(r===target){g.fillStyle='#286c7b';g.fillRect(Math.round(p.x+bw/2-7),Math.round(p.y-bh/2+2),2,10);g.fillRect(Math.round(p.x+bw/2-5),Math.round(p.y-bh/2+2),5,5);}
        g.font='18px Pixelify,monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=r===w.room?'#fff3d4':'#342821';g.fillText(String(i+1).padStart(2,'0'),p.x,p.y-3);
        const marks=model.markers(r),scale=1;marks.forEach((m,j)=>{const x=Math.round(p.x-marks.length*14/2+j*14+1),y=Math.round(p.y+9);model.glyphs[m.glyph||m.kind].forEach((row,dy)=>[...row].forEach((c,dx)=>{if(c!=='0'){g.fillStyle=c==='1'?'#49362f':m.done?'#75936b':'#f3d28a';g.fillRect(x+dx*scale,y+dy*scale,scale,scale);}}));});
      });
      buttons.forEach((b,i)=>{
        b.setAttribute('aria-pressed',i===index?'true':'false');b.classList.toggle('map-target',known[i]===target);b.classList.toggle('map-on-route',pathRooms.has(known[i]));
        b.querySelector('.map-destination-label')?.remove();
        if(known[i]===target)b.querySelector('span').insertAdjacentHTML('beforeend','<small class="map-destination-label">⚑ Destino</small>');
      });
      const directions={n:'Norte',e:'Leste',s:'Sul',w:'Oeste'};
      const exits=model.passages(w,selected).sort((a,b)=>'nesw'.indexOf(a.dir)-'nesw'.indexOf(b.dir));
      const passageList=!exits.length?'':'<div class="map-passages"><small>Saídas</small>'+('<ul>'+exits.map(exit=>'<li data-passage="'+(exit.blocked?'blocked':'open')+'">'+icon(exit.blocked?'passageLocked':'passageOpen',!exit.blocked)+'<span><b>'+directions[exit.dir]+' → '+String(known.indexOf(exit.to)+1).padStart(2,'0')+'</b><em>'+(exit.blocked?'Bloqueada':'Liberada')+(exit.reason?' · '+esc(exit.reason):'')+'</em></span></li>').join('')+'</ul>')+'</div>';
      $('mapSelection').innerHTML=`<strong>${String(index+1).padStart(2,'0')} · ${esc(title(selected))}</strong><span>${selected===w.room?'Você está aqui · ':''}${selected.cleared?'Sala livre':'Sala em exploração'}</span><div>${badges(selected,true)}</div><div class="map-route-controls"><button id="mapDestinationSet" aria-pressed="${selected===target}">${icon('destination')}${selected===target?'Destino marcado':'Marcar destino'}</button><button id="mapDestinationClear" ${target?'':'disabled'}>Limpar</button></div>${passageList}`;
      $('mapDestinationSet').onclick=()=>{w.mapDestinationId=selected.id;select(index);};
      $('mapDestinationClear').onclick=()=>{delete w.mapDestinationId;select(index);};
      if(scroll)buttons[index].scrollIntoView({block:'nearest',inline:'nearest'});
    }
    buttons.forEach((b,i)=>{b.onclick=()=>{state.focus=i;select(i);};b.onfocus=()=>{state.focus=i;select(i,true);};});
    cv.onclick=e=>{const rect=cv.getBoundingClientRect(),scale=Math.min(rect.width/480,rect.height/350),x=(e.clientX-rect.left-(rect.width-480*scale)/2)/scale,y=(e.clientY-rect.top-(rect.height-350*scale)/2)/scale;const i=known.findIndex(r=>{const p=at(r);return Math.abs(x-p.x)<(cw-8)/2&&Math.abs(y-p.y)<(ch-8)/2;});if(i>=0){state.focus=i;select(i,true);}};
    select(Math.max(0,known.indexOf(state.mapRoom||w.room)));
  }

  // ---------- Opções ----------

  function renderOptions(left, right) {
    left.innerHTML = `<header><h2>Opções</h2></header>
      <div class="options">
        <button class="opt" data-o="reduced"><span>Reduzir tremor de tela</span><b>${state.options.reduced ? 'Ligado' : 'Desligado'}</b></button>
        <button class="opt" data-o="dark"><span>Escuridão da masmorra</span><b>${{ 0.35: 'Baixa', 0.5: 'Média', 0.62: 'Alta' }[root.AuroraLighting ? root.AuroraLighting.darkness : 0.5] || 'Média'}</b></button>
      </div>`;
    const pad = root.AuroraGamepad?.active, P = b => root.AuroraGamepad.label(b);
    const binds = pad
      ? [['Mover', 'L'], ['Atacar', P('x')], ['Rolar', P('a')], ['Pular', P('b')], ['Defender', P('lb')], ['Alvorada', P('rb')], ['Técnica', P('rt')], ['Trocar técnica', P('y')], ['Tônico', P('lt')], ['Interagir', P('ls')], ['Diário', 'View'], ['Pausa', '☰']]
      : [['Mover', 'WASD'], ['Atacar', 'J'], ['Pular', 'V'], ['Rolar', 'Espaço'], ['Defender', 'L'], ['Alvorada', 'K'], ['Técnica', 'Q'], ['Trocar técnica', 'R'], ['Tônico', 'E'], ['Interagir', 'F'], ['Diário', 'I'], ['Pausa', 'Esc']];
    right.innerHTML = `<header><h2>Controles</h2></header>
      <ul class="keys">${binds.map(([name, key]) => `<li><span>${name}</span><kbd>${key}</kbd></li>`).join('')}</ul>`;
    document.querySelectorAll('#menuPages .opt').forEach((el, i) => {
      el.dataset.i = i;
      el.addEventListener('click', (e) => {
        if (el.dataset.o === 'reduced') { state.options.reduced = !state.options.reduced; if (state.onOption) state.onOption(state.options); render(); }
        else if (el.dataset.o === 'dark') {
          const levels = [0.35, 0.5, 0.62];
          const L = root.AuroraLighting || (root.AuroraLighting = { darkness: 0.5 });
          L.darkness = levels[(levels.indexOf(L.darkness) + 1) % levels.length];
          try { localStorage.setItem('aurora-darkness', String(L.darkness)); } catch { /* sem armazenamento */ }
          render();
        }
      });
    });
  }

  function renderRecords(left,right){
    const defs=state.world.recordCatalog||Object.values(root.AuroraRoomRecords?.entries||{}),known=state.world.records||[];
    const entry=defs.find(e=>e.id===state.world.activeRecord&&known.includes(e.id))||defs.find(e=>known.includes(e.id));
    left.innerHTML='<header><h2>Registros</h2><span class="count">'+known.length+'/'+defs.length+'</span></header><div class="record-list">'+defs.map(e=>'<button class="record-entry" data-record="'+e.id+'" '+(known.includes(e.id)?'':'disabled')+'>'+ (known.includes(e.id)?e.title:'???')+'</button>').join('')+'</div>';
    right.innerHTML=entry?'<header><h2>'+entry.title+'</h2></header><article class="record-text"><small>'+entry.place+'</small><p>'+entry.text+'</p><h3>Nota do vigia</h3><p>'+entry.tip+'</p></article>':'<p class="record-empty">Nenhum registro lido.</p>';
    left.querySelectorAll('.record-entry:not(:disabled)').forEach((b,i)=>b.addEventListener('click',()=>{state.world.activeRecord=b.dataset.record;state.focus=i;render();}));
  }

  function elementIcon(id) {
    const shapes={
      fire:['#e97632','M11 2h3v4h3v4h3v9h-3v3H7v-3H4v-7h3V8h4z','#ffe0a0','M11 11h3v4h2v4h-2v2h-4v-2H8v-4h3z'],
      water:['#4389a7','M11 2h2v4h3v4h3v4h2v5h-3v3H6v-3H3v-5h2v-4h3V6h3z','#b9eeef','M7 13h3v5h7v2H7z'],
      wind:['#759b72','M3 5h13v2h4v5h-3v2H7v-2h10V8H3z M2 17h11v-2h8v5h-3v2h-7v-2h7v-2H2z','#dfedbe','M5 6h11v1H5z M4 17h7v1H4z'],
      earth:['#a7774a','M5 9h4V5h6v4h4v5h3v7H2v-7h3z','#ead39b','M9 6h5v4h4v4h-4v-2H9z M4 15h4v5H4z']
    },c=shapes[id];
    return `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="${c[0]}" d="${c[1]}"/><path fill="${c[2]}" d="${c[3]}"/></svg>`;
  }
  function renderTechniques(left, right) {
    const w=state.world, progress=w.progression, elements=Progression.ELEMENTS;
    const selected=state.technique || 'fire',core=elements.find(e=>e.id===selected);
    const definition=Progression.SKILLS[selected];
    const element=core || elements.find(e=>e.skills.includes(selected)) || elements[0];
    const skill=definition?root.AuroraTuning.skills[selected]:null;
    const learned=!!skill&&C.knowsSkill(w.hero,selected);
    const pointText=progress.points===1?'1 ponto':progress.points+' pontos';
    const art='assets/study/';
    left.innerHTML=`<header class="technique-heading"><h2>Árvore Elemental</h2><span class="count">${pointText}</span></header>
      <div class="element-tree">
        <div class="element-origin"><img src="${art}seal-scroll.png" alt=""><span>Fragmentos do Limiar</span></div>
        <div class="element-roots">${elements.map(e=>`<section class="element-branch" data-element="${e.id}">
          <button class="technique-node element-core" data-technique="${e.id}" aria-pressed="${selected===e.id}">
            <span class="element-icon">${elementIcon(e.id)}</span><strong>${e.name}</strong>
          </button>
          <div class="element-leaves">${e.skills.map(id=>`<button class="technique-node element-leaf" data-technique="${id}" data-known="${C.knowsSkill(w.hero,id)}" aria-pressed="${selected===id}">
            <img src="${art}${id}.png" alt=""><span>${root.AuroraTuning.skills[id].name}<small>${C.knowsSkill(w.hero,id)?'Aprendida':'1 ponto'}</small></span>
          </button>`).join('')}${e.future.map(()=>`<div class="element-future" aria-label="Bloqueada"><span class="future-lock" aria-hidden="true">◇</span><span>???</span></div>`).join('')}</div>
        </section>`).join('')}</div>
      </div>`;
    if(!skill) {
      right.innerHTML=`<header class="technique-heading"><h2>${element.name}</h2></header>
        <article class="technique-detail element-overview" data-element="${element.id}">
          <div class="element-seal">${elementIcon(element.id)}</div><h3>${element.theme}</h3>
          <p>${element.description}</p>
        </article>`;
    } else {
      const learn=!learned&&progress.points>0;
      right.innerHTML=`<header class="technique-heading"><h2>${skill.name}</h2></header>
        <article class="technique-detail" data-school="${selected}" data-element="${element.id}">
          <div class="technique-breadcrumb">${element.name} <span>›</span> ${definition.school}</div>
          <div class="technique-plate"><img src="${art}${selected}.png" alt=""></div>
          <p>${definition.description}</p>
          <div class="technique-meta"><span>Custo <b>${Math.round(skill.cost/(root.AuroraTuning.technique?.card||25))} ${skill.cost>25?'cartas':'carta'} de energia</b></span>
            ${learned?`<span>Lançar <kbd>${root.AuroraGamepad?.active?root.AuroraGamepad.label('rt'):'Q'}</kbd> · Trocar <kbd>${root.AuroraGamepad?.active?root.AuroraGamepad.label('y'):'R'}</kbd></span>`:''}
          </div>
          ${learn?`<button class="technique-learn" data-learn="${selected}">Aprender por 1 ponto</button>`:
            `<p class="technique-status">${learned?'Técnica aprendida':'Requer 1 ponto de habilidade'}</p>`}
        </article>`;
    }
    const nodes=[...left.querySelectorAll('[data-technique]')];
    nodes.forEach((button,index)=>button.addEventListener('click',()=>{
      state.technique=button.dataset.technique;state.focus=index;render();
    }));
    right.querySelector('[data-learn]')?.addEventListener('click',()=>{
      if(!Progression.learn(w,selected))return;
      state.focus=nodes.findIndex(n=>n.dataset.technique===selected);render();
      flash(skill.name+' aprendida',true);
    });
  }

  // ---------- Renderização e foco ----------

  function render(flip) {
    if (!state.world) return;
    document.querySelectorAll('#menuTabs .tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
    const left = $('pageLeft'), right = $('pageRight');
    ({ bag: renderBag, bestiary: renderBestiary, map: renderMap, records: renderRecords, techniques: renderTechniques, options: renderOptions })[state.tab](left, right);
    if (flip) {
      const pages = $('menuPages');
      pages.classList.remove('flip');
      void pages.offsetWidth;
      pages.classList.add('flip');
    }
    renderCommands();
    updateFocus();
  }

  function focusables() {
    if (state.tab === 'bag') return [...document.querySelectorAll('#bagGrid .slot'), ...document.querySelectorAll('#menuPages .equip .slot')];
    if (state.tab === 'map') return [...document.querySelectorAll('#menuPages .map-room')];
    if (state.tab === 'bestiary') return [...document.querySelectorAll('#menuPages .beast')];
    if (state.tab === 'options') return [...document.querySelectorAll('#menuPages .opt')];
    if (state.tab === 'techniques') return [...document.querySelectorAll('#menuPages .technique-node, #menuPages .technique-learn')];
    if (state.tab === 'records') return [...document.querySelectorAll('#menuPages .record-entry:not(:disabled)')];
    return [];
  }

  function updateFocus(fromScroll = false) {
    const list = focusables();
    const cursor = $('menuCursor');
    const el = list[state.focus];
    if (!el) { cursor.hidden = true; return; }
    // No Bestiário (lista rolável), o destaque fica preso ao próprio item (.beast.focus)
    // para rolar junto com ele sem vazar do caderno nem sumir.
    if(state.tab==='map'){
      list.forEach(b=>b.classList.toggle('focus',b===el));
      if(!fromScroll){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'});}
      cursor.hidden=true;return;
    }
    if (state.tab === 'bestiary') {
      document.querySelectorAll('#menuPages .beast').forEach((b) => b.classList.toggle('focus', b === el));
      if (!fromScroll) el.scrollIntoView({ block: 'nearest' });
      cursor.hidden = true;
      return;
    }
    if(state.tab==='techniques') {
      for(const item of list)item.classList.toggle('focus',item===el);
      if(!fromScroll)el.scrollIntoView({block:'nearest',inline:'nearest'});
      cursor.hidden=true;return;
    }
    // Posição relativa ao livro.
    const book = $('book');
    let x = 0, y = 0, n = el;
    while (n && n !== book) {
      x += n.offsetLeft;
      y += n.offsetTop;
      const parent = n.parentElement;
      if (parent && parent !== book && parent.scrollTop) y -= parent.scrollTop;
      if (parent && parent !== book && parent.scrollLeft) x -= parent.scrollLeft;
      n = n.offsetParent;
    }
    cursor.hidden = false;
    cursor.style.transform = `translate(${x - 4}px, ${y - 4}px)`;
    cursor.style.width = el.offsetWidth + 8 + 'px';
    cursor.style.height = el.offsetHeight + 8 + 'px';
    if (state.tab === 'bag') {
      document.querySelectorAll('#menuPages .slot').forEach((s) => s.classList.remove('focus'));
      el.classList.add('focus');
      renderDetail();
      const { base, next } = previewStats();
      document.querySelectorAll('#menuPages .stats li').forEach((li, k) => {
        const key = ['maxHp', 'attack', 'defense', 'energy', 'critChance', 'luck', 'atkSpeed'][k];
        if (!key) return;
        const n = next ? next[key] : base[key], d = n - base[key];
        li.querySelector('b').textContent = key === 'critChance' || key === 'atkSpeed' ? `${n}%` : n;
        const em = li.querySelector('em');
        if (em) em.remove();
        if (d) li.insertAdjacentHTML('beforeend', `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</em>`);
      });
      renderCommands();
    }
  }

  function renderCommands() {
    const touch = document.body.classList.contains('touch');
    const cmds = [];
    const pad = root.AuroraGamepad?.active;
    const lbl = (b) => root.AuroraGamepad?.label ? root.AuroraGamepad.label(b) : b.toUpperCase();
    if (state.tab === 'bag') {
      const a = actionLabel();
      if (a) cmds.push([pad ? lbl('a') : 'J', a, 'act']);
      const it = focusedItem();
      if (it && it.from === 'slot' && Bag.recycleValue(it.id) > 0) {
        cmds.push([pad ? lbl('y') : 'F', `Reciclar (+${Bag.recycleValue(it.id)} ◆)`, 'recycle']);
      }
      cmds.push([pad ? lbl('x') : 'R', 'Organizar', 'sort']);
    }
    if(state.tab==='map')cmds.push([pad?lbl('a'):'Enter','Marcar destino','mapSet'],[pad?lbl('x'):'Del','Limpar destino','mapClear']);
    if(!state.mapOnly)cmds.push([pad ? lbl('lb') : 'Q', 'Aba anterior', 'prev'], [pad ? lbl('rb') : 'E', 'Próxima aba', 'next']);
    cmds.push([pad ? lbl('b') : state.mapOnly ? 'Esc' : 'I', state.mapOnly ? 'Voltar à pausa' : 'Fechar', 'close']);
    const bar = $('menuCommands');
    bar.innerHTML = cmds.map(([k, label, id]) => `<button class="cmd" data-c="${id}">${touch ? '' : `<kbd>${k}</kbd>`}<span>${label}</span></button>`).join('');
    bar.querySelectorAll('.cmd').forEach((b) => b.addEventListener('click', () => command(b.dataset.c)));
  }

  function command(c) {
    if(c==='mapSet')$('mapDestinationSet')?.click();
    else if(c==='mapClear')$('mapDestinationClear')?.click();
    else if (c === 'act') act();
    else if (c === 'recycle') recycleFocused();
    else if (c === 'sort') { Bag.sort(state.world.bag); state.focus = 0; flash('Mochila organizada', true); render(); }
    else if (c === 'prev') cycleTab(-1);
    else if (c === 'next') cycleTab(1);
    else if (c === 'close') close();
  }

  function moveFocus(dx, dy) {
    const list = focusables();
    if (!list.length) return;
    if (state.tab === 'bag') {
      let f = state.focus;
      if (f < 20) {
        const col = f % 5, row = Math.floor(f / 5);
        if (dx > 0 && col === 4) f = 20 + Math.min(2, Math.floor(row * 0.75));
        else f = Math.max(0, Math.min(19, f + dx + dy * 5));
        if (dx < 0 && col === 0) f = state.focus;
      } else {
        const k = f - 20;
        if (dx < 0) f = Math.min(19, k * 5 + 4);
        else f = 20 + Math.max(0, Math.min(2, k + dy + dx));
      }
      state.focus = f;
    } else {
      state.focus = Math.max(0, Math.min(list.length - 1, state.focus + dy + dx));
      if (state.tab === 'bestiary') { state.bestiary = list[state.focus].dataset.b; render(); return; }
      if (state.tab === 'records') { state.world.activeRecord=list[state.focus].dataset.record;render();return; }
    }
    updateFocus();
  }

  // Teclado: devolve true quando a tecla foi consumida pelo diário.
  function key(code) {
    if (!state.open || state.closing) return false;
    const map = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
    if(state.tab==='map'){
      if(['KeyJ','Enter','Space'].includes(code)){command(document.activeElement?.id==='mapDestinationClear'?'mapClear':'mapSet');return true;}
      if(['Delete','Backspace','KeyR'].includes(code)){command('mapClear');return true;}
    }
    if (map[code]) { moveFocus(...map[code]); return true; }
    if (state.mapOnly && (code === 'KeyQ' || code === 'KeyE')) return true;
    if (code === 'KeyQ') { cycleTab(-1); return true; }
    if (code === 'KeyE') { cycleTab(1); return true; }
    if (code === 'KeyJ' || code === 'Enter' || code === 'Space') {
      if (state.tab === 'bag') act();
      else focusables()[state.focus]?.click();
      return true;
    }
    if (code === 'KeyF' || code === 'Delete' || code === 'Backspace') {
      if (state.tab === 'bag') recycleFocused();
      return true;
    }
    if (code === 'KeyR') { command('sort'); return true; }
    if (code === 'KeyI' || code === 'KeyB' || code === 'Escape' || code === 'KeyL' || code === 'Tab') { close(); return true; }
    return true; // demais teclas não chegam ao jogo com o diário aberto
  }

  function tick() {
    if (!state.open) return;
    portraitTimer++;
    if (state.tab === 'bag' && portraitTimer % 6 === 0) drawPortrait();
  }

  root.AuroraMenu = {
    build, open, close, key, tick, render, setTab,
    get isOpen() { return state.open && !state.closing; },
    set onUse(fn) { state.onUse = fn; },
    set onRestart(fn) { state.onRestart = fn; },
    set onOption(fn) { state.onOption = fn; },
    state,
  };
})(window);
