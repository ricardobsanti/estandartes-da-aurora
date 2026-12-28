/* Menu principal, prólogo e o Pátio da Travessia (lobby) com HUD de jogo, estações, objetivos e pausa. */
(function (root) {
  'use strict';
  const C = root.AuroraCampaign, World = root.KalandraCourtyard, S = root.KalandraAudio, Intro = root.KalandraIntro;
  const $ = id => document.getElementById(id);
  const Gamepad = root.AuroraGamepad, Pets = root.AuroraPets, PetArt = root.AuroraCompanionArt;
  let padFrame, usingPad=false, padKind=null, replayArrival=false;
  const padLabel = button => Gamepad.label(button);
  let splash = null;   // abertura do estúdio em andamento
  const title = $('main-menu'), hub = $('hub'), veil = $('station-veil'), pause = $('pause'), prompt = $('hud-prompt');
  const dialogue = $('mentor-dialog');
  const guide=root.AuroraTutorial?.mount(hub,{onBlock:on=>{courtyard.suspendTutorial(on);S.duck(on?2:!pause.hidden?2:openId?1:0);}});
  let guideSteps=0,guideLast=0;
  const ORDER = ['mentor', 'gate', 'forge', 'rune', 'nest'];
  const INFO = {
    mentor: { icon: 'star', verb: 'Conversar com Iara' },
    gate:  { icon: 'portal', verb: 'Atravessar o portal', title: 'Expedições' },
    forge: { icon: 'anvil',  verb: 'Usar a Forja', title: 'Forja' },
    rune:  { icon: 'rune',   verb: 'Usar a Mesa de encantos', title: 'Encantos' },
    nest:  { icon: 'egg',    verb: 'Abrir a Incubadora', title: 'Incubadora' },
  };
  const SLOT = { weapon: { name: 'Arma', icon: 'sword' }, armor: { name: 'Traje', icon: 'armor' } };
  const RUNE_ICON = { ember: 'flame', frost: 'frost', vigil: 'shield', tide: 'drop' };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const icon = (name, cls = '') => `<i class="px i-${name}${cls ? ' ' + cls : ''}" aria-hidden="true"></i>`;
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  /* Etiquetas flutuantes das estações (botões: levam Aurora até a estação). */
  const markers = {};
  for (const id of ORDER) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'map-station'; b.dataset.station = id;
    b.innerHTML = `<em class="quest-mark" aria-hidden="true">!</em>${icon(INFO[id].icon)}<span>${World.stations[id].label}</span><kbd aria-hidden="true">F</kbd>`;
    b.setAttribute('aria-label', `${World.stations[id].label}: ir até a estação`);
    b.onclick = () => {
      if(!dialogue.hidden || !pause.hidden || Intro.running || hub.classList.contains('is-leaving'))return;
      S.sfx('click');
      const destination=id==='gate'&&(replayArrival||!C.read().mantle)?'mentor':id;
      if(openId===destination)return;
      closeStation(true);
      courtyard.walkTo(destination,destination==='mentor'?openMentor:()=>openStation(destination));
    };
    $('station-map').append(b);
    markers[id] = b;
  }
  const courtyard = World.create($('courtyard'), {
    markers, portrait:$('mentor-portrait'), gamepad: () => !openId && pause.hidden && dialogue.hidden && !guide?.capturing ? padFrame?.stick : null, onInteract: id => openId === id ? closeStation() : openStation(id), onNear,
    onStep: () => {S.sfx('step');if(++guideSteps>=1)root.AuroraTutorial?.session.complete('move');}, onListen: m => S.listen(m),
  });
  let openingMentor = false, mentorLine = 0, mentorPages = [];
  let openId = null, near = null, pick = null, asking = false, noticeTimer, cardTimer, questText = '', purse = null;

  const memories=root.AuroraMemories.create({audio:S,
    onOpen(){guide?.hide();if(!hub.hidden)courtyard.freeze(true);},
    onClose(){if(!title.hidden)titleOptions('cenas');if(!hub.hidden)courtyard.freeze(!pause.hidden||!!openId||!dialogue.hidden);},
    onReplayEnd(){if(!title.hidden)S.startMusic(1,'musica-titulo',5,.95);else{S.startMusic(1);S.startAmbience();S.duck(!pause.hidden?2:openId?1:0);}}
  });
  // Opções do menu principal: além dos ajustes, a aba "Cenas" revê os capítulos e o prólogo já visto.
  function titleOptions(tab='som'){
    const scenes=[{id:'replay-chapters',label:'Rever cenas',run:()=>memories.open()}];
    if(C.read().prologue)scenes.push({id:'replay-story',label:'Rever prólogo',run:playStory});
    root.AuroraOptions?.open(tab,$('open-options'),scenes);
  }
  /* Jogos salvos (saves.js): três espaços; escolher um abre o Pátio, um vazio começa pelo prólogo. */
  const saves=root.AuroraSaves.create({campaign:C,audio:S,
    onPlay(){showHub();},
    onNew(){const tips=root.AuroraTutorial?.session;if(tips?.read().enabled)tips.reset();playStory();},
    onClose(opener){if(!title.hidden){syncTitle();(opener?.getClientRects().length?opener:$('start-story')).focus({preventScroll:true});}},
  });
  $('new-game').onclick=e=>{S.unlock();saves.open('new',e.currentTarget);};
  $('open-saves').onclick=e=>{S.unlock();saves.open('load',e.currentTarget);};
  function syncTitle(){
    C.settle();
    const seen=C.read().prologue,any=C.slots().some(s=>!s.empty);
    $('start-story').textContent=seen?'Continuar jornada':'Iniciar jornada';
    $('new-game').hidden=!seen;$('open-saves').hidden=!any;
  }

  /* ---------- Telas ---------- */
  function switchView(active) {
    for (const screen of [title, hub]) screen.hidden = screen !== active;
    if (active !== hub) {
      courtyard.stop(); S.stopMusic(.6); S.stopAmbience(.6);
      closeMentor(); replayArrival=false; closeStation(true); setPause(false, true);
    }
    window.scrollTo(0, 0);
  }
  function route(hash) { history.replaceState(null, '', location.pathname + location.search + hash); }
  function showTitle(opening = false) {
    switchView(title);
    title.classList.remove('title-entering');
    $('title-error').hidden=true;
    route('');
    syncTitle();
    // Ao abrir o jogo: "RibS Games apresenta" (kalandra/studio-splash.js) e depois a entrada do título.
    if (opening && root.AuroraStudioSplash?.wanted()) {
      splash = root.AuroraStudioSplash.play({ audio: S, onGesture: () => S.unlock(), onDone: () => { splash = null; enterTitle(); } });
      return;
    }
    $('studio-splash')?.remove();
    // Tema de abertura ("Fantasy Orchestral Theme", Joth, CC0). Sem gesto do jogador o áudio fica
    // suspenso; o primeiro clique/tecla (wake) o libera e a faixa entra em fade.
    S.startMusic(3, 'musica-titulo', 5, .95);
    $('start-story').focus({ preventScroll: true });
  }
  /* Entrada cinematográfica: a capa acorda do preto, o logo se materializa e o caderno pousa. */
  function enterTitle() {
    title.classList.remove('title-entering'); void title.offsetWidth; title.classList.add('title-entering');
    root.KalandraTitle?.scene?.reveal?.(1.0, 1.5);
    S.startMusic(3.5, 'musica-titulo', 5, .95);
    $('start-story').focus({ preventScroll: true });   // Enter já continua a jornada
  }
  /* Prólogo em tela cheia (kalandra/intro.js). No fim, o quadro se quebra e o Pátio já está por baixo. */
  function playStory() {
    if (Intro.running) return;
    $('title-error').hidden=true;
    S.unlock();
    if (S.musicName === 'musica-titulo') S.stopMusic(.9);   // o prólogo tem a sua própria trilha
    title.hidden = true;
    if (!hub.hidden) switchView(null);
    route('#prologo');
    Intro.play({
      onReveal() {
        const first = !C.read().prologue;
        const state=C.finishPrologue();
        replayArrival=state.mantle;
        showHub(first?'landed':'standing',false,true);
      },
      onDone() { $('courtyard').focus?.({ preventScroll: true }); },
      onError() { showTitle();$('title-error').hidden=false;$('start-story').focus({preventScroll:true}); },
    });
  }
  function locationCard() {
    const card = $('location-card');
    clearTimeout(cardTimer);
    card.hidden = true; void card.offsetWidth; card.hidden = false;
    setTimeout(() => S.sfx('sting'), 250);
    cardTimer = setTimeout(() => { card.hidden = true; }, 4300);
  }
  function showHub(arrival = false, returned = false, fromIntro = false) {
    if(!splash)$('studio-splash')?.remove();
    switchView(hub);
    S.load();
    route('#patio');
    questText = '';
    renderHud(true);
    courtyard.setMantle(C.read().mantle&&!replayArrival);
    courtyard.start(returned ? 'portal' : arrival);
    requestAnimationFrame(() => courtyard.setInset({ top: hudTop() * (narrow() ? 1 : .5) }));
    S.startMusic(fromIntro ? 3 : 1.5);
    S.startAmbience();
    if (returned) {
      setTimeout(() => S.sfx('arrive'), 50);
      const st = C.read();
      notice(st.eggs && !st.incubating ? 'Aurora voltou ao Pátio. Há um ovo esperando na Incubadora!' : 'Aurora voltou ao Pátio. Os recursos da expedição foram guardados.', 'portal', 2600);
    } else locationCard();
  }

  $('start-story').onclick = () => { S.unlock(); S.sfx('click'); C.read().prologue ? showHub() : playStory(); };
  Intro.load().catch(()=>{});
  // Áudio bloqueado até o primeiro gesto (ex.: ao voltar de um capítulo direto para o Pátio).
  const wake = () => { S.unlock(); if(memories.active||root.AuroraChapterCine?.running)return; if (!hub.hidden) { S.startMusic(); S.startAmbience(); } else if (!title.hidden && !Intro.running && !splash) S.startMusic(3, 'musica-titulo', 5, .95); };
  addEventListener('pointerdown', wake, { once: true });
  addEventListener('keydown', wake, { once: true });
  // Som de foco nos elementos interativos (menu, HUD, painéis).
  let hovered = null;
  document.addEventListener('pointerover', e => {
    const el = e.target.closest?.('button:not([hidden]),a[href],input[type=range]');
    if (el !== hovered) { hovered = el; if (el && !el.closest('.intro-cine')) S.sfx('hover'); }
  });

  /* ---------- HUD ---------- */
  function syncSound() {
    const b = $('sound-hub');
    b.setAttribute('aria-pressed', S.enabled);
    b.setAttribute('aria-label', S.enabled ? 'Som ligado' : 'Som desligado');
    b.innerHTML = icon(S.enabled ? 'note' : 'mute');
  }
  $('sound-hub').onclick = () => { S.setEnabled(!S.enabled); S.unlock(); syncSound(); S.sfx('click'); };
  syncSound();
  function quest(state) {
    if (replayArrival||!state.mantle) return { text: 'Converse com Iara, a Tecelã do Limiar', station: 'mentor' };
    if (!state.completed.includes('archive')) return { text: 'Atravesse o portal das Expedições', station: 'gate' };
    if (state.incubating) {
      const left = state.incubating.readyAt - Date.now();
      return left > 0 ? { text: `O ovo está aquecendo… ${mmss(left)}`, station: null, timer: true } : { text: 'O ovo está rachando! Vá à Incubadora', station: 'nest' };
    }
    if (state.eggs) return { text: 'Escolha na Incubadora quem vai nascer', station: 'nest' };
    const w = C.equipment(state, 'weapon'), a = C.equipment(state, 'armor');
    if (w.canForge || a.canForge) return { text: 'Aprimore seu equipamento na Forja', station: 'forge' };
    if ([w, a].some(info => Object.keys(info.runes).some(r => info.canEnchant(r)))) return { text: 'Grave uma runa na Mesa de encantos', station: 'rune' };
    if (!state.completed.includes('glasshouse')) return { text: 'Entre nos Jardins de Vidro pelo portal', station: 'gate' };
    if (!state.completed.includes('forest')) return {text:'A Floresta dos Ecos espera além do portal',station:'gate'};
    return { text: 'Revisite as expedições por mais materiais', station: 'gate' };
  }
  function renderHud(first = false) {
    const state = C.read(), q = quest(state);
    const box = $('hud-quest');
    if (q.text !== questText) {
      const fresh = !first && questText && !q.timer && !questText.startsWith('O ovo está aquecendo');
      questText = q.text;
      box.innerHTML = `${icon('star')}<span>${esc(q.text)}</span>`;
      if (fresh) { box.classList.remove('is-new'); void box.offsetWidth; box.classList.add('is-new'); S.sfx('quest'); }
    }
    for (const id of ORDER) markers[id].classList.toggle('is-quest', q.station === id);
    courtyard.highlight(q.station);
    const egg = state.incubating;
    courtyard.setEgg(egg ? (Date.now() >= egg.readyAt ? 'ready' : 'warm') : null, egg && Pets.ELEMENTS[C.PETS[egg.kind].element].tones);
    courtyard.setCompanion(state.companion);
    const now = { gold: state.bag?.gold || 0, ore: state.supplies.ore, ember: state.supplies.ember };
    $('hub-purse').innerHTML = [['gold', 'coin', 'moedas'], ['ore', 'ore', 'cobre bruto'], ['ember', 'ember', 'fragmentos de eco']].map(([k, ic, label]) => {
      const delta = purse && !first ? now[k] - purse[k] : 0;
      return `<span class="purse-item${delta ? ' is-changed' : ''}" title="${label}">${icon(ic)}<b>${now[k]}</b><span class="sr-only"> ${label}</span>${delta ? `<em class="${delta < 0 ? 'minus' : 'plus'}">${delta > 0 ? '+' : ''}${delta}</em>` : ''}</span>`;
    }).join('');
    purse = now;
  }
  function notice(message, ic = 'star', delay = 0) {
    const line = $('hub-message');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      line.innerHTML = `${icon(ic)}<span>${esc(message)}</span>`;
      line.hidden = false; line.classList.remove('is-on'); void line.offsetWidth; line.classList.add('is-on');
      noticeTimer = setTimeout(() => { line.hidden = true; }, 3800);
    }, delay);
  }
  function onNear(id) {
    near = id;
    for (const k of ORDER) markers[k].classList.toggle('is-near', k === id);
    if (openId && id !== openId) closeStation();
    syncPrompt();
  }
  function syncPrompt() {
    const show = !!near && !openId && pause.hidden && dialogue.hidden;
    prompt.hidden = !show;
    if (show) {
      prompt.querySelector('span').textContent = INFO[near].verb;
      prompt.querySelector('kbd').textContent = usingPad ? padLabel('a') : 'F';
    }
  }
  prompt.onclick = () => { if (near) openStation(near); };

  const firstTalk = [
    'Devagar, viajante. Sou Iara. Costuro as fendas que se abrem entre Kalandra e outros mundos. Foi aqui que a sua terminou.',
    'A travessia deixou um eco em você. Perto de uma fenda aberta, esse eco puxa de volta. Vista meu Manto da Travessia. Ele ajuda a proteger você dos efeitos da viagem.',
    'O portal leva ao Arquivo das Marés. Encontre o selo que reagiu à sua chegada. Quando voltar, me conte o que viu.',
  ];
  function advice(state) {
    if(!state.completed.includes('archive'))return 'No Arquivo, procure as lanternas. Se a passagem estiver selada, é a chama que mostra o caminho.';
    if(state.completed.includes('glasshouse')&&!state.completed.includes('forest'))return 'A floresta perdeu a lembrança da chuva. Siga as lanternas, escute os totens e procure o guardião das pontes. Orven não deixou marcas somente no vidro.';
    if(!state.completed.includes('glasshouse'))return 'Os Jardins guardam outra costura. Observe os prismas antes de saltar. Há lugares que só aparecem quando você olha de cima.';
    return 'As fendas ficaram mais quietas desde que você voltou. Descanse um pouco. Amanhã a gente decide o que fazer com esse silêncio.';
  }
  function drawMentorLine() {
    const lines=mentorPages;
    const gift = openingMentor && mentorLine === 1;
    $('mentor-line').textContent = lines[mentorLine];
    $('mentor-next-label').textContent = gift ? 'Vestir o manto' : mentorLine + 1 < lines.length ? 'Continuar' : 'Voltar ao Pátio';
    courtyard.setConversation(gift?'gift':mentorLine===2?'guide':'talk',Math.max(1.6,Math.min(6.5,lines[mentorLine].length*.045)));
  }
  function openMentor() {
    root.AuroraTutorial?.session.complete('mentor');
    guide?.hide();
    if (!pause.hidden || hub.classList.contains('is-leaving')) return;
    closeStation(true);
    if (!dialogue.hidden) return;
    const state=C.read();
    openingMentor=replayArrival||!state.mantle; mentorLine=0;
    mentorPages=openingMentor?firstTalk:[advice(state)];
    clearTimeout(cardTimer); $('location-card').hidden=true;
    dialogue.hidden = false;
    hub.classList.add('is-conversing');
    $('station-map').inert=true;
    courtyard.freeze(true);
    S.duck(1); S.sfx('open');
    drawMentorLine(); syncPrompt();
    $('mentor-next').focus({ preventScroll: true });
  }
  function closeMentor() {
    if (dialogue.hidden) return;
    dialogue.hidden = true;
    hub.classList.remove('is-conversing');
    courtyard.setConversation(null);
    $('station-map').inert=false;
    if(replayArrival){
      replayArrival=false;
      courtyard.setMantle(true);
      renderHud();
    }
    courtyard.freeze(!pause.hidden);
    S.duck(0); syncPrompt();
    if (!hub.hidden) $('courtyard').focus?.({ preventScroll: true });
  }
  $('mentor-next').onclick = () => {
    S.sfx('click');
    if(openingMentor && mentorLine===1){
      const equipped=C.acceptMantle();
      if(equipped||replayArrival){
        courtyard.setMantle(true,true);
        S.sfx('enchant');
      }
      if(equipped){
        renderHud();
        notice('Manto da Travessia equipado','armor',700);
      }
    }
    if (++mentorLine < mentorPages.length) drawMentorLine();
    else closeMentor();
  };
  /* ---------- Estações ---------- */
  const hudTop = () => document.querySelector('.hud-top').offsetHeight - 30;
  const narrow = () => matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)').matches;
  function openStation(id) {
    if (!INFO[id] || !pause.hidden || !dialogue.hidden || Intro.running) return;
    if (id === 'mentor') return courtyard.walkTo('mentor',openMentor);
    if(id==='gate'){
      const state=C.read();
      if(!C.unlocked(state,'glasshouse')){
        travel('archive');
        return;
      }
    }
    const was = openId;
    if (was !== id) { book = null; pick = null; asking = false; }
    openId = id;
    veil.dataset.station = id;
    veil.classList.toggle('is-book', id === 'gate');
    // Com uma estação aberta, setas e direcional escolhem opções: Aurora espera parada.
    courtyard.freeze(true);
    $('sv-emblem').innerHTML = icon(INFO[id].icon);
    $('sv-title').textContent = INFO[id].title;
    veil.hidden = false;
    clearTimeout(cardTimer); $('location-card').hidden = true;
    if (was !== id) { veil.classList.remove('is-in'); void veil.offsetWidth; veil.classList.add('is-in'); S.sfx('open', id); }
    renderStation();
    S.duck(1);
    syncPrompt();
    requestAnimationFrame(() => {
      courtyard.setInset(id === 'gate' ? { top: hudTop() * .5 } : narrow() ? { bottom: veil.offsetHeight, top: hudTop() } : { right: veil.offsetWidth, top: hudTop() * .5 }, id);
      if (was !== id) (id === 'gate' ? veil.querySelector('.banner-btn:not([aria-disabled="true"])') || veil.querySelector('.sv-body button') : current() || $('sv-back')).focus({ preventScroll: true });
    });
  }
  function closeStation(silent = false) {
    if (!openId) return;
    openId = null; book = null;
    veil.hidden = true;
    veil.classList.remove('is-book');
    courtyard.freeze(!pause.hidden || !dialogue.hidden);
    courtyard.setInset({ top: hudTop() * (narrow() ? 1 : .5) });
    S.duck(0);
    if (!silent) S.sfx('close');
    syncPrompt();
    $('courtyard').focus?.({ preventScroll: true });
  }
  $('sv-back').onclick = () => closeStation();
  // Tocar fora da folha também a fecha.
  $('courtyard').addEventListener('pointerdown', () => { if (openId && openId !== 'gate' && pause.hidden) closeStation(); });
  addEventListener('resize', () => {
    if (hub.hidden) return;
    requestAnimationFrame(() => courtyard.setInset(openId ? (narrow() ? { bottom: veil.offsetHeight, top: hudTop() } : { right: veil.offsetWidth, top: hudTop() * .5 })
      : { top: hudTop() * (narrow() ? 1 : .5) }, openId));
  });

  /* ---------- Lista de opções das estações ----------
     Forja, Encantos e Incubadora usam a mesma regra: uma lista, um cursor. As setas (ou o direcional) mudam a
     opção, o detalhe dela aparece embaixo e Enter/A confirma. O item em foco é sempre o item escolhido. */
  function option(key, art, name, sub, end = '', cls = '') {
    const on = key === pick;
    return `<button type="button" class="sv-opt${cls}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-opt="${key}">
      <span class="sv-opt-art">${art}</span><span class="sv-opt-text"><b>${name}</b><small>${sub}</small></span>${end ? `<span class="sv-opt-end">${end}</span>` : ''}</button>`;
  }
  const optionList = (label, html, cols = 1) => `<div class="sv-list${cols > 1 ? ' is-grid' : ''}" role="radiogroup" aria-label="${label}" data-cols="${cols}">${html}</div>`;
  const options = () => [...veil.querySelectorAll('.sv-opt')];
  const current = () => veil.querySelector('.sv-opt[aria-checked="true"]');
  function choose(key) {
    if (!key || (key === pick && !asking)) return current()?.focus({ preventScroll: true });
    pick = key; asking = false;
    S.sfx('tab');
    renderStation();
    current()?.focus({ preventScroll: true });
    current()?.scrollIntoView({ block: 'nearest' });
  }
  function moveOption(dir) {
    const list = options(), at = list.indexOf(current());
    if (!list.length) return;
    if (!list.includes(document.activeElement) && document.activeElement !== document.body && document.activeElement !== $('courtyard') && !document.activeElement?.matches?.('.banner-btn')) return list[at].focus({ preventScroll: true });
    const cols = Number(list[0].parentElement.dataset.cols) || 1;
    const step = { up: -cols, down: cols, left: -1, right: 1 }[dir];
    choose(list[(at + step + list.length) % list.length].dataset.opt);
  }
  const confirmOption = () => veil.querySelector('.sv-detail .banner-btn')?.click();
  function hints() {
    const keys = usingPad ? ['Direcional', padLabel('a'), padLabel('b')] : ['Setas', 'Enter', 'Esc'];
    return `<p class="sv-keys" aria-hidden="true">${['Escolher', 'Confirmar', 'Voltar'].map((t, i) => `<span><kbd>${keys[i]}</kbd>${t}</span>`).join('')}</p>`;
  }
  // Botão principal da opção escolhida, com o motivo escrito embaixo quando ainda não dá para usar.
  function mainAction(label, action, ok, why, { extra = '', ask = '' } = {}) {
    return banner(ok && asking && ask ? ask : label, action, ok, why, `tabindex="-1" ${ask ? 'data-ask="1"' : ''} ${extra}`) + (ok ? '' : `<p class="sv-why">${esc(why)}</p>`);
  }
  function pips(rank) {
    return `<span class="pips" aria-label="Nível ${rank} de ${C.MAX_RANK}">${Array.from({ length: C.MAX_RANK }, (_, i) => `<i class="${i < rank ? 'on' : ''}"></i>`).join('')}</span>`;
  }
  function stats(info) {
    if (!info.definition) return '';
    const r = info.gear.rank, F = C.FORGE[info.slot], max = r >= C.MAX_RANK;
    const rows = info.slot === 'weapon'
      ? [['Ataque', (info.definition.attack || 0) + r * F.attack, (info.definition.attack || 0) + (r + 1) * F.attack]]
      : [['Defesa', (info.definition.defense || 0) + r * F.defense, (info.definition.defense || 0) + (r + 1) * F.defense],
         ['Vida máxima', '+' + r * F.vitality, '+' + (r + 1) * F.vitality]];
    return `<dl class="sv-stats">${rows.map(([k, v, n]) => `<div><dt>${k}</dt><dd>${v}${max ? '' : `<span class="arrow" aria-label="depois">▸</span><em>${n}</em>`}</dd></div>`).join('')}</dl>`;
  }
  function cost(list) {
    return `<div class="sv-cost" aria-label="Custo"><span class="sv-cost-label">Custo</span>${list.map(([ic, need, have, label]) =>
      `<span class="${have < need ? 'lack' : ''}" aria-label="${need} ${label}, você tem ${have}">${icon(ic)}<b>${need}</b><small>tem ${have}</small></span>`).join('')}</div>`;
  }
  function banner(label, action, ok, reason, extra = '') {
    return `<button type="button" class="banner-btn" data-hub-action="${action}" ${extra} aria-disabled="${!ok}" ${ok ? '' : `data-reason="${esc(reason)}"`}><span>${label}</span><kbd>${usingPad ? padLabel('a') : 'Enter'}</kbd></button>`;
  }
  function forgeReason(state, info) {
    if (!state.bag) return 'Conclua o primeiro capítulo para trazer a mochila ao Pátio.';
    if (!info.definition) return 'Nada equipado.';
    if (info.gear.rank >= C.MAX_RANK) return 'Já está no nível máximo.';
    if (state.bag.gold < info.forgeCost.gold) return `Faltam ${info.forgeCost.gold - state.bag.gold} moedas.`;
    { const n = info.forgeCost.material - state.supplies.ore; return n === 1 ? 'Falta 1 unidade de cobre bruto.' : `Faltam ${n} unidades de cobre bruto.`; }
  }
  /* ---------- Expedições: livro com uma expedição por página dupla ---------- */
  const XP = ['archive', 'glasshouse', 'forest'], ROMAN = ['I', 'II', 'III'];
  const XP_INFO = {
    archive: { rooms: 10, boss: 'Vigia do Selo', text: 'Salas alagadas sob a biblioteca da maré e um selo que alguém ainda guarda.' },
    glasshouse: { rooms: 15, boss: 'Regente das Raízes', text: 'Uma estufa tomada por trepadeiras, com vidraças a saltar e uma semente acesa no coração.' },
    forest: { rooms: 23, boss: 'Cerval das Cachoeiras', text: 'Clareiras, rios e ruínas de uma floresta antiga que esqueceu a chuva.' },
  };
  let book = null;
  function xpState(i) {
    const state = C.read(), id = XP[i];
    return { state, id, ch: C.CHAPTERS[id], info: XP_INFO[id], done: !!state.completed?.includes(id), open: C.unlocked(state, id) };
  }
  function xpPage(i, side) {
    const { id, ch, info, done, open } = xpState(i);
    if (side === 'left') return `<p class="xb-kicker">Capítulo ${ROMAN[i]}</p><h3 class="xb-title">${esc(ch.title)}</h3>
      <div class="xb-photo"><canvas class="xp-art" data-art="${id}" width="128" height="58" aria-hidden="true"></canvas>
        <span class="xp-tape xp-tape-l"></span><span class="xp-tape xp-tape-r"></span><span class="xp-seal" aria-hidden="true">${ROMAN[i]}</span>
        ${done ? '<span class="xp-stamp">Concluído</span>' : open ? '' : `<span class="xp-lock">${icon('rune')}<small>Selado</small></span>`}</div>
      <p class="xb-text">${esc(info.text)}</p>`;
    const need = ch.requires ? C.CHAPTERS[ch.requires]?.title : '';
    const loot = [['coin', ch.gold, 'moedas'], ['ore', ch.ore, 'cobre bruto'], ['ember', ch.ember, 'fragmentos de eco']]
      .map(([ic, n, label]) => `<span title="${label}">${icon(ic)}<b>+${n}</b></span>`).join('');
    return `<dl class="xb-facts"><div><dt>Guardião</dt><dd>${esc(info.boss)}</dd></div><div><dt>Salas</dt><dd>${info.rooms}</dd></div>
      <div><dt>Situação</dt><dd>${done ? 'Concluída' : open ? 'Nova' : 'Selada'}</dd></div></dl>
      <p class="xb-sub">Recompensas</p><div class="xp-loot" aria-label="Recompensas">${loot}</div>
      ${open ? '' : `<p class="xb-lockline">Conclua ${esc(need || 'o capítulo anterior')} para abrir.</p>`}
      ${banner(done ? 'Revisitar' : 'Atravessar', 'travel', open, `Conclua ${need || 'o capítulo anterior'} primeiro.`, `data-chapter="${id}"`)}`;
  }
  function xpMount(el, i, side) {
    const { done, open } = xpState(i);
    el.classList.toggle('is-done', done); el.classList.toggle('is-locked', !open);
    el.querySelectorAll('.xp-art').forEach(c => root.AuroraExpeditionArt?.mount(c, c.dataset.art));
    el.querySelectorAll('[data-hub-action]').forEach(b => b.addEventListener('click', act));
  }
  function padKeys() {
    if (!book) return;
    const [prev, next] = veil.querySelectorAll('.pb-turn kbd');
    if (prev) prev.textContent = usingPad ? padLabel('lb') : 'Q';
    if (next) next.textContent = usingPad ? padLabel('rb') : 'E';
  }
  function openBook(area) {
    const state = C.read();
    const fresh = XP.findIndex(id => C.unlocked(state, id) && !state.completed?.includes(id));
    const start = fresh >= 0 ? fresh : Math.max(0, XP.filter(id => C.unlocked(state, id)).length - 1);
    book = root.AuroraPageBook.create(area, {
      count: XP.length, start, label: 'Expedições', tabLabel: i => `Capítulo ${ROMAN[i]}: ${C.CHAPTERS[XP[i]].title}`,
      render: xpPage, mount: xpMount,
      sound: () => S.sfx('page'),
      onChange: () => { book.page('right').querySelector('.banner-btn')?.focus({ preventScroll: true }); },
    });
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'pb-close'; close.setAttribute('aria-label', 'Fechar'); close.textContent = '×';
    close.addEventListener('click', () => closeStation());
    area.querySelector('.pb-book').append(close);
    padKeys();
  }
  function xpTravel(id) {
    if (!book || book.busy) return;
    const { ch } = xpState(XP.indexOf(id));
    book.leaf(`<div class="xb-leave"><p class="xb-kicker">Capítulo ${ROMAN[XP.indexOf(id)]}</p><h3 class="xb-title">${esc(ch.title)}</h3>
        <div class="xb-photo"><canvas class="xp-art" data-art="${id}" width="128" height="58" aria-hidden="true"></canvas></div></div>`,
      `<div class="xb-leave"><div class="xb-portal">Portal<br>aberto</div><p class="xb-text">Aurora atravessa...</p></div>`,
      () => setTimeout(() => { closeStation(true); travel(id); }, 420));
  }

  /* ---------- Forja: arma e traje na mesma lista ---------- */
  const SLOTS = ['weapon', 'armor'];
  function forgeView(state) {
    const gold = state.bag?.gold || 0, all = Object.fromEntries(SLOTS.map(s => [s, C.equipment(state, s)]));
    pick = pick || SLOTS.find(s => all[s].canForge) || 'weapon';
    const list = SLOTS.map(s => { const { definition: d, gear } = all[s];
      return option(s, icon(SLOT[s].icon), d ? esc(d.name) + (gear.rank ? ` <em>+${gear.rank}</em>` : '') : 'Nada equipado', SLOT[s].name, d ? pips(gear.rank) : ''); }).join('');
    const info = all[pick], max = info.gear.rank >= C.MAX_RANK;
    return optionList('Equipamento', list) + `<div class="sv-detail">${stats(info)}
      ${info.definition && !max ? cost([['coin', info.forgeCost.gold, gold, 'moedas'], ['ore', info.forgeCost.material, state.supplies.ore, 'cobre bruto']]) : ''}
      ${mainAction(max ? 'Nível máximo' : `Aprimorar ${SLOT[pick].name.toLowerCase()}`, 'forge', info.canForge, forgeReason(state, info))}</div>`;
  }
  /* ---------- Encantos: as quatro runas na mesma lista ---------- */
  const runeSlot = id => SLOTS.find(s => Object.hasOwn(C.RUNES[s], id));
  function runeView(state) {
    const gold = state.bag?.gold || 0, all = Object.fromEntries(SLOTS.map(s => [s, C.equipment(state, s)]));
    const ids = SLOTS.flatMap(s => Object.keys(C.RUNES[s]));
    pick = pick || ids.find(id => all[runeSlot(id)].canEnchant(id)) || ids[0];
    const list = ids.map(id => { const s = runeSlot(id);
      return option(id, icon(RUNE_ICON[id]), esc(C.RUNES[s][id].name), `${SLOT[s].name} · ${esc(C.RUNES[s][id].element)}`, all[s].gear.rune === id ? '<i class="sv-tag">Gravada</i>' : ''); }).join('');
    const slot = runeSlot(pick), info = all[slot], on = info.gear.rune === pick, old = info.gear.rune && info.runes[info.gear.rune];
    const why = !state.bag ? 'Conclua o primeiro capítulo para trazer a mochila ao Pátio.' : !info.definition ? 'Nada equipado.' : on ? 'Esta runa já está gravada.' :
      gold < info.runeCost.gold ? `Faltam ${info.runeCost.gold - gold} moedas.` : 'Falta 1 fragmento de eco.';
    return optionList('Runas', list) + `<div class="sv-detail"><p class="sv-text">${esc(info.runes[pick].text)}</p>
      ${on ? '' : cost([['coin', info.runeCost.gold, gold, 'moedas'], ['ember', info.runeCost.material, state.supplies.ember, 'fragmentos de eco']])}
      ${old && !on ? `<p class="sv-text is-soft">Substitui a ${esc(old.name)}.</p>` : ''}
      ${mainAction(on ? 'Runa gravada' : `Gravar ${slot === 'weapon' ? 'na arma' : 'no traje'}`, 'rune', info.canEnchant(pick), why, { extra: `data-rune="${pick}"`, ask: old ? 'Confirmar a troca?' : '' })}</div>`;
  }
  /* ---------- Incubadora: o ovo e os companheiros na mesma lista ---------- */
  const petCanvas = id => `<canvas class="pet-art" data-pet-art="${id}" width="66" height="55" aria-hidden="true"></canvas>`;
  function nestView(state) {
    const egg = state.incubating, ready = !!egg && Date.now() >= egg.readyAt, choosing = !egg && state.eggs > 0;
    const pets = choosing ? Object.keys(C.PETS) : state.pets;
    const keys = [...(egg ? ['egg'] : []), ...pets];
    // Na escolha, o cursor começa num companheiro que ainda não nasceu.
    if (!keys.includes(pick)) pick = (choosing ? pets.find(id => !C.owns(state, id)) : keys[0]) || keys[0] || null;
    const tag = id => state.companion === id ? '<i class="sv-tag">Vai junto</i>' : '';
    const list = (egg ? option('egg', icon('egg'), `Ovo ${esc(C.PETS[egg.kind].of)}`, ready ? 'Está rachando!' : '<span class="sv-timer"></span>', '', ready ? ' is-ready' : ' is-warm') : '') +
      pets.map(id => { const p = C.PETS[id], e = Pets.ELEMENTS[p.element];
        return option(id, petCanvas(id), esc(p.pet), choosing ? `${icon(e.icon)} ${C.owns(state, id) ? 'Com você' : esc(e.name)}` : esc(p.kind), choosing ? '' : tag(id), choosing && !C.owns(state, id) ? ' is-asleep' : ''); }).join('');
    const status = choosing ? `${state.eggs} ${state.eggs === 1 ? 'ovo adormecido' : 'ovos adormecidos'}: quem vai nascer?` : keys.length ? '' : 'Berço vazio';
    const moves = p => `<dl class="nest-moves"><div><dt>${esc(p.strike.name)}</dt><dd>${esc(p.strike.text)}</dd></div>
      <div><dt>${esc(p.aid.name)}</dt><dd>${esc(p.aid.text)}</dd></div><div><dt>Golpe conjunto</dt><dd>${esc(Pets.JOINTS[p.element].text)}</dd></div></dl>`;
    let detail = '';
    if (pick === 'egg') detail = `${ready ? '' : '<div class="sv-bar" role="progressbar" aria-label="Incubação" aria-valuemin="0" aria-valuemax="100"><i></i></div>'}
      ${mainAction('Recolher companheiro', 'hatch', ready, 'O ovo ainda precisa de calor.')}`;
    else if (pick) {
      const p = C.PETS[pick], on = state.companion === pick;
      detail = `<p class="sv-text"><b>${esc(p.kind)}.</b>${choosing ? '' : ' ' + esc(p.text)}</p>${moves(p)}` + (C.owns(state, pick)
        ? mainAction(on ? 'Deixar no Pátio' : `Levar ${esc(p.pet)} junto`, 'companion', true, '', { extra: `data-pet="${on ? '' : pick}"` })
        : mainAction(`Despertar ${esc(p.pet)}`, 'incubate', true, '', { extra: `data-kind="${pick}"`, ask: `Confirmar ${esc(p.pet)}?` }));
    }
    return (keys.length ? '' : `<div class="sv-egg is-empty">${icon('egg')}</div>`) + (status ? `<p class="sv-status">${status}</p>` : '') +
      (keys.length ? optionList(choosing ? 'Quem vai nascer' : 'Companheiros', list, choosing ? 2 : 1) : '') +
      (detail ? `<div class="sv-detail">${detail}</div>` : '<p class="sv-note">Cada capítulo concluído rende um ovo adormecido.</p>');
  }
  // Os retratos respiram enquanto a Incubadora está aberta.
  let petFrame = 0;
  function petLoop() {
    cancelAnimationFrame(petFrame); PetArt.load();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function tick(now = performance.now()) {
      if (openId !== 'nest') return;
      for (const c of veil.querySelectorAll('[data-pet-art]')) PetArt.portrait(c, c.dataset.petArt, still ? 0 : now / 1000);
      petFrame = requestAnimationFrame(tick);
    })();
  }

  function renderStation() {
    if (!openId) return;
    const state = C.read(), area = $('hub-detail');
    if (openId === 'gate') {
      if (!book) openBook(area);
      return;
    }
    const had = area.contains(document.activeElement);
    area.innerHTML = { forge: forgeView, rune: runeView, nest: nestView }[openId](state) + hints();
    // Com o mouse, clicar escolhe; o botão de baixo confirma. Enter e o controle confirmam na própria opção.
    for (const b of options()) b.addEventListener('click', e => { if (e.detail || b.dataset.opt !== pick) choose(b.dataset.opt); else confirmOption(); });
    area.querySelectorAll('[data-hub-action]').forEach(b => b.addEventListener('click', act));
    if (openId === 'nest') petLoop();
    if (had) (current() || $('sv-back')).focus({ preventScroll: true });
    refreshIncubator(state);
  }
  function act(e) {
    const t = e.currentTarget, kind = t.dataset.hubAction;
    if (t.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      S.sfx('deny');
      t.classList.remove('is-shaking'); void t.offsetWidth; t.classList.add('is-shaking');
      const why = veil.querySelector('.sv-why');
      if (why) { why.classList.remove('is-shaking'); void why.offsetWidth; why.classList.add('is-shaking'); }
      else if (t.dataset.reason) notice(t.dataset.reason, 'mute');
      return;
    }
    // Decisões sem volta (quem nasce, trocar uma runa) pedem um segundo toque; mudar de opção cancela.
    if (t.dataset.ask && !asking) { asking = true; S.sfx('click'); renderStation(); return; }
    asking = false;

    if (kind === 'travel') {
      if (book && openId === 'gate') { S.sfx('click'); xpTravel(t.dataset.chapter || 'archive'); return; }
      closeStation(true);
      travel(t.dataset.chapter || 'archive');
      return;
    }
    const slot = kind === 'rune' ? runeSlot(t.dataset.rune) : pick;
    const done = kind === 'incubate' ? C.incubate(t.dataset.kind) : kind === 'hatch' ? C.hatch() :
      kind === 'companion' ? C.setCompanion(t.dataset.pet || null) :
      kind === 'rune' ? C.improve('rune', slot, t.dataset.rune) : C.improve(kind, slot);
    if (!done) { S.sfx('deny'); return renderStation(); }
    const fx = { forge: ['forge', 'forge', 'forge'], rune: ['enchant', 'rune', 'rune'], incubate: ['incubate', 'nest', 'incubate'], hatch: ['hatch', 'nest', 'hatch'] }[kind];
    if (fx) { S.sfx(fx[0]); courtyard.burst(fx[1], fx[2]); } else S.sfx('click');
    const st = C.read(), info = kind === 'forge' ? C.equipment(st, slot) : null;
    if (kind === 'incubate') pick = 'egg'; else if (kind === 'hatch') pick = st.pets[st.pets.length - 1];
    const message = {
      forge: info && `${info.definition?.name || SLOT[slot].name} chegou a +${info.gear.rank}!`,
      rune: `${C.RUNES[slot]?.[t.dataset.rune]?.name || 'Runa'} gravada.`,
      incubate: `O ovo ${C.PETS[t.dataset.kind]?.of} começou a aquecer.`, hatch: `${C.PETS[st.pets[st.pets.length - 1]]?.pet || 'Um companheiro'} nasceu!`,
      companion: t.dataset.pet ? `${C.PETS[t.dataset.pet].pet} vai com você na próxima jornada.` : 'Você viajará sem companheiro.',
    };
    notice(message[kind], { forge: 'anvil', rune: 'rune', incubate: 'egg', hatch: 'pet', companion: 'pet' }[kind], fx ? 1100 : 0);
    renderStation(); renderHud();
  }
  /* Travessia: o portal suga a luz, a tela some e o capítulo carrega. */
  function travel(chapter) {
    if (replayArrival||!C.read().mantle) {
      if (!pause.hidden) setPause(false);
      if (!Intro.running) courtyard.walkTo('mentor', openMentor);
      return;
    }
    if (hub.classList.contains('is-leaving') || !C.unlocked(C.read(), chapter)) return;
    hub.classList.add('is-leaving');
    S.sfx('portal'); courtyard.burst('gate', 'portal');
    S.stopMusic(1.4); S.stopAmbience(1.6);
    courtyard.freeze(true);
    const fade = $('portal-fade'); fade.hidden = false;
    // Vórtice em pixel art nascendo do portal; sem o módulo, fica o gradiente antigo como reserva.
    if (root.AuroraPortalVortex) {
      const at = courtyard.screenOf?.('gate', 26);
      fade.classList.add('is-vortex');
      root.AuroraPortalVortex.play(fade, { x: at?.[0], y: at?.[1], palette: chapter, duration: 1.9 });
    }
    travelTimer = setTimeout(() => { location.href = 'isometrico/sala.html?jornada=kalandra&entrada=portal&capitulo=' + chapter; }, 1900);
  }
  // Voltar pelo navegador restaura a página do cache ainda "atravessando o portal": desfaz a travessia.
  let travelTimer = 0;
  addEventListener('pageshow', e => {
    if (!e.persisted || !hub.classList.contains('is-leaving')) return;
    clearTimeout(travelTimer); hub.classList.remove('is-leaving');
    const fade = $('portal-fade'); fade.hidden = true; fade.classList.remove('is-vortex'); fade.replaceChildren();
    courtyard.freeze(!pause.hidden || !!openId || !dialogue.hidden);
    S.startMusic(1.5); S.startAmbience(); renderHud();
  });
  function refreshIncubator(state) {
    if (hub.hidden) return;
    const egg = state.incubating;
    if (openId === 'nest' && egg) {
      const left = egg.readyAt - Date.now(), bar = veil.querySelector('.sv-bar i'), timer = veil.querySelector('.sv-timer');
      if (bar) { bar.style.width = (100 * (1 - Math.max(0, left) / C.INCUBATION_MS)).toFixed(1) + '%'; bar.parentElement.setAttribute('aria-valuenow', Math.round(100 * (1 - Math.max(0, left) / C.INCUBATION_MS))); }
      if (timer) timer.textContent = `Eclode em ${mmss(left)}`;
      if (left <= 0 && timer) renderStation();
    }
  }
  setInterval(() => { if (!hub.hidden) { const st = C.read(); refreshIncubator(st); if (st.incubating) renderHud(); } }, 1000);

  /* ---------- Pausa ---------- */
  function setPause(on, silent = false) {
    if (on === !pause.hidden) return;
    pause.hidden = !on;
    // O foco não escapa da pausa para o mapa, o HUD ou uma estação aberta.
    for (const el of [$('station-map'), document.querySelector('.hud-top'), prompt, veil]) if (el) el.inert = on || (el === $('station-map') && !dialogue.hidden);
    if(on){root.AuroraTutorial?.session.complete('pause');guide?.hide();}
    courtyard.freeze(on || !!openId);
    hub.classList.toggle('is-paused', on);
    S.duck(on ? 2 : openId ? 1 : 0);
    if (!silent) S.sfx(on ? 'pause' : 'resume');
    if (on) {
      pause.querySelector('button').focus({ preventScroll: true });
    }
    syncPrompt();
  }
  $('open-pause').onclick = () => { if (dialogue.hidden) setPause(true); };
  pause.addEventListener('click', e => {
    const b = e.target.closest('[data-pause]');
    if (!b) { if (e.target === pause) setPause(false); return; }
    S.sfx('click');
    ({ options: () => Options?.open('som', b), resume: () => setPause(false), title: showTitle })[b.dataset.pause]();
  });
  /* Opções: o mesmo caderno do menu principal, da pausa e dos capítulos. */
  const Options = root.AuroraOptions;
  $('open-options').onclick = () => { S.unlock(); titleOptions(); };
  Options?.onChange((id, v) => { if (id === 'sound') syncSound(); if (id === 'tips' && v) guideSteps = 0; });
  const ARROWS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  /* Menu principal: as setas percorrem as opções, como no controle. */
  addEventListener('keydown', e => {
    const dir = ARROWS[e.code];
    if (!dir || title.hidden || splash || memories.active || saves.active || Intro.running || Options?.isOpen || root.AuroraChapterCine?.running || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); Gamepad.navigate(title, { nav: dir, tap: {} }); S.sfx('tab');
  });
  addEventListener('keydown', e => {
    if (memories.active || root.AuroraChapterCine?.running || hub.hidden || Intro.running || guide?.blocking) return;
    if (openId && openId !== 'gate' && pause.hidden && dialogue.hidden && !e.altKey && !e.ctrlKey && !e.metaKey) {
      if (ARROWS[e.code]) { e.preventDefault(); moveOption(ARROWS[e.code]); return; }
      // Tecla segurada não confirma duas vezes.
      if (e.repeat && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) { e.preventDefault(); return; }
      if (e.code === 'KeyF' && !e.repeat) { e.preventDefault(); closeStation(); return; }
    }
    if (e.repeat) return;
    if (!dialogue.hidden && e.code==='Tab'){
      e.preventDefault();
      $('mentor-next').focus({preventScroll:true});
      return;
    }
    if (!pause.hidden && !Options?.isOpen && ARROWS[e.code]) {
      const items = [...pause.querySelectorAll('button:not([hidden]),input')].filter(el => el.offsetParent);
      const i = items.indexOf(document.activeElement);
      if (items.length) {
        e.preventDefault();
        const by = ['down', 'right'].includes(ARROWS[e.code]) ? 1 : -1;
        items[i < 0 ? (by > 0 ? 0 : items.length - 1) : (i + by + items.length) % items.length].focus({ preventScroll: true });
        S.sfx('tab');
      }
      return;
    }
    if (book && openId === 'gate' && pause.hidden && dialogue.hidden) {
      const dir = ['ArrowLeft', 'KeyA', 'KeyQ'].includes(e.code) ? -1 : ['ArrowRight', 'KeyD', 'KeyE'].includes(e.code) ? 1 : 0;
      if (dir) { e.preventDefault(); book.turn(dir); return; }
      if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.target.closest?.('button,a,input')) {
        e.preventDefault(); book.page('right').querySelector('.banner-btn')?.click(); return;
      }
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      if (hub.classList.contains('is-leaving')) return;
      if (!dialogue.hidden) closeMentor(); else if (!pause.hidden) setPause(false); else if (openId) closeStation(); else setPause(true);
    } else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && openId && pause.hidden && !e.target.closest?.('button,a,input')) {
      e.preventDefault(); confirmOption();
    }
  });

  let mantleAt=-1e9,mantleNow=false; // lido do save no máximo 2x por segundo, não a cada quadro
  function pollPad(now) {
    requestAnimationFrame(pollPad);
    padFrame = Gamepad.read(now);
    const guideDt=Math.min(.1,(now-guideLast)/1000);guideLast=now;
    if(guide){
      const blocked=memories.active||Options?.isOpen||root.AuroraChapterCine?.running||hub.hidden||document.hidden||!pause.hidden||!dialogue.hidden||!!openId||Intro.running||hub.classList.contains('is-leaving');
      if(blocked)guide.hide();
      else{if(now-mantleAt>500){mantleAt=now;mantleNow=C.read().mantle;}guide.update({scene:'hub',mantle:mantleNow},guideDt);}
    }
    if (Gamepad.active !== usingPad || Gamepad.kind !== padKind) {
      padKind = Gamepad.kind;
      usingPad = Gamepad.active;
      document.documentElement.classList.toggle('using-gamepad', usingPad);
      syncPrompt();
      for (const id of ORDER) markers[id].querySelector('kbd').textContent = usingPad ? padLabel('a') : 'F';
      const back = $('sv-back').querySelector('kbd');
      back.textContent = usingPad ? padLabel('b') : 'Esc';
      for (const key of $('hub-detail').querySelectorAll('.banner-btn kbd')) key.textContent = usingPad ? padLabel('a') : 'Enter';
      const keysLine = veil.querySelector('.sv-keys');
      if (keysLine) keysLine.outerHTML = hints();
      padKeys();
      $('hud-keys').hidden = usingPad;
      $('hud-xbox').hidden = !usingPad;
      const keys = $('hud-xbox').querySelectorAll('kbd');
      keys[1].textContent = padLabel('a');
      keys[2].textContent = padLabel('menu');
    }
    if (document.hidden) return;
    if(guide?.pad(padFrame)){padFrame={...padFrame,stick:{x:0,y:0},held:{},tap:{}};return;}
    const {tap, held, dpad} = padFrame;
    if(root.AuroraChapterCine?.running||memories.playing)return;
    if(memories.active){memories.pad(padFrame);return;}
    if(saves.active){saves.pad(padFrame);return;}
    if(Options?.isOpen){Options.pad(padFrame);return;}
    if (splash) { if (tap.a || tap.b || tap.menu) { S.unlock(); splash.skip(); } return; }
    if (Intro.running) {
      if (tap.a) S.unlock();
      Intro.gamepad(tap.a, !!held.b);
      return;
    }
    if (!title.hidden) return Gamepad.navigate(title, padFrame);
    if (hub.hidden || hub.classList.contains('is-leaving')) return;
    if (!dialogue.hidden) {
      if (tap.b || tap.menu) closeMentor();
      else if (tap.a) $('mentor-next').click();
      return;
    }
    if (!pause.hidden) {
      if (tap.b || tap.menu) setPause(false);
      else Gamepad.navigate(pause, padFrame);
    } else if (openId === 'gate' && book) {
      if (tap.b) closeStation();
      else if (tap.menu) setPause(true);
      else if (tap.lb || padFrame.nav === 'left') book.turn(-1);
      else if (tap.rb || padFrame.nav === 'right') book.turn(1);
      else if (tap.a) book.page('right').querySelector('.banner-btn')?.click();
    } else if (openId) {
      if (tap.b) closeStation();
      else if (tap.menu) setPause(true);
      else if (padFrame.nav) moveOption(padFrame.nav);
      else if (tap.a) { if (document.activeElement === $('sv-back')) closeStation(); else confirmOption(); }
    } else if (tap.menu) {
      setPause(true);
    } else if ((dpad && padFrame.nav) || (tap.a && $('station-map').contains(document.activeElement))) {
      Gamepad.navigate($('station-map'), padFrame);
    } else if ((padFrame.stick.x || padFrame.stick.y) && $('station-map').contains(document.activeElement)) {
      document.activeElement.blur();
    } else if (tap.a && near) {
      S.unlock();
      openStation(near);
    }
  }
  requestAnimationFrame(pollPad);

  const entry=new URL(location.href), saved=C.read();
  const arrivalLink=entry.searchParams.get('cena')==='chegada';
  if(arrivalLink){
    entry.searchParams.delete('cena');
    history.replaceState(null,'',entry.pathname+entry.search+entry.hash);
  }
  if(arrivalLink && saved.prologue){
    replayArrival=saved.mantle;
    showHub('standing');
  }else if(['#patio','#retorno'].includes(location.hash) && saved.prologue)showHub(false,location.hash==='#retorno');
  else showTitle(true);
})(window);
