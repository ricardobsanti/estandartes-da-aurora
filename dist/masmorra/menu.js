/*
 * Diário da expedição: livro que pausa a ação durante a consulta.
 * Abas: Mochila, Bestiário, Mapa e Opções. Teclado, mouse, toque e arraste.
 */
(function (root) {
  'use strict';
  const Bag = root.SanctuaryBag;
  const Icons = root.AuroraIcons;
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
  // Cada criatura da Floresta com elemento e história próprios (antes todas dividiam o mesmo texto).
  const FOREST_LORE = {
    loboMusgo: ['Musgo / Matilha', 'O musgo cobriu o pelo da matilha, que caça em círculos pelas clareiras.'],
    javaliCasca: ['Madeira / Casca', 'A casca das árvores cresceu sobre o couro. Ninguém sabe onde termina uma coisa e começa a outra.'],
    sapoRibeiro: ['Água / Ribeiro', 'Vigia as margens dos ribeiros e dispara de longe quando algo se aproxima da água.'],
    vespaAmbar: ['Âmbar / Ferrão', 'Guarda a seiva endurecida das árvores velhas e ataca do alto.'],
    tocoVivo: ['Madeira / Semente', 'Um toco antigo que despertou zangado e arremessa sementes pesadas.'],
    ourico: ['Folha / Espinho', 'Cada outono ele troca os espinhos pelas folhas que caem. Mora nos tocos da clareira, onde o chão ainda cheira a serragem.'],
    fagulha: ['Lenha / Brasa', 'Um toro que a fogueira esqueceu de terminar. Anda à noite pela carvoaria atrás de quem lhe deu o fogo.'],
    cincerro: ['Bronze / Eco', 'Os barqueiros penduravam guizos na proa. Quando os barcos se foram, eles aprenderam a andar.'],
    boneco: ['Neve / Saudade', 'As crianças o fizeram na véspera da nevasca, com balde, cachecol e uma luva só. Desde então ele espera que venham brincar.'],
    lebre: ['Geada / Presas de gelo', 'Cavou tão fundo para fugir do inverno que o encontrou lá embaixo. Hoje é ele quem a carrega.'],
    calado: ['Pedra / Luz', 'Desceram atrás de quem perderam e ninguém os chamou de volta. Tapam a boca para não esquecer a última palavra.'],
    fiandeira: ['Vidro / Laço', 'Um carretel, um dedal e a tesoura de alguém. A Aranha-Cristal ensinou a andar; a costurar, ele já sabia.'],
    sincelo: ['Geada / Fogo', 'Levou cem anos para crescer um palmo. Não custa nada esperar mais um pouco por você.'],
    novico: ['Pano / Luz', 'O dono fez voto de silêncio e um dia não voltou da neve. O hábito cumpre o voto por ele, e cobra dos outros.'],
    coruja: ['Papel / Silêncio', 'Leu a livraria inteira e prometeu não contar o fim a ninguém. Amarraram-lhe o bico assim mesmo.'],
    flamula: ['Pano / Vento', 'Levava no tecido os pedidos de quem subia a montanha. O mastro caiu, os pedidos ficaram, e ela ainda procura a quem entregá-los.'],
    estrela: ['Pedra / Brasa', 'Caiu numa noite sem ninguém olhando. Sobe de novo sempre que pode, e o chão sempre a chama de volta.'],
    nevoa: ['Névoa / Osso', 'Três caudas, três mentiras. Quem atravessou a geleira conta que só uma delas pisava o chão.'],
    guardia: ['Geleira / Vigília', 'Prometeu guardar a porta até que ele voltasse. O gelo cobriu o rosto, o nome e a porta, mas não a promessa.'],
    badalo: ['Bronze / Coice', 'Caiu da torre na noite em que pararam de tocar. Ainda procura quem lhe puxe a corda.'],
    apagavelas: ['Bronze / Fogo frio', 'Cuidava das velas do mosteiro. De tanto apagá-las, esqueceu para que serviam acesas.'],
    louvaOrquidea: ['Flor / Lâmina', 'Esconde-se entre as orquídeas e espera, às vezes por uma estação inteira.'],
    guardiaoPonte: ['Madeira / Pedra', 'O velho protetor da ponte. Lento, mas cada golpe derruba árvores.'],
    cervalAntigo: ['Chuva / Natureza', 'O espírito das cachoeiras, guardião da última lembrança da chuva.'],
  };
  const BESTIARY = {
    ...Object.fromEntries(Object.entries(root.AuroraForest?.enemyData||{}).map(([id,e])=>[id,{name:e.label,element:FOREST_LORE[id]?.[0]||'Floresta / Natureza',pace:['cervalAntigo','guardia'].includes(id)?'Chefe (3 fases)':id==='guardiaoPonte'?'Minichefe':e.idle?'À distância':'Corpo a corpo',text:FOREST_LORE[id]?.[1]||'Uma criatura da Floresta dos Ecos.'}])),
    espinheiro: {
      name: 'Espinheiro', element: 'Natureza / Espinho', pace: 'Rápido',
      text: 'Trepadeira que aprendeu a correr sobre as próprias raízes.',
    },
    caramujo: {
      name: 'Caramujo de Vidro', element: 'Vidro / Vinha', pace: 'Lento',
      text: 'Come as folhas das parreiras e os cacos dos vitrais. Com o tempo, a casca aprende a guardar luz.',
    },
    escudeiro: {
      name: 'Escudeiro Vazio', element: 'Aço / Roseira', pace: 'Médio',
      text: 'Armadura da antiga guarda dos jardineiros. Lá dentro não há ninguém: só raízes que decoraram o posto.',
    },
    esporeira: {
      name: 'Esporeira', element: 'Veneno / Esporo', pace: 'À distância',
      text: 'Fungo errante que se enraíza para lançar esporos luminosos.',
    },
    regente: {
      name: 'Regente das Raízes', element: 'Cristal / Natureza', pace: 'Chefe (3 fases)',
      text: 'As sementes da estufa crescem ao redor do seu coração de vidro.',
    },
    eco: {
      name: 'Eco Errante', element: 'Sombra / Memória', pace: 'Médio',
      text: 'Memória presa nas ruínas do Bastião. Persegue quem carrega luz e não desiste da caçada.',
    },
    sentinela: {
      name: 'Sentinela Rúnica', element: 'Pedra / Arcano', pace: 'Fixa',
      text: 'Pilar desperto que guarda as passagens. Não se move, mas enxerga longe.',
    },
    cascudo: {
      name: 'Cascudo da Maré', element: 'Água / Carapaça', pace: 'Lento',
      text: 'Caranguejo de casco grosso que patrulha as galerias alagadas.',
    },
    mariposa: {
      name: 'Mariposa de Cinza', element: 'Fogo / Cinza', pace: 'Veloz',
      text: 'Come luz. Infesta os salões onde os braseiros se apagaram.',
    },
    ninho: {
      name: 'Ninho de Coral', element: 'Coral / Maré', pace: 'Fixo',
      text: 'Coral vivo que pulsa e solta larvas famintas pela sala.',
    },
    larva: {
      name: 'Larva de Coral', element: 'Coral / Maré', pace: 'Muito rápido',
      text: 'Pequena, rápida e sempre em bando.',
    },
    breu: {
      name: 'Breu', element: 'Escuro / Eco', pace: 'Lento',
      text: 'O escuro também sente falta de companhia. Junta-se pelos cantos, abre dois olhos e vai atrás de qualquer coisa que brilhe.',
    },
    mariposaoca: {
      name: 'Mariposa Oca', element: 'Papel / Cinza', pace: 'Veloz',
      text: 'Bebe a luz e nunca se enche: por dentro não há onde guardá-la. As asas ainda trazem desenhados os olhos de quem a viu passar.',
    },
    carregador: {
      name: 'Carregador', element: 'Pano / Saudade', pace: 'Fujão',
      text: 'Recolhe tudo o que ficou sozinho, para que ninguém dê pela falta. Não sabe o que fazer com as coisas; só não suporta vê-las esquecidas.',
    },
    semrosto: {
      name: 'Sem-Rosto', element: 'Tinta / Os quatro', pace: 'Inconstante',
      text: 'Alguém encomendou um retrato e não soube dizer de quem. O pintor esperou, a tela esperou, e um dia ela desceu da parede para perguntar.',
    },
    debaixo: {
      name: 'Bicho de Debaixo', element: 'Poeira / Medo', pace: 'À espreita',
      text: 'Guarda tudo o que cai atrás da cama: botões, bolinhas de vidro, um pé de meia. Agarra tornozelos porque ninguém lhe ensinou a pedir colo.',
    },
    cuco: {
      name: 'Cuco Sem Hora', element: 'Madeira / Mola', pace: 'Pontual',
      text: 'Foi feito para cantar uma vez por hora. Desde que a hora parou de vir, ele sai para procurá-la, bate em quem encontra e volta para casa sem ter cantado.',
    },
    tecela: {
      name: 'Tecelã do Esquecimento', element: 'Linha / Silêncio', pace: 'Minichefe',
      text: 'Bordava o nome de cada criança que nascia no reino. Mandaram que desfizesse os pontos, um por um. Ela guarda as linhas no vestido, porque não teve coragem de jogar nenhuma fora.',
    },
    orven: {
      name: 'Orven, o Regente Vazio', element: 'Vazio / Memória', pace: 'Guardião final',
      text: 'Tirou de cada guardião aquilo que mais doía e guardou tudo numa sala só. Prometeu a si mesmo um mundo onde ninguém sentisse falta de ninguém. Começou por ele.',
    },
    acendedor: {
      name: 'Acendedor sem Chama', element: 'Ferro / Pavio', pace: 'Minichefe',
      text: 'Acendia as ruas da cidade, um lampião por noite, até que alguém lhe pediu que apagasse todos. Obedeceu. A última chama que apagou foi a dele.',
    },
  };

  const state = {
    open: false, closing: false, tab: 'bag', focus: 0, bestiary: 'eco', drag: null,
    world: null, onUse: null, onRestart: null,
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
    state.mapOnly = !!options.mapOnly || tab === 'station'; state.station = options.station || null; state.pick = null;
    state.onClose = options.onClose;
    $('menuTabs').hidden = state.mapOnly;
    state.world = world;
    state.mapRoom = world.room;
    if (!tab && state.tab === 'station') tab = 'bag';
    if (tab) {
      state.tab = tab;
      state.focus = 0; state.recycleArmed = null;
    }
    state.pickBeast = true; state.learnAt = performance.now() + 450;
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
    state.focus = 0; state.recycleArmed = null; state.pickBeast = true;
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
    const s = C.heroStats({ bag, hero: state.world.hero, gear: state.world.gear });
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
    if (it.def.type === 'use') return 'Beber';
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
    } else if (it.def.type === 'use') {
      if (state.onUse) state.onUse(it.id);
      ok = true;
    } else {
      msg = 'Material.';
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
          return `<div class="eq-row" data-type="${e.type}"><button class="slot eq${id ? ' full' : ' empty'}${state.pulse === e.type ? ' pulse' : ''}" data-e="${k}" aria-label="${e.label}${id ? ': ' + def.name : ' vazio'}">${id ? Icons.item(id) : `<span class="ghost">${Icons.ui(e.type === 'weapon' ? 'sword' : e.type === 'armor' ? 'bag' : 'star')}</span>`}</button><div class="eq-label"><small>${e.label}</small><span>${def ? def.name + (state.world.gear?.[id]?.rank ? ' +' + state.world.gear[id].rank : '') : 'vazio'}</span><em>${def ? statText(def) : ''}</em></div></div>`;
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
    if (!Bag.yieldOf(it.id).length) return false;
    // Equipamento e itens raros pedem um segundo toque: reciclar por engano não tem volta.
    const precious = ['weapon', 'armor', 'charm'].includes(Bag.items[it.id]?.type) || Bag.items[it.id]?.rarity === 'Raro';
    if (precious && state.recycleArmed !== state.focus) {
      state.recycleArmed = state.focus;
      flash('Aperte de novo para desmanchar ' + (Bag.items[it.id]?.name || 'o item') + '.', false);
      return false;
    }
    state.recycleArmed = null;
    const bag = state.world.bag;
    const list = Bag.dismantle(bag, state.focus);
    if (!list) {
      flash('Mochila cheia: abra espaço para receber os materiais.', false);
      return false;
    }
    // Desmanchar uma arma única ensina o dom dela à forja (campaign.js guarda na volta ao Pátio).
    if (root.AuroraForja?.DONS[it.id]) (state.world.dons ||= []).push(it.id);
    flash('Desmanchado: ' + list.map(r => `+${r.qty} ${Bag.items[r.id].name}`).join(', '), true);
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
    const effect = EQUIPPABLE.includes(d.type) ? [statText(d), extra].filter(Boolean).join(' · ') : root.AuroraTuning.hero.brews?.[it.id] ? '+' + root.AuroraTuning.hero.brews[it.id] + ' de energia' : '';
    const label = actionLabel();
    const parts = it.from === 'slot' ? Bag.yieldOf(it.id) : [];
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
      parts.length ? `<button class="detail-act recycle" id="detailRecycle" title="Transformar em materiais">${touch ? '' : `<kbd>${pad ? lbl('y') : 'F'}</kbd>`}Desmanchar${parts.map(r => ` <span class="mini">${Icons.item(r.id)}</span>${r.qty}`).join('')}</button>` : '',
    ].filter(Boolean).join('');
    el.innerHTML = `
      <div class="detail-head">
        <div class="detail-icon">${Icons.item(it.id)}</div>
        <div><h3 style="color:${RARITY_COLOR[d.rarity] || '#4a3a2e'}">${d.name}</h3>
        <small>${it.qty > 1 ? `×${it.qty} · ` : ''}${TYPE_LABEL[d.type] || ''} · ${d.rarity}${effect ? ' · ' + effect : ''}</small></div>
      </div>
      ${compare || `<p>${d.description}</p>`}
      ${d.gift ? `<p class="gift"><b>Dom</b> ${d.gift}</p>` : ''}
      ${btns ? `<div class="detail-actions">${btns}</div>` : ''}`;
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
    // Ao abrir a aba, o cursor já está na criatura da página da direita; daí em diante os dois andam juntos.
    if (state.pickBeast) {
      if (!seen.has(state.bestiary)) state.bestiary = keys.find(k => seen.has(k)) || keys[0];
      state.focus = Math.max(0, keys.indexOf(state.bestiary)); state.pickBeast = false;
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
           <div><dt>Elemento</dt><dd>${root.AuroraPets.ELEMENTS[root.AuroraPets.foeElement(state.bestiary)]?.name || '—'}</dd></div>
           <div><dt>Ritmo</dt><dd>${b.pace || '—'}</dd></div>
         </dl>
         <p class="lore">${b.text}</p>`
      : `<header><h2>???</h2></header><p class="lore">Ainda não encontrado nesta jornada.</p>`;
    drawPortraits(seen);
    document.querySelectorAll('#menuPages .beast').forEach((el) => {
      el.addEventListener('click', () => { state.bestiary = el.dataset.b; state.focus = +el.dataset.i; render(); });
    });
  }

  // Retratos: cada criatura com o próprio desenho do jogo. As da Floresta só carregam lá; o diário
  // as busca na hora e redesenha quando chegam (antes caíam todas no mesmo pilar de pedra).
  let forestPortraits = null, portraitSeen = new Set();
  const portrait = (g, k, size) => {
    if (root.AuroraMonsterArt?.portrait(g, k, size) || root.AuroraForestArt?.portrait(g, k, size)) return true;
    if (k === 'regente' || k === 'vigia') return root.AuroraBossSheets?.portrait(g, k, size, k === 'regente' ? 'idle2' : 'idle1');
    return false;
  };
  function drawPortraits(seen) {
    portraitSeen = seen;
    let missingForest = false;
    const waiting = [];
    document.querySelectorAll('#menuPages canvas[data-p]').forEach((cv) => {
      const g = cv.getContext('2d');
      g.clearRect(0, 0, cv.width, cv.height);
      g.imageSmoothingEnabled = false;
      const k = cv.dataset.p;
      g.save();
      if (!seen.has(k)) { g.globalAlpha = 0.25; g.filter = 'brightness(0)'; }
      if (portrait(g, k, cv.width)) {}
      else if (root.AuroraBossSheets?.ATLAS[k]) waiting.push(root.AuroraBossSheets.load(k).done);
      else if (k === 'eco') g.drawImage(R.assets.echo, 0, 0, 48, 48, 0, 0, cv.width, cv.height);
      else if (root.AuroraForestCreatures?.types?.includes(k)) missingForest = true;
      else g.drawImage(R.assets.tiles[7], 8, 4, 48, 56, cv.width * 0.12, 0, cv.width * 0.76, cv.height);
      g.restore();
    });
    if (waiting.length) Promise.all(waiting).then(() => { if (state.open && state.tab === 'bestiary') drawPortraits(portraitSeen); }).catch(() => {});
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
    const icon=(kind,done=false)=>'<svg class="map-icon" viewBox="0 0 12 9" aria-hidden="true">'+model.glyphs[kind].flatMap((row,y)=>[...row].map((c,x)=>c==='0'?'':`<rect x="${x}" y="${y}" width="1" height="1" fill="${c==='1'?'#49362f':done?'#587c55':'#d69245'}"/>`)).join('')+'</svg>';
    const badges=r=>model.markers(r).map(m=>`<span class="map-badge ${m.kind}${m.done?' done':''}" title="${m.label}" aria-label="${m.label}">${icon(m.glyph||m.kind,m.done)}${m.done?'<span aria-hidden="true">✓</span>':''}</span>`).join('');
    left.innerHTML=`<header><h2>Mapa</h2></header><canvas id="bigMap" width="480" height="350" role="img" aria-label="Trilha explorada; os números correspondem aos nomes na página ao lado"></canvas><div id="mapSelection" aria-live="polite"></div>`;
    right.innerHTML=`<header><h2>Salas</h2><span class="count">${known.length}</span></header><div class="map-room-list">${known.map((r,i)=>`<button class="map-room" data-map-room="${i}" data-i="${i}" aria-pressed="false"><b>${String(i+1).padStart(2,'0')}</b><span>${esc(title(r))}${r===w.room?'<small>Você está aqui</small>':''}</span><span class="map-badges">${badges(r)}</span></button>`).join('')}</div>`;
    const cv=$('bigMap'),g=cv.getContext('2d'),xs=known.map(r=>r.gx),ys=known.map(r=>r.gy);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    const cw=Math.min(74,460/(maxX-minX+1)),ch=Math.min(64,326/(maxY-minY+1));
    const ox=(480-cw*(maxX-minX+1))/2,oy=(350-ch*(maxY-minY+1))/2;
    const at=r=>({x:Math.round(ox+(r.gx-minX+.5)*cw),y:Math.round(oy+(r.gy-minY+.5)*ch)});
    const buttons=[...right.querySelectorAll('[data-map-room]')];
    function select(index,scroll=false){
      const selected=known[index];state.mapRoom=selected;
      g.clearRect(0,0,480,350);g.lineWidth=3;g.strokeStyle='#90704b';
      for(const route of model.connections(w)){
        const blocked=route.blocked;
        const p=at(route.a),q=at(route.b),x=Math.round((p.x+q.x)/2)-6,y=Math.round((p.y+q.y)/2)-4;
        g.lineWidth=3;g.strokeStyle=blocked?'#a15d42':'#587754';g.setLineDash(blocked?[3,3]:[]);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();g.setLineDash([]);
        g.fillStyle='#f4dfb0';g.fillRect(x-1,y-1,14,11);
        model.glyphs[blocked?'passageLocked':'passageOpen'].forEach((row,dy)=>[...row].forEach((c,dx)=>{if(c!=='0'){g.fillStyle=c==='1'?'#49362f':blocked?'#bd7844':'#75936b';g.fillRect(x+dx,y+dy,1,1);}}));
      }
      known.forEach((r,i)=>{const p=at(r),bw=Math.floor(cw-18),bh=Math.floor(ch-18);
        g.fillStyle=r===w.room?'#c9733a':'#b89a6c';g.fillRect(p.x-bw/2,p.y-bh/2,bw,bh);g.lineWidth=r===selected?3:2;g.strokeStyle=r===selected?'#8c3d31':'#5f4934';g.strokeRect(p.x-bw/2-1,p.y-bh/2-1,bw+2,bh+2);
        g.font='18px Pixelify,monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=r===w.room?'#fff3d4':'#342821';g.fillText(String(i+1).padStart(2,'0'),p.x,p.y-3);
        const marks=model.markers(r),scale=1;marks.forEach((m,j)=>{const x=Math.round(p.x-marks.length*14/2+j*14+1),y=Math.round(p.y+9);model.glyphs[m.glyph||m.kind].forEach((row,dy)=>[...row].forEach((c,dx)=>{if(c!=='0'){g.fillStyle=c==='1'?'#49362f':m.done?'#75936b':'#f3d28a';g.fillRect(x+dx*scale,y+dy*scale,scale,scale);}}));});
      });
      buttons.forEach((b,i)=>{
        b.setAttribute('aria-pressed',i===index?'true':'false');
      });
      const directions={n:'Norte',e:'Leste',s:'Sul',w:'Oeste'};
      const exits=model.passages(w,selected).sort((a,b)=>'nesw'.indexOf(a.dir)-'nesw'.indexOf(b.dir));
      const passageList=!exits.length?'':'<div class="map-passages"><small>Saídas</small>'+('<ul>'+exits.map(exit=>'<li data-passage="'+(exit.blocked?'blocked':'open')+'">'+icon(exit.blocked?'passageLocked':'passageOpen',!exit.blocked)+'<span><b>'+directions[exit.dir]+' → '+String(known.indexOf(exit.to)+1).padStart(2,'0')+'</b><em>'+(exit.blocked?'Bloqueada':'Liberada')+(exit.reason?' · '+esc(exit.reason):'')+'</em></span></li>').join('')+'</ul>')+'</div>';
      $('mapSelection').innerHTML=`<strong>${String(index+1).padStart(2,'0')} · ${esc(title(selected))}</strong><span>${selected===w.room?'Você está aqui · ':''}${selected.cleared?'Sala livre':'Sala em exploração'}</span><div>${badges(selected)}</div>${passageList}`;
      if(scroll)buttons[index].scrollIntoView({block:'nearest',inline:'nearest'});
    }
    buttons.forEach((b,i)=>{b.onclick=()=>{state.focus=i;select(i);};b.onfocus=()=>{state.focus=i;select(i,true);};});
    cv.onclick=e=>{const rect=cv.getBoundingClientRect(),scale=Math.min(rect.width/480,rect.height/350),x=(e.clientX-rect.left-(rect.width-480*scale)/2)/scale,y=(e.clientY-rect.top-(rect.height-350*scale)/2)/scale;const i=known.findIndex(r=>{const p=at(r);return Math.abs(x-p.x)<(cw-8)/2&&Math.abs(y-p.y)<(ch-8)/2;});if(i>=0){state.focus=i;select(i,true);}};
    select(Math.max(0,known.indexOf(state.mapRoom||w.room)));
  }

  // ---------- Opções ----------

  /* Os mesmos ajustes do caderno de Opções (../options.js): ←/→ ajustam, Enter avança. */
  const OPTION_ROWS = ['music', 'sfx', 'sound', 'fullscreen', 'shake'];
  function renderOptions(left, right) {
    const O = root.AuroraOptions;
    left.innerHTML = `<header><h2>Opções</h2></header><div class="options">${O ? O.rowsHtml(OPTION_ROWS, 'opt') : ''}</div>`;
    right.innerHTML = `<header><h2>Controles</h2></header>
      <ul class="keys">${(O ? O.bindings() : []).map(([name, key]) => `<li><span>${name}</span><kbd>${key}</kbd></li>`).join('')}</ul>`;
    const rows = [...left.querySelectorAll('.opt')];
    rows.forEach((el, i) => { el.dataset.i = i; });
    if (O) O.bindRows(left, () => { const i = rows.indexOf(document.activeElement); if (i >= 0) state.focus = i; render(); });
  }

  function renderRecords(left,right){
    const defs=state.world.recordCatalog||Object.values(root.AuroraRoomRecords?.entries||{}),known=state.world.records||[];
    const entry=defs.find(e=>e.id===state.world.activeRecord&&known.includes(e.id))||defs.find(e=>known.includes(e.id));
    left.innerHTML='<header><h2>Registros</h2><span class="count">'+known.length+'/'+defs.length+'</span></header><div class="record-list">'+defs.map(e=>'<button class="record-entry" data-record="'+e.id+'" '+(known.includes(e.id)?'':'disabled')+'>'+ (known.includes(e.id)?e.title:'???')+'</button>').join('')+'</div>';
    right.innerHTML=entry?'<header><h2>'+entry.title+'</h2></header><article class="record-text"><small>'+entry.place+'</small><p>'+entry.text+'</p></article>':'<p class="record-empty">Nenhum registro lido.</p>';
    left.querySelectorAll('.record-entry:not(:disabled)').forEach((b,i)=>b.addEventListener('click',()=>{state.world.activeRecord=b.dataset.record;state.focus=i;render();}));
  }

  /* Habilidades: a mesma lista do Pátio (0.57.2). À esquerda, só o que existe para escolher; a opção com a
     faixa é a que a página da direita mostra; Enter/A aprende. */
  const techniques = () => Progression.ELEMENTS.flatMap(e => e.skills.map(id => ({ id, element: e })));
  const canLearn = () => state.world.progression.points > 0 && !C.knowsSkill(state.world.hero, state.technique);
  function chooseTechnique(id, sound = true) {
    if (state.technique !== id && sound) root.AuroraSound?.ui('hover');
    state.technique = id; state.focus = Math.max(0, techniques().findIndex(t => t.id === id));
    render();
  }
  function learnTechnique() {
    // Quem vem apertando o botão para pegar o pergaminho não escolhe sem querer.
    if (performance.now() < (state.learnAt || 0) || !canLearn() || !Progression.learn(state.world, state.technique)) return;
    root.AuroraSound?.ui('click'); render();
    flash('Habilidade aprendida: ' + root.AuroraTuning.skills[state.technique].name, true);
  }
  function renderTechniques(left, right) {
    const w = state.world, points = w.progression.points, list = techniques(), art = 'assets/study/';
    const at = Math.max(0, list.findIndex(t => t.id === state.technique)), { id, element } = list[at];
    state.technique = id; state.focus = at;
    const skill = root.AuroraTuning.skills[id], known = C.knowsSkill(w.hero, id), left_ = list.some(t => !C.knowsSkill(w.hero, t.id));
    const cards = Math.round(skill.cost / (root.AuroraTuning.technique?.card || 25)), pad = root.AuroraGamepad?.active, key = (b, k) => pad ? root.AuroraGamepad.label(b) : k;
    left.innerHTML = `<header><h2>${points && left_ ? 'Escolha uma' : 'Habilidades'}</h2>${left_ ? `<span class="count">${points === 1 ? '1 ponto' : points + ' pontos'}</span>` : ''}</header>
      <div class="tech-list" role="radiogroup" aria-label="Habilidades">${list.map(t => `<button type="button" class="tech-opt" role="radio" aria-checked="${t.id === id}" tabindex="${t.id === id ? 0 : -1}" data-technique="${t.id}">
        <img src="${art}${t.id}.png" alt=""><span><b>${root.AuroraTuning.skills[t.id].name}</b><small>${t.element.name}${C.knowsSkill(w.hero, t.id) ? '<em>Aprendida</em>' : ''}</small></span></button>`).join('')}</div>`;
    right.innerHTML = `<header><h2>${skill.name}</h2></header>
      <article class="tech-detail" data-element="${element.id}">
        <div class="tech-plate"><img src="${art}${id}.png" alt=""></div>
        <p>${Progression.SKILLS[id].description}</p>
        <p class="tech-cost">Gasta <span class="tech-cards" aria-hidden="true">${'<i></i>'.repeat(cards)}</span> ${cards} ${cards > 1 ? 'cartas' : 'carta'} de energia</p>
        ${known ? `<p class="tech-keys"><span><kbd>${key('rt', 'Q')}</kbd> Usar</span>${w.hero.learnedSkills.length > 1 ? `<span><kbd>${key('y', 'R')}</kbd> Trocar de habilidade</span>` : ''}</p>`
          : `<button type="button" class="tech-learn" tabindex="-1" data-learn="${id}" ${points ? '' : 'disabled'}>${points ? `Aprender<kbd>${key('a', 'Enter')}</kbd>` : 'Falta 1 ponto'}</button>`}
      </article>`;
    left.querySelectorAll('.tech-opt').forEach(o => o.addEventListener('click', () => chooseTechnique(o.dataset.technique)));
    right.querySelector('.tech-learn')?.addEventListener('click', learnTechnique);
  }

  // ---------- Acampamento: forja de campo e cozinha (masmorra/acampamento.js) ----------
  // A mesma regra das outras escolhas: lista à esquerda, um cursor, detalhe à direita, Enter/A confirma.
  const Camp = root.AuroraCamp, SLOT_NAME = { weapon: 'Arma', armor: 'Traje' };
  const stationKeys = () => state.station === 'forge' ? Camp.SLOTS : Camp.RECIPES.map(r => r.id);
  const stationOk = id => state.station === 'forge' ? Camp.piece(state.world, id).ok : Camp.recipe(state.world, id).ok;
  const have = (id, n, tem) => `<li class="${tem < n ? 'lack' : ''}"><span class="mini">${Icons.item(id)}</span><span>${id === 'coin' ? 'Moedas' : Bag.items[id].name}</span><b>${tem}/${n}</b></li>`;
  function choosePick(id) {
    if (id === state.pick) return;
    root.AuroraSound?.ui('hover'); state.pick = id; state.focus = stationKeys().indexOf(id); render();
  }
  function useStation() {
    if (performance.now() < (state.learnAt || 0)) return;
    const id = state.pick, forge = state.station === 'forge';
    if (!(forge ? Camp.forge(state.world, id) : Camp.cook(state.world, id))) { root.AuroraSound?.ui('deny'); return; }
    root.AuroraSound?.camp?.(state.station); state.pulse = id; render();
    const el = document.querySelector('#menuPages .camp-plate'); el?.classList.add('done');
    state.pulse = null;
  }
  function renderStation(left, right) {
    const w = state.world, forge = state.station === 'forge', keys = stationKeys();
    if (!keys.includes(state.pick)) state.pick = keys.find(stationOk) || keys[0];
    state.focus = keys.indexOf(state.pick);
    const pad = root.AuroraGamepad?.active, enter = pad ? root.AuroraGamepad.label('a') : 'Enter';
    const row = id => {
      const p = forge ? Camp.piece(w, id) : Camp.recipe(w, id), on = id === state.pick;
      const name = forge ? (p.def ? p.def.name + (p.rank ? ` +${p.rank}` : '') : 'Nada equipado') : p.def.name;
      const sub = forge ? SLOT_NAME[id] : `No cinto: ${p.have}`;
      return `<button type="button" class="tech-opt camp-opt${p.ok ? '' : ' off'}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-pick="${id}">
        <i class="camp-art">${forge ? (p.def ? Icons.item(p.id) : '') : Icons.item(id)}</i><span><b>${name}</b><small>${sub}</small></span></button>`;
    };
    left.innerHTML = `<header><h2>${Camp.STATIONS[state.station].title}</h2><span class="count"><b class="gold">${w.bag.gold}</b> moedas</span></header>
      <div class="tech-list" role="radiogroup" aria-label="${Camp.STATIONS[state.station].title}">${keys.map(row).join('')}</div>`;
    const p = forge ? Camp.piece(w, state.pick) : Camp.recipe(w, state.pick), G = Camp.GAIN;
    const change = (label, a, b) => `<li><span>${label}</span><b>${a}<i>▸</i><em>${b}</em></b></li>`;
    const max = forge && p.rank >= Camp.MAX_RANK;
    const gains = !forge || !p.def || max ? '' : `<ul class="camp-need">${state.pick === 'weapon' ? change('Ataque', shown(p.def) + p.rank * G.attack, shown(p.def) + (p.rank + 1) * G.attack)
      : change('Defesa', (p.def.defense || 0) + p.rank * G.defense, (p.def.defense || 0) + (p.rank + 1) * G.defense) + change('Vida', w.hero.maxHp, w.hero.maxHp + G.vitality[p.rank])}</ul>`;
    const need = forge ? (p.def && !max ? have('coin', p.cost.coin, p.have.coin) + have('ore', p.cost.ore, p.have.ore) : '') : p.need.map(q => have(q.id, q.n, q.have)).join('');
    right.innerHTML = `<header><h2>${p.def ? p.def.name : 'Nada equipado'}</h2></header>
      <article class="tech-detail camp-detail" data-station="${state.station}">
        <div class="camp-plate"><i></i>${p.def ? Icons.item(forge ? p.id : state.pick) : ''}${forge ? `<span class="camp-rank">${Array.from({ length: Camp.MAX_RANK }, (_, i) => `<b class="${i < p.rank ? 'on' : ''}"></b>`).join('')}</span>` : ''}</div>
        ${forge ? gains : `<p>${p.def.description}</p>`}
        ${need ? `<ul class="camp-need">${need}</ul>` : ''}
        <button type="button" class="tech-learn" tabindex="-1" ${p.ok ? '' : 'disabled'}>${p.ok ? `${forge ? 'Forjar' : 'Preparar'}<kbd>${enter}</kbd>` : p.reason}</button>
      </article>`;
    left.querySelectorAll('.camp-opt').forEach(o => o.addEventListener('click', () => choosePick(o.dataset.pick)));
    right.querySelector('.tech-learn').addEventListener('click', useStation);
  }

  // ---------- Renderização e foco ----------

  function render(flip) {
    if (!state.world) return;
    document.querySelectorAll('#menuTabs .tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === state.tab));
    const left = $('pageLeft'), right = $('pageRight');
    ({ bag: renderBag, bestiary: renderBestiary, map: renderMap, records: renderRecords, techniques: renderTechniques, station: renderStation, options: renderOptions })[state.tab](left, right);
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
    if (state.tab === 'techniques' || state.tab === 'station') return [...document.querySelectorAll('#menuPages .tech-opt')];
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
    if(state.tab==='techniques'||state.tab==='station') {
      if(!fromScroll)el.focus({preventScroll:true});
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
      if (it && it.from === 'slot' && Bag.yieldOf(it.id).length) {
        cmds.push([pad ? lbl('y') : 'F', 'Desmanchar', 'recycle']);
      }
      cmds.push([pad ? lbl('x') : 'R', 'Organizar', 'sort']);
    }
    if (state.tab === 'techniques' && canLearn()) cmds.push([pad ? lbl('a') : 'Enter', 'Aprender', 'learn']);
    if (state.tab === 'station' && stationOk(state.pick)) cmds.push([pad ? lbl('a') : 'Enter', state.station === 'forge' ? 'Forjar' : 'Preparar', 'station']);
    if(!state.mapOnly)cmds.push([pad ? lbl('lb') : 'Q', 'Aba anterior', 'prev'], [pad ? lbl('rb') : 'E', 'Próxima aba', 'next']);
    cmds.push([pad ? lbl('b') : state.mapOnly ? 'Esc' : 'I', state.tab === 'station' ? 'Fechar' : state.mapOnly ? 'Voltar à pausa' : 'Fechar', 'close']);
    const bar = $('menuCommands');
    bar.innerHTML = cmds.map(([k, label, id]) => `<button class="cmd" data-c="${id}">${touch ? '' : `<kbd>${k}</kbd>`}<span>${label}</span></button>`).join('');
    bar.querySelectorAll('.cmd').forEach((b) => b.addEventListener('click', () => command(b.dataset.c)));
  }

  function command(c) {
    if (c === 'act') act();
    else if (c === 'learn') learnTechnique();
    else if (c === 'station') useStation();
    else if (c === 'recycle') recycleFocused();
    else if (c === 'sort') { Bag.sort(state.world.bag); state.focus = 0; flash('Mochila organizada', true); render(); }
    else if (c === 'prev') cycleTab(-1);
    else if (c === 'next') cycleTab(1);
    else if (c === 'close') close();
  }

  function moveFocus(dx, dy) {
    const list = focusables();
    if (!list.length) return;
    if (state.tab === 'techniques') { chooseTechnique(list[(state.focus + dy + dx + list.length) % list.length].dataset.technique); return; }
    if (state.tab === 'station') { choosePick(list[(state.focus + dy + dx + list.length) % list.length].dataset.pick); return; }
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
    if (state.tab === 'options' && map[code] && map[code][0] && root.AuroraOptions) {
      const row = focusables()[state.focus];
      if (row?.dataset.opt && root.AuroraOptions.step(row.dataset.opt, map[code][0])) { root.AuroraSound?.ui('click'); render(); }
      return true;
    }
    if (map[code]) { moveFocus(...map[code]); return true; }
    if (state.mapOnly && (code === 'KeyQ' || code === 'KeyE')) return true;
    if (code === 'KeyQ') { cycleTab(-1); return true; }
    if (code === 'KeyE') { cycleTab(1); return true; }
    if (code === 'KeyJ' || code === 'Enter' || code === 'Space') {
      if (state.tab === 'bag') act();
      else if (state.tab === 'techniques') learnTechnique();
      else if (state.tab === 'station') useStation();
      else focusables()[state.focus]?.click();
      return true;
    }
    if (code === 'KeyF' || code === 'Delete' || code === 'Backspace') {
      if (state.tab === 'bag') recycleFocused();
      return true;
    }
    if (code === 'KeyR') { if (state.tab === 'bag') command('sort'); return true; }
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
    state,
  };
})(window);
