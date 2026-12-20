/* Books are discovered in the world and remain available in this expedition's diary. */
(function(root){
  'use strict';
  const entries={
    'entry:pedestal':{id:'watch',title:'O último vigia',place:'Pórtico da Vigília',text:'A água subiu depois que os sinos se calaram. Deixamos provisões nos cantos e seguimos pela passagem ao norte. Quem vier depois: não confie no silêncio das pedras.',tip:'A cisterna ao norte guarda um baú. Derrube os guardiões da galeria para liberar a passagem seguinte.'},
    'sanctum:desk':{id:'boreal',title:'Anotações sobre os ecos',place:'Santuário da Maré',text:'O frio retarda as memórias presas à pedra. Uma lâmina em movimento abre espaço quando os ecos cercam o portador. Força sem intervalo apenas alimenta a cripta.',tip:'Q (RT no controle) lança a técnica ativa; R (Y) troca entre Sopro Boreal e Giro da Brasa. Cada uso gasta cartas de energia, que voltam com golpes certeiros.'},
    'sanctum:pedestal':{id:'tide',title:'O altar da maré',place:'Santuário da Maré',text:'Não falta uma chave. Falta uma vigília inteira. Quando o último guardião se desfizer, a maré deixará um caminho de luz no coração da sala.',tip:'Vença os guardiões do santuário e atravesse o portal para concluir a jornada.'},
  };
  function definition(room,p){return p.record||entries[room.isoTheme+':'+p.kind]||null;}
  function target(w){
    if(!w?.adventure)return null;
    return w.room.props.filter(p=>definition(w.room,p)&&Math.hypot(p.x-w.hero.x,p.y-w.hero.y)<=42).sort((a,b)=>Math.hypot(a.x-w.hero.x,a.y-w.hero.y)-Math.hypot(b.x-w.hero.x,b.y-w.hero.y))[0]||null;
  }
  function safeToRead(w) {
    return w?.doorsOpen || (w?.room?.sealed && w.enemies.every(e=>e.dying>=0));
  }
  function available(w) {
    return safeToRead(w) && ['move','guard'].includes(w.hero.state) ? target(w) : null;
  }
  function read(w){
    const p=target(w);if(!p)return {reason:'Aproxime-se de um livro para ler.'};
    if(!safeToRead(w))return {reason:'Dissipe os guardiões antes de consultar o livro.'};
    if(!['move','guard'].includes(w.hero.state))return {reason:'Espere a ação terminar para ler.'};
    const entry=definition(w.room,p),records=w.records||(w.records=[]),fresh=!records.includes(entry.id);
    if(fresh)records.push(entry.id);w.activeRecord=entry.id;return {entry,fresh};
  }
  const api={entries,definition,target,available,read};root.AuroraRoomRecords=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
