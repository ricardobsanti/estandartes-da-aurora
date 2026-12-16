(function (root) {
  'use strict';
  const C = root.AuroraCampaign, map = root.KalandraCourtyard, S = root.KalandraAudio, Intro = root.KalandraIntro;
  const $ = id => document.getElementById(id);
  const title = $('main-menu'), cine = $('intro-cine'), hub = $('hub');
  const courtyard = map.create($('courtyard'), selectStation);
  const tabs = document.querySelector('.hub-tabs');
  let activeStation = 'gate', noticeTimer, cardTimer;

  function switchView(active) {
    for (const screen of [title, hub]) screen.hidden = screen !== active;
    if (active !== hub) { courtyard.stop(); S.stopMusic(.6); }
    window.scrollTo(0, 0);
  }
  function route(hash) {
    history.replaceState(null, '', location.pathname + location.search + hash);
  }
  function showTitle() {
    switchView(title);
    route('');
    const seen = C.read().prologue;
    $('start-story').textContent = seen ? 'Continuar jornada' : 'Iniciar jornada';
    $('replay-story').hidden = !seen;
  }
  /* Prólogo em tela cheia (kalandra/intro.js). No fim, o quadro se quebra e o Pátio já está por baixo. */
  function playStory() {
    if (Intro.running) return;
    S.unlock();
    title.hidden = true;
    route('#prologo');
    Intro.play({
      onReveal() {
        const first = !C.read().prologue;
        C.finishPrologue();
        showHub(first ? 'landed' : 'standing', false, true);
      },
      onDone() { $('courtyard').focus?.({ preventScroll: true }); },
    });
  }
  function locationCard() {
    const card = $('location-card');
    clearTimeout(cardTimer);
    card.hidden = true; void card.offsetWidth; card.hidden = false;
    cardTimer = setTimeout(() => { card.hidden = true; }, 4300);
  }
  $('start-story').onclick = () => { S.unlock(); C.read().prologue ? showHub() : playStory(); };
  $('replay-story').onclick = playStory;
  $('sound-hub').onclick = () => { S.setEnabled(!S.enabled); S.unlock(); syncSound(); };
  function syncSound() {
    const b = $('sound-hub');
    b.setAttribute('aria-pressed', S.enabled);
    b.textContent = S.enabled ? 'Música' : 'Sem música';
  }
  syncSound();
  Intro.load();
  // Áudio bloqueado até o primeiro gesto (ex.: ao voltar de um capítulo direto para o Pátio).
  const wake = () => { S.unlock(); if (!hub.hidden) S.startMusic(); };
  addEventListener('pointerdown', wake, { once: true });
  addEventListener('keydown', wake, { once: true });

  const order = ['gate','forge','rune','nest'];
  for (const id of order) {
    const s = map.stations[id];
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.station = id; button.textContent = s.label;
    button.setAttribute('aria-pressed','false'); button.onclick = () => selectStation(id);
    tabs.append(button);
    const marker = button.cloneNode(true), [x,y] = map.point(s.x,s.y,s.height);
    marker.removeAttribute('aria-pressed'); marker.className = 'map-station';
    marker.style.left = x/600*100+'%'; marker.style.top = Math.max(y,20)/365*100+'%';
    marker.onclick = () => selectStation(id);
    $('station-map').append(marker);
  }
  function textNotice(message) {
    const line = $('hub-message');
    clearTimeout(noticeTimer);
    line.textContent = message; line.hidden = !message;
    if(message)noticeTimer = setTimeout(()=>{line.hidden=true;},3500);
  }
  function selectStation(id) {
    if (!order.includes(id)) return;
    activeStation = id;
    textNotice('');
    renderStation();
  }
  function showHub(arrival = false, returned = false, fromIntro = false) {
    switchView(hub);
    hub.classList.toggle('arriving', fromIntro);
    if (fromIntro || !returned) locationCard();
    route('#patio');
    activeStation = 'gate';
    renderStation();
    courtyard.start(arrival);
    S.startMusic(fromIntro ? 3 : 1.5);
    if (returned) {
      const st = C.read();
      textNotice(st.eggs.length && !st.incubating ? 'Aurora voltou ao Pátio. Há um ovo esperando na Incubadora!' : 'Aurora voltou ao Pátio. Os recursos da expedição foram guardados.');
    }
  }
  $('back-menu').onclick = showTitle;
  let gearSlot = 'weapon';
  const SLOT_NAME = { weapon: 'Arma', armor: 'Traje' };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  function slotPicker() {
    return `<div class="hub-slots" role="group" aria-label="Equipamento">${['weapon','armor'].map(s =>
      `<button type="button" class="quiet" data-slot="${s}" aria-pressed="${s === gearSlot}">${SLOT_NAME[s]}</button>`).join('')}</div>`;
  }
  function gearTitle(info) {
    if (!info.definition) return `<p class="hub-empty">Nenhum traje equipado. Equipe um traje pela mochila durante um capítulo.</p>`;
    const rune = info.gear.rune ? ' · ' + info.runes[info.gear.rune]?.name : '';
    return `<p class="hub-item"><b>${esc(info.definition.name)}${info.gear.rank ? ' +' + info.gear.rank : ''}</b><small>${esc(rune)}</small></p>`;
  }
  function attributes(info) {
    if (!info.definition) return '';
    const r = info.gear.rank, F = C.FORGE[info.slot];
    const rows = info.slot === 'weapon'
      ? [['Ataque', (info.definition.attack || 0) + r * F.attack, r < C.MAX_RANK ? '+' + F.attack : '']]
      : [['Defesa', (info.definition.defense || 0) + r * F.defense, r < C.MAX_RANK ? '+' + F.defense : ''],
         ['Vida máxima', '+' + r * F.vitality, r < C.MAX_RANK ? '+' + F.vitality : '']];
    rows.push(['Nível', r + '/' + C.MAX_RANK, '']);
    return `<dl class="hub-stats">${rows.map(([k, v, n]) => `<div><dt>${k}</dt><dd>${v}${n ? ` <em>${n}</em>` : ''}</dd></div>`).join('')}</dl>`;
  }
  function renderStation() {
    const state = C.read(), area = $('hub-detail');
    tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.station === activeStation));
    $('station-map').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current', b.dataset.station === activeStation));
    $('hub-purse').innerHTML = `<span><b>${state.bag?.gold || 0}</b> moedas</span><span><b>${state.supplies.ore}</b> cobre bruto</span><span><b>${state.supplies.ember}</b> fragmentos de eco</span>`;
    const cleared = state.completed.includes('archive');
    const noBag = !state.bag ? '<p class="hub-empty">Conclua o primeiro capítulo para trazer a mochila e materiais ao Pátio.</p>' : '';
    if (activeStation === 'gate') {
      area.innerHTML = `<p class="overline">Capítulo 1</p><h2>Arquivo das Marés</h2>
        <p class="chapter-letter">${cleared ? 'O Vigia do Selo caiu. Aurora pode revisitar o Arquivo para recuperar materiais.' :
        '“Bem-vinda a Kalandra. Pegue este manto. Se quer saber de onde veio aquela luz, comece pelo Arquivo.”'}</p>
        <p class="hub-note">Ao concluir, Aurora volta a este Pátio.</p>
        <a class="primary chapter-link" href="isometrico/sala.html?jornada=kalandra">${cleared ? 'Revisitar o Arquivo' : 'Entrar no Arquivo'}</a>`;
    } else if (activeStation === 'forge') {
      const info = C.equipment(state, gearSlot), r = info.gear.rank;
      area.innerHTML = `<p class="overline">Forja</p><h2>Aprimorar equipamento</h2>${slotPicker()}${noBag}${gearTitle(info)}${attributes(info)}
        ${info.definition && r < C.MAX_RANK ? `<div class="hub-cost"><span>${info.forgeCost.gold} moedas</span><span>${info.forgeCost.material} cobre bruto</span></div>` : ''}
        ${info.definition && r >= C.MAX_RANK ? '<p>Este equipamento atingiu o nível máximo da forja.</p>' : ''}
        <button class="primary" data-hub-action="forge" ${info.canForge ? '' : 'disabled'}>Aprimorar ${SLOT_NAME[gearSlot].toLowerCase()}</button>`;
    } else if (activeStation === 'rune') {
      const info = C.equipment(state, gearSlot);
      const list = Object.entries(info.runes).map(([id, rune]) => {
        const on = info.gear.rune === id;
        return `<li class="hub-rune${on ? ' is-on' : ''}"><div><b>${rune.name}</b><small>${rune.element}</small><p>${rune.text}</p></div>
          <button class="${on ? 'quiet' : 'primary'}" data-hub-action="rune" data-rune="${id}" ${!on && info.canEnchant(id) ? '' : 'disabled'}>${on ? 'Aplicada' : info.gear.rune ? 'Trocar' : 'Encantar'}</button></li>`;
      }).join('');
      area.innerHTML = `<p class="overline">Mesa de encantamentos</p><h2>Encantar equipamento</h2>${slotPicker()}${noBag}${gearTitle(info)}
        ${info.definition ? `<ul class="hub-runes">${list}</ul><div class="hub-cost"><span>Cada runa: ${info.runeCost.gold} moedas</span><span>${info.runeCost.material} fragmento de eco</span></div>
        <p class="hub-note">Um encantamento por equipamento. Trocar substitui o atual.</p>` : ''}`;
    } else {
      const egg = state.incubating, ready = egg && Date.now() >= egg.readyAt;
      const note = egg ? `${C.PETS[egg.kind].egg} ${ready ? 'pronto para eclodir.' : 'em incubação.'}` :
        state.eggs.length ? C.PETS[state.eggs[0]].egg + ' pronto para incubar.' :
        'O berço está vazio. Ovos são encontrados ou capturados durante os capítulos.';
      const pets = state.pets.map(id => {
        const on = state.companion === id;
        return `<li class="hub-rune${on ? ' is-on' : ''}"><div><b>${C.PETS[id].pet}</b><p>${C.PETS[id].text}</p></div>
          <button class="${on ? 'quiet' : 'primary'}" data-hub-action="companion" data-pet="${on ? '' : id}">${on ? 'Deixar no Pátio' : 'Levar na jornada'}</button></li>`;
      }).join('');
      area.innerHTML = `<p class="overline">Incubadora</p><h2>Berço dos companheiros</h2><p>${note}</p>
        ${egg && !ready ? `<progress class="hub-progress" aria-label="Tempo de incubação" max="${C.INCUBATION_MS / 1000}" value="0"></progress>` : ''}
        <button class="primary" data-hub-action="${egg ? 'hatch' : 'incubate'}" ${(egg ? ready : state.eggs.length) ? '' : 'disabled'}>${egg ? 'Recolher companheiro' : 'Incubar ovo'}</button>
        ${pets ? `<h3 class="hub-sub">Companheiros</h3><ul class="hub-runes">${pets}</ul>` : ''}`;
    }
    area.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => { gearSlot = b.dataset.slot; renderStation(); }));
    area.querySelectorAll('[data-hub-action]').forEach(b => b.addEventListener('click', e => {
      const t = e.currentTarget, kind = t.dataset.hubAction;
      const done = kind === 'incubate' ? C.incubate() : kind === 'hatch' ? C.hatch() :
        kind === 'companion' ? C.setCompanion(t.dataset.pet || null) :
        kind === 'rune' ? C.improve('rune', gearSlot, t.dataset.rune) : C.improve(kind, gearSlot);
      renderStation();
      if (!done) return;
      const message = { forge: SLOT_NAME[gearSlot] + ' aprimorada.', incubate:'Incubação iniciada.', hatch:'Um companheiro nasceu!',
        companion: t.dataset.pet ? 'Companheiro pronto para a próxima jornada.' : 'O companheiro ficará no Pátio.',
        rune: (C.RUNES[gearSlot][t.dataset.rune]?.name || 'Runa') + ' aplicada.' };
      textNotice(message[kind]);
    }));
    refreshIncubator(state);
  }
  function refreshIncubator(state) {
    if (hub.hidden || activeStation !== 'nest') return;
    const gauge = $('hub-detail').querySelector('progress');
    if (!gauge || !state.incubating) return;
    const seconds = Math.max(0, (state.incubating.readyAt - Date.now()) / 1000);
    gauge.value = C.INCUBATION_MS / 1000 - seconds;
    if (!seconds) renderStation();
  }
  setInterval(()=>{if(!hub.hidden&&activeStation==='nest')refreshIncubator(C.read());},1000);
  if (['#patio','#retorno'].includes(location.hash) && C.read().prologue) showHub(false, location.hash === '#retorno');
  else showTitle();
})(window);
