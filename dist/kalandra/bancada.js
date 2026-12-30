/* Bancada da Forja no Pátio (0.64): criar, vestir, desmanchar, aprimorar e o caderno que explica o ofício.
 * Segue a regra das outras estações: uma lista, um cursor. Na criação, cada linha é uma parte da peça; esquerda e direita
 * trocam a parte, Enter bate o ferro. As contas ficam em masmorra/forja.js e o save em campaign.js. */
(function (root) {
  'use strict';
  function create(h) { // h: funções da folha de estações (home.js)
    const F = root.AuroraForja, Art = root.AuroraForjaArt, Icons = root.AuroraIcons, Bag = root.SanctuaryBag, C = root.AuroraCampaign, S = root.KalandraAudio, Pets = root.AuroraPets;
    const { esc, icon, option, optionList, mainAction } = h;
    const TIPO = { weapon: { name: 'Arma', criar: 'Criar arma', sub: '8 formas, 7 metais, miolos e dons' }, armor: { name: 'Traje', criar: 'Criar traje', sub: 'Defesa, vida e forro contra um elemento' }, charm: { name: 'Talismã', criar: 'Criar talismã', sub: 'Energia, sorte e afinação' } };
    const PARTE = { weapon: { forma: 'Forma', metal: 'Metal', miolo: 'Miolo', dom: 'Dom' }, armor: { forma: 'Forma', metal: 'Metal', miolo: 'Forro' }, charm: { forma: 'Forma', metal: 'Metal', miolo: 'Pedra' } };
    const art = id => `<span class="fj-art">${Icons.item(id)}</span>`, nome = id => Bag.items[id]?.name || id, lower = t => t[0].toLowerCase() + t.slice(1);
    let modo = null, r = null, martelo = null, folha = 0;
    const guardadas = {};

    /* ---------- Partes disponíveis ---------- */
    const doms = state => [null, ...Object.keys(F.DONS).filter(d => state.dons.includes(d))];
    const valores = (parte, state) => parte === 'forma' ? Object.keys(F.FORMAS[r.tipo]) : parte === 'metal' ? Object.keys(F.METAIS) : parte === 'miolo' ? Object.keys(F.MIOLOS[r.tipo]) : doms(state);
    const parteDe = (parte, v) => parte === 'forma' ? F.FORMAS[r.tipo][v] : parte === 'metal' ? F.METAIS[v] : parte === 'miolo' ? F.MIOLOS[r.tipo][v] : v ? { name: F.DONS[v], text: Bag.items[v].gift } : { name: 'Nenhum', text: 'Desmanche uma arma de mini-chefe para a forja aprender o dom dela.' };

    /* ---------- Atributos ---------- */
    const dano = a => Math.round(25 * a / 14);
    function linhas(def, novo) {
      const w = novo ? def.arma : root.AuroraTuning.weapons[def.id] || {};
      const base = def.type === 'weapon' ? [['Ataque', dano(def.attack || 0)], ['Ritmo', w.tempo ? Math.round(100 / w.tempo) : 100], ['Alcance', Math.round((w.reach || 1) * 100)]]
        : def.type === 'armor' ? [['Defesa', def.defense || 0], ['Vida', def.vida || 0]] : [['Alvorada', def.energy || 0]];
      return [...base, ['Crítico', def.crit || 0], ['Sorte', def.luck || 0], ['Velocidade', def.atkSpeed || 0]];
    }
    function comparar(def, tipo, state) {
      const id = state.bag?.equipment[tipo], atual = id && Bag.items[id] ? linhas({ ...Bag.items[id], id }, false) : null;
      return `<dl class="sv-stats fj-stats">${linhas(def, !!def.arma || !def.id).map(([k, v], i) => {
        const a = atual?.[i][1] ?? 0, d = v - a;
        return `<div><dt>${k}</dt><dd>${v}${d ? `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}</em>` : ''}</dd></div>`; }).join('')}</dl>`;
    }
    function custo(need, gold, state) {
      const li = (img, n, tem, label) => `<span class="${tem < n ? 'lack' : ''}" aria-label="${n} ${label}, você tem ${tem}" title="${esc(label)}">${img}<b>${n}</b><small>/ ${tem}</small></span>`;
      return `<div class="sv-cost fj-cost" aria-label="Custo">${li(icon('coin'), gold, state.bag?.gold || 0, 'moedas')}${Object.entries(need).map(([id, n]) => li(art(id), n, state.supplies[id] || 0, nome(id))).join('')}</div>`;
    }
    const bau = state => `<div class="fj-bau" aria-label="Baú de materiais">${F.MATERIAIS.map(id => `<span class="${state.supplies[id] ? '' : 'is-zero'}" title="${esc(nome(id))}">${art(id)}<b>${state.supplies[id] || 0}</b></span>`).join('')}</div>`;

    /* ---------- Folhas ---------- */
    const itens = state => (state.bag?.slots || []).map((s, i) => s && Object.hasOwn(TIPO, Bag.items[s.id]?.type) ? { i, id: s.id, def: { ...Bag.items[s.id], id: s.id } } : null).filter(Boolean);
    function inicio(state, pick) {
      const n = itens(state).length, opts = [
        ...Object.entries(TIPO).map(([t, d]) => ['criar-' + t, `<span class="fj-art">${Art.recipe({ tipo: t, forma: { weapon: 'espadao', armor: 'manto', charm: 'pingente' }[t], metal: 'prata', miolo: { weapon: 'gema', armor: 'mare', charm: 'mare' }[t] })}</span>`, d.criar, d.sub]),
        ['vestir', icon('armor'), 'Vestir', n ? `${n} ${n === 1 ? 'peça guardada' : 'peças guardadas'}` : 'Nenhuma peça guardada'],
        ['desmanchar', icon('ore'), 'Desmanchar', 'A peça volta a ser material'],
        ['aprimorar', icon('anvil'), 'Aprimorar', 'Sobe o nível do que está em uso'],
        ['caderno', icon('rune'), 'Caderno do ofício', 'Como tudo se combina'],
      ];
      if (!opts.some(o => o[0] === pick)) h.pick(pick = 'criar-weapon');
      return optionList('Forja', opts.map(o => option(...o)).join('')) + `<div class="sv-detail">${bau(state)}${mainAction('Abrir', 'bench', !!state.bag, 'Conclua o primeiro capítulo para trazer a mochila ao Pátio.')}</div>`;
    }
    function criar(state, pick) {
      const partes = F.PARTES[r.tipo];
      if (!partes.includes(pick)) h.pick(pick = 'forma');
      const def = F.monta(r), check = C.craftCheck(state, r), rot = PARTE[r.tipo], sel = parteDe(pick, r[pick]);
      const list = partes.map(p => { const v = parteDe(p, r[p]), n = valores(p, state).length;
        return option(p, p === 'forma' ? `<span class="fj-art">${Art.recipe({ ...r, metal: 'ferro', miolo: 'nada' })}</span>` : p === 'metal' ? art(Object.keys(F.METAIS[r.metal].need).at(-1)) : p === 'miolo' ? (r.miolo === 'nada' ? '<span class="fj-art"></span>' : art(Object.keys(v.need)[0])) : r.dom ? art(r.dom) : '<span class="fj-art"></span>',
          esc(v.name), rot[p], `<span class="fj-troca${n > 1 ? '' : ' is-so'}"><i data-troca="-1" aria-hidden="true"></i><small>${valores(p, state).indexOf(r[p]) + 1}/${n}</small><i data-troca="1" aria-hidden="true"></i></span>`); }).join('');
      const falta = !state.bag ? 'Conclua o primeiro capítulo.' : check.full ? 'A mochila está cheia. Desmanche alguma peça.' : check.gold ? `Faltam ${check.gold} moedas.` : check.lack.length ? 'Falta ' + check.lack.map(l => `${l.n} de ${nome(l.id)}`).join(', ') + '.' : '';
      return optionList(TIPO[r.tipo].criar, list) + `<p class="fj-parte">${esc(sel.text || '')}</p><div class="sv-detail fj-previa">
        <div class="fj-peca"><span class="fj-grande">${Art.recipe(r)}</span><div><b class="r-${def.rarity}">${esc(def.name)}</b>${def.gift ? `<small>Dom: ${esc(F.DONS[r.dom])}</small>` : ''}${def.contra || def.afina ? `<small>${icon(Pets.ELEMENTS[def.contra || def.afina].icon)} ${esc(Pets.ELEMENTS[def.contra || def.afina].name)}</small>` : ''}</div></div>
        ${comparar(def, r.tipo, state)}${custo(check.cost.need, check.cost.gold, state)}${mainAction('Forjar', 'bench', check.ok, falta)}</div>`;
    }
    function vestir(state, pick) {
      const list = itens(state);
      if (!list.length) return `<p class="sv-note">Nenhuma peça guardada na mochila.</p>`;
      if (!list.some(x => 'p' + x.i === pick)) h.pick(pick = 'p' + list[0].i);
      const x = list.find(q => 'p' + q.i === pick), quebra = modo === 'desmanchar', dom = quebra && Object.hasOwn(F.DONS, x.id) && !state.dons.includes(x.id);
      return optionList(quebra ? 'Desmanchar' : 'Vestir', list.map(q => option('p' + q.i, art(q.id), esc(q.def.name) + (state.gear[q.id]?.rank ? ` <em>+${state.gear[q.id].rank}</em>` : ''), TIPO[q.def.type].name)).join('')) + `<div class="sv-detail">` +
        (quebra ? `<div class="sv-cost fj-cost" aria-label="Você recebe">${Bag.yieldOf(x.id).map(q => `<span title="${esc(nome(q.id))}">${art(q.id)}<b>+${q.qty}</b><small>${esc(nome(q.id))}</small></span>`).join('')}</div>
          ${dom ? `<p class="fj-dom">A forja aprende o dom <b>${esc(F.DONS[x.id])}</b> e pode colocá-lo em outras armas.</p>` : ''}${mainAction('Desmanchar', 'bench', true, '', { ask: 'Desmanchar mesmo?' })}`
          : `<p class="sv-text">${esc(x.def.gift || x.def.description)}</p>${comparar(x.def, x.def.type, state)}${mainAction('Vestir', 'bench', true, '')}`) + '</div>';
    }
    const CADERNO = [
      ['Materiais', 'Cada criatura solta o que juntou na vida. A Prata-das-Marés só existe no Arquivo; o Vidro-Vivo, nos Jardins; o Âmbar da Chuva, na Floresta; o Gelo Negro, na Montanha. As criaturas marcadas e os mini-chefes sempre deixam algum.'],
      ['Forma e metal', 'A forma decide como a arma luta: o punhal é rápido, o martelo é lento, a lança alcança longe. O metal decide a força. Uma forma pesada pede paciência; uma leve pede coragem para chegar perto.'],
      ['Miolo e dom', 'O miolo põe um traço na arma. O dom é o segredo de uma arma única: desmanche a dela uma vez e a forja o aprende para sempre.'],
      ['Têmpera', 'São três marteladas. Bata quando o ferro chegar ao branco. Quanto mais acertos, melhor a peça; com os três, ela sai uma obra-prima. Errar não estraga nada.'],
      ['Elementos', 'A arma em uso toma o elemento do companheiro que viaja com a Aurora. A Água apaga o Fogo, o Fogo devora o Vento, o Vento desgasta a Terra e a Terra bebe a Água.'],
      ['Desmanche', 'Nada se perde. Uma peça desmanchada devolve parte do que tinha dentro. O que saiu da forja devolve metade dos materiais.'],
    ];
    function caderno(state, pick) {
      if (!/^c\d$/.test(pick || '')) h.pick(pick = 'c0');
      const n = +pick[1];
      const roda = n === 4 ? `<div class="fj-roda" role="img" aria-label="Água vence Fogo, Fogo vence Vento, Vento vence Terra, Terra vence Água">${['water', 'fire', 'wind', 'earth', 'water'].map((e, i) => `${i ? '<b aria-hidden="true">▸</b>' : ''}<span>${icon(Pets.ELEMENTS[e].icon)}<small>${Pets.ELEMENTS[e].name}</small></span>`).join('')}</div>` : '';
      return optionList('Caderno do ofício', CADERNO.map((c, i) => option('c' + i, icon(['ore', 'sword', 'rune', 'anvil', 'flame', 'coin'][i]), c[0], '')).join(''), 2) + `<div class="sv-detail"><p class="sv-text">${CADERNO[n][1]}</p>${roda}</div>`;
    }

    /* ---------- As três marteladas ---------- */
    const CELULAS = 22;
    function temperar() {
      const li = F.GOLPES.map((_, i) => `<i class="${martelo.golpes[i] === undefined ? i === martelo.golpes.length ? 'agora' : '' : martelo.golpes[i] ? 'bom' : 'ruim'}"></i>`).join('');
      return `<div class="fj-forja" aria-live="polite"><p class="fj-nome">${esc(F.monta(r).name)}</p><span class="fj-ferro">${Art.recipe(r)}</span>
        <div class="fj-calor">${Array.from({ length: CELULAS }, () => '<i></i>').join('')}</div><div class="fj-golpes" aria-label="Marteladas">${li}</div>${mainAction('Bater', 'bench', true, '')}</div>`;
    }
    function pinta(now) {
      if (!martelo) return;
      const i = martelo.golpes.length, el = root.document.querySelector('.fj-calor');
      if (i < 3 && el && !martelo.pausa) {
        const k = F.calor(i, (now - martelo.desde) / 1000), alvo = 1 - F.GOLPES[i].faixa, acesas = Math.round(k * CELULAS);
        [...el.children].forEach((c, j) => { c.className = ((j + .5) / CELULAS >= alvo ? 'alvo ' : '') + (j < acesas ? 'on t' + Math.min(4, Math.floor(j / CELULAS * 5)) : ''); });
        root.document.querySelector('.fj-ferro')?.style.setProperty('--calor', k.toFixed(2));
      }
      folha = requestAnimationFrame(pinta);
    }
    function bate() {
      const i = martelo.golpes.length; if (martelo.pausa || i >= 3) return;
      const bom = F.acerta(i, (performance.now() - martelo.desde) / 1000);
      martelo.golpes.push(bom); martelo.pausa = true;
      S.sfx(bom ? 'forge' : 'deny'); if (bom) h.burst('forge', 'forge');
      const ferro = root.document.querySelector('.fj-ferro'); ferro?.classList.remove('bom', 'ruim'); void ferro?.offsetWidth; ferro?.classList.add(bom ? 'bom' : 'ruim');
      const li = root.document.querySelectorAll('.fj-golpes i')[i]; if (li) li.className = bom ? 'bom' : 'ruim';
      const este = martelo;
      setTimeout(() => { if (martelo !== este) return; if (martelo.golpes.length === 3) return conclui(); martelo.pausa = false; martelo.desde = performance.now(); const q = root.document.querySelectorAll('.fj-golpes i')[martelo.golpes.length]; if (q) q.className = 'agora'; }, 420);
    }
    function conclui() {
      if (!martelo) return;
      const q = martelo.golpes.filter(Boolean).length; martelo = null; cancelAnimationFrame(folha);
      const id = C.craft(r, q);
      if (id) { S.sfx('enchant'); h.burst('forge', 'rune'); h.notice(`${Bag.items[id].name}: têmpera ${lower(F.TEMPERAS[q].name)}.`, 'anvil', 300);
        const i = C.read().bag.slots.findIndex(s => s?.id === id); modo = 'vestir'; h.pick('p' + i); }
      h.hud(); h.render();
    }

    /* ---------- Ligação com a folha ---------- */
    function view(state, pick) {
      if (martelo) return temperar();
      if (modo?.startsWith('criar')) return criar(state, pick);
      if (modo === 'vestir' || modo === 'desmanchar') return vestir(state, pick);
      if (modo === 'aprimorar') return h.aprimorar(state);
      if (modo === 'caderno') return caderno(state, pick);
      return inicio(state, pick);
    }
    function abre(id) {
      modo = id;
      if (id.startsWith('criar-')) { const tipo = id.slice(6); r = guardadas[tipo] ||= { tipo, forma: Object.keys(F.FORMAS[tipo])[0], metal: 'cobre', miolo: 'nada', dom: null }; h.pick('forma'); }
      else h.pick(null);
      S.sfx('page'); h.render(); h.foca();
    }
    function troca(d, parte) {
      if (!modo?.startsWith('criar') || martelo) return false;
      const state = C.read(), v = valores(parte, state), i = v.indexOf(r[parte]);
      if (v.length < 2) return true;
      r[parte] = v[(i + d + v.length) % v.length]; S.sfx('tab'); h.render(); h.foca(); return true;
    }
    function act(pick) {
      const state = C.read();
      if (martelo) return bate();
      if (!modo) return abre(pick);
      if (modo.startsWith('criar')) { if (!C.craftCheck(state, r).ok) return; martelo = { golpes: [], desde: performance.now() + 250 }; S.sfx('click'); h.render(); h.foca(); cancelAnimationFrame(folha); folha = requestAnimationFrame(pinta); return; }
      const i = +pick.slice(1), slot = state.bag?.slots[i]; if (!slot) return;
      if (modo === 'vestir') { if (C.wear(i)) { S.sfx('enchant'); h.notice(`${nome(slot.id)} em uso.`, 'sword'); } }
      else if (modo === 'desmanchar') { const out = C.dismantle(i); if (out) { S.sfx('forge'); h.burst('forge', 'forge'); h.notice(out.dom ? `A forja aprendeu o dom ${F.DONS[out.dom]}.` : `${nome(out.id)} virou material.`, 'ore', 500); h.pick(null); } }
      h.hud(); h.render(); h.foca();
    }
    return { view, act, troca,
      // Setas: na criação, esquerda e direita trocam a parte escolhida; durante as marteladas nada anda.
      move(dir, pick) { if (martelo) return true; return ['left', 'right'].includes(dir) ? troca(dir === 'left' ? -1 : 1, pick) : false; },
      back() { if (martelo) { while (martelo.golpes.length < 3) martelo.golpes.push(false); conclui(); return true; } if (!modo) return false; const de = modo; modo = null; h.pick(de); S.sfx('close'); h.render(); h.foca(); return true; },
      reset() { modo = null; martelo = null; cancelAnimationFrame(folha); }, get modo() { return modo; },
      get titulo() { return martelo ? 'Têmpera' : modo?.startsWith('criar') ? TIPO[r.tipo].criar : { vestir: 'Vestir', desmanchar: 'Desmanchar', aprimorar: 'Aprimorar', caderno: 'Caderno do ofício' }[modo]; }, get batendo() { return !!martelo; } };
  }
  root.AuroraBancada = { create };
})(window);
