/*
 * Caderno secreto para testar o jogo. Na pausa (do capítulo ou do Pátio), segurar o botão de atacar:
 * J no teclado, X no Xbox, □ no PlayStation; no toque, segurar a palavra "Pausa".
 * As chaves (vida, Alvorada…) valem até a aba fechar; o resto muda a expedição ou o save na hora.
 */
(function (root) {
  'use strict';
  const doc = root.document, O = root.AuroraOptions;
  if (!O) return;
  const Bag = () => root.SanctuaryBag, K = () => root.AuroraCampaign, TB = () => root.AuroraTurnBattle;
  const mundo = () => root.auroraDungeon?.world || null;          // capítulo
  const patio = () => !root.auroraDungeon && !!K()?.ajusta;       // Pátio
  const KEY = 'estandartes-cheats', SEGURA = 900;
  const on = (() => { try { return JSON.parse(root.sessionStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const guarda = () => { try { root.sessionStorage.setItem(KEY, JSON.stringify(on)); } catch { /* sem armazenamento */ } };
  let mudou = false, destino = null;

  /* ---------- Onde cada coisa mora: na mochila da expedição ou no save ---------- */
  const mochila = () => mundo()?.bag || (patio() ? K().read().bag : null);
  function mexe(fn) {
    if (mundo()) fn(mundo().bag);
    else { K().ajusta(state => { if (state.bag) fn(state.bag, state); }); mudou = true; }
    return true;
  }
  const soma = (bag, id, n) => n > 0 ? Bag().add(bag, id, n) : Bag().remove(bag, id, Math.min(-n, Bag().count(bag, id)));
  const chave = (label, id) => ({ tab: 'batalha', label, values: [false, true], text: v => v ? 'Ligado' : 'Desligado', has: () => true, get: () => !!on[id], set: v => { on[id] = v; guarda(); } });
  const item = (label, id, n, has = () => true) => ({ tab: 'mochila', label, text: v => '×' + v, has: () => !!mochila() && has(), get: () => Bag().count(mochila(), id), step: d => mexe(bag => soma(bag, id, d * n)) });
  const acao = (tab, label, has, get, run) => ({ tab, label, has, get, text: v => v, run });
  const capitulos = () => Object.keys(K().CHAPTERS);
  const TECNICAS = ['whirlwind', 'frost'];
  const sabe = () => (mundo() ? mundo().hero.learnedSkills || [] : K().read().skills);

  /* ---------- Salas ---------- */
  const salas = () => [...mundo().floor.rooms.values()];
  const nome = r => r.title || r.short || r.id;
  const alvo = () => salas().find(r => r.id === destino) || mundo().room;
  const chefe = r => r.miniboss || r.boss || r.forest?.miniboss;
  function vai() {
    const w = mundo(), r = alvo();
    if (w.battle || r === w.room || w.hero.state === 'dead') return nega();
    const door = ['w', 'n', 'e', 's'].find(d => r.doors?.[d]);
    continua();
    w.viagem = { sala: r.id, porta: door ? root.AuroraDungeon.OPPOSITE[door] : null };
  }
  const nega = () => { root.AuroraSound?.ui('deny'); };
  function continua() { root.auroraDungeon.setPaused(false); }

  const TRAPACAS = {
    cVida: chave('Vida infinita', 'vida'),
    cAlvorada: chave('Alvorada sempre cheia', 'alvorada'),
    cConjunto: chave('Golpe conjunto sempre cheio', 'conjunto'),
    cLumes: chave('Lumes sempre cheios', 'lumes'),
    cForca: { tab: 'batalha', label: 'Força dos golpes', values: [1, 2, 5, 20], text: v => v === 1 ? 'Normal' : '×' + v, has: () => true, get: () => on.forca || 1, set: v => { on.forca = v; guarda(); } },
    cVence: acao('batalha', 'Vencer a luta', () => !!mundo(), () => '', () => { mundo().vencer = mundo().battle ? { batalha: true } : { sala: mundo().room, t: 3 }; continua(); }),
    cTonico: item('Tônicos', 'tonic', 5),
    cEnergia: item('Poções de energia', 'energyPotion', 5),
    cMoedas: { tab: 'mochila', label: 'Moedas', text: v => String(v), has: () => !!mochila(), get: () => mochila().gold, step: d => mexe(bag => { bag.gold = Math.max(0, bag.gold + d * 100); }) },
    cCobre: item('Cobre bruto', 'ore', 5, () => !!mundo()),
    cSeiva: item('Seiva', 'sap', 5, () => !!mundo()),
    cMateriais: { tab: 'mochila', label: 'Materiais da forja', text: v => '×' + v, has: patio, get: () => Math.min(...Object.values(K().read().supplies)),
      step: d => { K().ajusta(s => { for (const id of K().MATERIALS) s.supplies[id] = Math.max(0, s.supplies[id] + d * 10); }); mudou = true; return true; } },
    cDons: acao('mochila', 'Dons da forja', () => patio() && !!root.AuroraForja, () => K().read().dons.length + ' de ' + Object.keys(root.AuroraForja.DONS).length,
      () => { K().ajusta(s => { s.dons = Object.keys(root.AuroraForja.DONS); }); mudou = true; }),
    cTecnicas: acao('mochila', 'Técnicas', () => true, () => TECNICAS.filter(id => sabe().includes(id)).length + ' de ' + TECNICAS.length,
      () => { if (mundo()) mundo().hero.learnedSkills = TECNICAS.slice(); else { K().ajusta(s => { s.skills = TECNICAS.slice(); }); mudou = true; } }),
    cSala: { tab: 'caminho', label: 'Ir para', has: () => !!mundo(), get values() { return salas().map(r => r.id); }, get: () => alvo().id, set: id => { destino = id; },
      text: id => { const r = salas().find(r => r.id === id); return nome(r) + (chefe(r) ? ' · chefe' : ''); }, run: vai },
    cSaidas: acao('caminho', 'Abrir as saídas da sala', () => !!mundo(), () => '', () => { mundo().passe = mundo().room; continua(); }),
    cCapitulos: { tab: 'caminho', label: 'Capítulos concluídos', has: patio, text: v => v + ' de ' + capitulos().length, get: () => K().read().completed.length,
      step(d) {
        const n = K().read().completed.length + d;
        if (n < 0 || n > capitulos().length) return false;
        K().ajusta(s => {
          s.prologue = s.mantle = true; s.completed = capitulos().slice(0, n);
          // Quem nunca voltou de um capítulo ainda não tem mochila no Pátio.
          if (n && !s.bag) { s.bag = { slots: Array(20).fill(null), equipment: { weapon: 'starter', armor: 'crossingMantle', charm: null }, gold: 0 }; Bag().add(s.bag, 'tonic', 2); }
        });
        return mudou = true;
      } },
  };
  Object.assign(O.OPTS, TRAPACAS);

  /* ---------- O que as chaves fazem, a cada quadro do capítulo ---------- */
  function vive(w, dt) {
    const v = w.vencer;
    if (!v) return;
    if (v.batalha) { if (!w.battle || TB().vence(w)) w.vencer = null; return; }
    if (v.sala !== w.room || w.battle || (v.t -= dt) <= 0) { w.vencer = null; return; }
    // Mini-chefes adormecidos ficam: a luta deles é a de turnos.
    for (const e of w.enemies.slice()) if (e.dying < 0 && !TB()?.isBoss(e.type)) {
      e.aberto = Math.max(e.aberto || 0, .1);
      root.AuroraCombat.damageEnemy(w, e, 99999, 0, { x: 0, y: 1 }, { hitstop: 0, ambient: true });
    }
  }
  function passagem(w) {
    if (!w.passe) return;
    if (w.passe !== w.room) { w.passe = null; return; }
    w.room.sealed = false; w.doorsOpen = true;
    for (const p of w.room.props) if (p.tranca && !p.broken) { if (p.sobe !== undefined) p.abrindo = true; else p.broken = true; }
    for (const d of Object.keys(w.room.exitLocks || {})) if (root.AuroraDungeon.neighbor(w.floor, w.room, d)) w.room.exitLocks[d] = false;
  }
  function tick(w, dt) {
    const h = w.hero, b = w.battle, max = root.AuroraTuning.special.max;
    w.forca = on.forca || 1;
    if (h.state === 'dead') return;
    if (on.vida) h.hp = h.chipHp = h.maxHp;
    if (on.alvorada && h.state !== 'special') h.energy = max;
    if (b && on.conjunto && b.ally && b.orven?.parte !== 3) b.bond = TB().BOND.max; // na última parte de Orven quem enche é a vela
    if (b && on.lumes) b.lumes = TB().LUMES.max;
    vive(w, dt); passagem(w);
  }

  /* ---------- Abrir: segurar o ataque na pausa ---------- */
  const painel = () => { const p = doc.getElementById('pausePanel') || doc.getElementById('pause'); return p && !p.hidden && !O.isOpen ? p : null; };
  function abre() {
    solta();
    if (!painel()) return;
    destino = null; mudou = false;
    O.open('batalha', doc.activeElement, [], { title: 'Trapaças', tabs: [['batalha', 'Batalha'], ['mochila', 'Mochila'], ['caminho', 'Caminho']],
      // No Pátio, o que mudou no save aparece ao fechar: a página recomeça já no Pátio.
      onClose() { if (mudou && patio()) { root.history.replaceState(null, '', '#patio'); root.location.reload(); } } });
  }
  let timer = 0, desde = 0;
  function solta() { clearTimeout(timer); timer = 0; }
  function comeca() { solta(); if (painel()) timer = setTimeout(abre, SEGURA); }
  root.addEventListener('keydown', e => { if (e.code === 'KeyJ' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) comeca(); }, true);
  root.addEventListener('keyup', e => { if (e.code === 'KeyJ') solta(); }, true);
  root.addEventListener('blur', solta);
  doc.addEventListener('pointerdown', e => { if (e.target.closest?.('#pauseTitle, #pause-title')) { e.preventDefault(); comeca(); } });
  for (const ev of ['pointerup', 'pointercancel']) doc.addEventListener(ev, solta);
  doc.addEventListener('contextmenu', e => { if (e.target.closest?.('#pauseTitle, #pause-title')) e.preventDefault(); });
  /* Controle: chamado a cada quadro da pausa. Só conta se o botão foi apertado já dentro dela. */
  let ultimo = 0, preso = false;
  function segura(held) {
    const now = root.performance.now();
    if (now - ultimo > 250) { preso = !!held; desde = 0; } // a pausa acabou de abrir
    ultimo = now;
    if (!held) { preso = false; desde = 0; return; }
    if (preso) return;
    if (!desde) desde = now;
    else if (now - desde >= SEGURA) { preso = true; abre(); }
  }

  root.AuroraCheats = { tick, segura, abre, on, TRAPACAS };
})(window);
