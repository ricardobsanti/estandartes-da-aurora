/* Progressão do Capítulo I: explorar as salas, vencer o Vigia do Selo no santuário,
   recolher o pergaminho (uma técnica) e voltar a Kalandra pelo portal. */
(function (root) {
  'use strict';
  const TITLE = 'Vigia do Selo';
  const SKILLS = {
    whirlwind: { element:'fire', school: 'Brasa', description: 'Avance enquanto gira com a lâmina em chamas. Controle a direção para alcançar novos inimigos; cada alvo recebe um impacto por uso.' },
    frost: { element:'water', school: 'Gelo', description: 'Lance frio à frente e retarde os inimigos atingidos.' },
  };

  // Four permanent roots. Future techniques are previews, never spendable unlocks.
  const ELEMENTS = [
    {id:'fire',name:'Fogo',theme:'Brasa e movimento',description:'Transforme movimento em pressão. A Brasa abre este caminho com cortes em chamas.',skills:['whirlwind'],future:['Chama Viva']},
    {id:'water',name:'Água',theme:'Marés e gelo',description:'Controle o ritmo do confronto. O Gelo é uma ramificação de Água e desacelera os inimigos.',skills:['frost'],future:['Maré Serena']},
    {id:'wind',name:'Vento',theme:'Mobilidade e alcance',description:'Um caminho de mobilidade e alcance. As técnicas deste elemento chegarão em uma próxima etapa.',skills:[],future:['Passo dos Ventos','Lâmina de Ar']},
    {id:'earth',name:'Terra',theme:'Proteção e impacto',description:'Um caminho de resistência e força. As técnicas deste elemento chegarão em uma próxima etapa.',skills:[],future:['Pele de Pedra','Abalo']},
  ];

  function prepare(w) {
    w.progression = { phase: 'explore', scroll: null, received: false, points: 0 };
    w.hero.learnedSkills = [];
  }

  function afterStep(w) {
    const progress = w.progression;
    if (!w.room.cleared || !w.room.boss || progress.phase !== 'boss') return;
    w.projectiles.length = 0;
    const spot = { x: 266, y: 188 };
    // Primeiro ovo da jornada: o Vigia guardava um Ovo de brasa (só uma vez por save).
    if (w.campaignRun && w.floor.id !== 'glasshouse' && !w.campaignRun.eggOwned && !w.campaignRun.eggDropped && root.AuroraCombat) {
      w.campaignRun.eggDropped = true;
      root.AuroraCombat.spawnLoot(w, spot.x, spot.y, [{ id: 'eggEmber', qty: 1 }], 0.6);
      w.events.push({ type: 'eggFound' });
    }
    if (progress.received) {
      progress.phase = 'mastered';
      return;
    }
    progress.phase = 'reward';
    const spots = [[0, 0], [0, 14], [14, 0], [-14, 0], [0, -14]];
    const free = spots.map(([dx, dy]) => ({ x: spot.x + dx, y: spot.y + 24 + dy }))
      .find(p => !root.AuroraDungeon.blockedLocal(w.room, p.x, p.y, 8, true));
    progress.scroll = { ...(free || { x: w.hero.x, y: w.hero.y }), born: w.time, room: w.room };
    w.events.push({ type: 'bossScroll' });
  }

  function target(w) {
    const scroll = w?.progression?.scroll;
    if (!scroll || scroll.room && scroll.room !== w.room || !w.doorsOpen || !['move', 'guard'].includes(w.hero.state)) return null;
    return Math.hypot(w.hero.x - scroll.x, w.hero.y - scroll.y) <= 27 ? scroll : null;
  }

  function collect(w) {
    if (!target(w) || w.progression.received) return false;
    Object.assign(w.progression, { scroll: null, received: true, phase: 'mastered' });
    w.progression.points++;
    return true;
  }

  function learn(w, id) {
    const progress = w?.progression;
    if (!progress || !Object.hasOwn(SKILLS, id) || progress.points < 1 || w.hero.learnedSkills.includes(id)) return false;
    w.hero.learnedSkills.push(id);
    progress.points--;
    return true;
  }

  const api = { TITLE, SKILLS, ELEMENTS, prepare, afterStep, target, collect, learn };
  root.AuroraRoomProgression = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
