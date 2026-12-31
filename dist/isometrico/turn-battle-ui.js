/* Painel da batalha por turnos (0.49): folhas do caderno da Aurora.
 *  - Comandos ao lado da Aurora (Atacar, Técnicas, Itens, Alvorada), com o que cada um faz;
 *  - ficha da Aurora (vida, energia, lumes e reforço) no canto de baixo;
 *  - fila de quem age, com retrato e nome, na folha do canto direito: o primeiro é a vez de agora;
 *  - nome e vida do mini-chefe no alto, e a faixa com o nome de cada golpe.
 * O teclado e o controle navegam pela lógica (turn-battle.js); o painel só mostra e aceita clique/toque.
 * Escreve no DOM apenas quando algo muda. main.js chama update() a cada quadro. */
(function(root){
  'use strict';
  const TB=root.AuroraTurnBattle,T=root.AuroraTuning;
  const stage=document.getElementById('stage');
  if(!stage||!TB)return;
  const el=document.createElement('section');
  el.id='turnBattle';el.className='tb';el.hidden=true;el.setAttribute('aria-live','polite');
  el.innerHTML=
    '<header class="tb-boss"><span class="tb-boss-name"></span><div class="tb-meter"><i class="chip"></i><i class="fill"></i></div></header>'+
    '<div class="tb-banner" hidden><small></small><strong></strong></div>'+
    '<nav class="tb-commands" aria-label="Comandos da batalha"><h2></h2><ol></ol><p class="tb-info"></p><p class="tb-keys"></p></nav>'+
    '<aside class="tb-order"><h2>Ordem</h2><div><ol></ol></div></aside>'+
    '<aside class="tb-party"><strong>Aurora</strong>'+
      '<div class="tb-row"><span>Vida</span><div class="tb-meter life"><i class="chip"></i><i class="fill"></i></div><b></b></div>'+
      '<div class="tb-row"><span>Energia</span><div class="tb-meter energy"><i class="fill"></i></div><b></b></div>'+
      '<div class="tb-row"><span>Lumes</span><span class="tb-pips"></span><b class="tb-boost"></b></div><div class="tb-row tb-bond" hidden><span>Laço</span><div class="tb-meter bond"><i class="fill"></i></div><b></b></div><p class="tb-ally" hidden></p></aside>'+
    '<p class="tb-tip" hidden></p><i class="tb-bar top"></i><i class="tb-bar low"></i>';
  stage.append(el);
  const $=s=>el.querySelector(s);
  const boss={root:$('.tb-boss'),name:$('.tb-boss-name'),chip:$('.tb-boss .chip'),fill:$('.tb-boss .fill')};
  const banner={root:$('.tb-banner'),kicker:$('.tb-banner small'),text:$('.tb-banner strong')};
  const menu={root:$('.tb-commands'),title:$('.tb-commands h2'),list:$('.tb-commands ol'),info:$('.tb-info'),keys:$('.tb-keys')};
  const party=el.querySelector('.tb-party'),rows=party.querySelectorAll('.tb-row');
  const life={chip:rows[0].querySelector('.chip'),fill:rows[0].querySelector('.fill'),num:rows[0].querySelector('b')};
  const energy={fill:rows[1].querySelector('.fill'),num:rows[1].querySelector('b')};
  const bondRow={root:rows[3],fill:rows[3].querySelector('.fill'),num:rows[3].querySelector('b')};
  const pips=rows[2].querySelector('.tb-pips'),boostLabel=rows[2].querySelector('.tb-boost');
  const allyLine=$('.tb-ally'),tip=$('.tb-tip'),order={root:$('.tb-order'),list:$('.tb-order ol')};
  // Ícones de 16 px desenhados em pixels inteiros (sem curvas): espada, estrela, frasco, sol...
  const ICONS={
    attack:'M12 1h3v3h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v-1H7V9h1V8h1V7h1V6h1V5h1V4h1V3h-1zM3 9h1v1h1v1h1v1h1v1H6v1H5v-1H4v1H3v1H1v-2h1v-1h1v-1H2v-1h1z',
    skills:'M7 1h2v4h2v2h4v2h-4v2H9v4H7v-4H5V9H1V7h4V5h2z',
    items:'M6 1h4v2H9v2h1v1h1v1h1v7H4V7h1V6h1V5h1V3H6zM5 9v3h6V9z',
    dawn:'M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM5 4h6v1h1v6h-1v1H5v-1H4V5h1z',
    whirlwind:'M3 2h9v2H3v7h8V7H7v2H5V5h8v8H1V4h2z',
    frost:'M7 1h2v4l3-3 2 2-3 3h4v2h-4l3 3-2 2-3-3v4H7v-4l-3 3-2-2 3-3H1V7h4L2 4l2-2 3 3z',
    tonic:'M6 1h4v2H9v2h1v1h1v1h1v7H4V7h1V6h1V5h1V3H6zM5 9v3h6V9z',
    energyPotion:'M6 1h4v2H9v2h1v1h1v1h1v7H4V7h1V6h1V5h1V3H6zM8 7H7v2H6v1h1v3h1v-2h2v-1H8z',
    dawnEssence:'M6 1h4v2H9v2h1v1h1v1h1v7H4V7h1V6h1V5h1V3H6zM7 7v2H5v1h2v3h2v-3h2V9H9V7z',
    fire:'M7 0h2v2h1v2h2v2h1v6h-1v2h-2v1H6v-1H4v-2H3V7h1V5h2V3h1zM7 7v2H6v3h1v1h2v-1h1V9H9V7z',
    water:'M7 1h2v2h1v2h1v2h1v5h-1v2H9v1H7v-1H5v-2H4V7h1V5h1V3h1zM6 9v2h1v1h2v-1H8v-1H7V9z',
    wind:'M8 2h4v1h1v3h-1v1H1V5h9V4H8zM1 8h13v1h1v3h-1v1h-4v-2h3v-1H1zM1 11h7v1h1v2H8v1H5v-2h2z',
    earth:'M6 2h4v1h2v2h2v4h1v4H1V9h1V6h2V3h2zM6 4v3H4v3h3V7h2V4zM10 8v3h3V8z',
    joint:'M3 2h4v1h1v2H7V4H4v4h2v2H3V9H2V3h1zM9 2h4v1h1v6h-1v1h-3V8h2V4H9v2H8V3h1zM7 6h2v2h1v3H9v3H7v-3H6V8h1z',
    petAcende:'M8 1c1 3-1 3 1 5 1 0 1-1 1-2 2 2 3 4 3 6a5 5 0 0 1-10 0c0-3 3-4 5-9zM8 9c-1 1-2 2-2 3a2 2 0 0 0 4 0c0-1-1-1-2-3z',
    petAid:'M3 2h4v1h2V2h4v1h1v5h-1v2h-2v2H9v2H7v-2H5v-2H3V8H2V3h1zM7 5v2H5v2h2v2h2V9h2V7H9V5z',
    wait:'M3 1h10v2h-1v2h-1v1h-1v1H9v2h1v1h1v1h1v2h1v2H3v-2h1v-2h1v-1h1V9h1V7H6V6H5V5H4V3H3zM6 3v1h4V3z',
    petWait:'M3 1h10v2h-1v2h-1v1h-1v1H9v2h1v1h1v1h1v2h1v2H3v-2h1v-2h1v-1h1V9h1V7H6V6H5V5H4V3H3zM6 3v1h4V3z',
    target:'M7 0h2v5H7zM7 11h2v5H7zM0 7h5v2H0zM11 7h5v2h-5zM6 6h4v4H6z',
  };
  const PET={veil:'Véu de Fuligem',shell:'Carapaça',quake:'Abalo'};
  const icon=id=>'<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="'+(ICONS[id]||ICONS.target)+'" fill="currentColor" fill-rule="evenodd"/></svg>';
  let lastOrder='';
  let world=null,lastList='',lastLevel='',lastIndex=-1,lastKeys='';
  const set=(node,key,value)=>{if(node[key]!==value)node[key]=value;};
  const style=(node,key,value)=>{if(node.style[key]!==value)node.style[key]=value;};
  const pct=v=>(Math.round(v*1e4)/100)+'%';

  function items(w,b){
    const c=TB.commands(w),m=b.menu;
    if(m.level==='root'&&b.who==='pet')return{title:'Vez '+b.ally.def.of,level:'root',index:m.pet,list:c.pet.map(r=>({id:r.id==='petStrike'?b.ally.def.element:r.id,label:r.label,ok:r.ok,info:r.ok?r.hint:r.reason,extra:''}))};
    if(m.level==='root')return{title:'Vez da Aurora',level:'root',index:m.index,list:c.root.map(r=>({id:r.id,label:r.label,ok:r.ok,info:r.ok?r.hint:r.reason,
      extra:r.id==='dawn'?Math.floor(w.hero.energy)+'/'+T.special.max:r.id==='items'?'×'+c.items.reduce((n,i)=>n+i.qty,0):''}))};
    if(m.level==='skills')return{title:'Técnicas',level:'skills',index:m.sub,list:c.skills.map(s=>({id:s.id,label:s.label,ok:s.ok,
      info:(s.ok?(s.target==='all'?'Brasa em todos os inimigos':'Gelo num inimigo: atrasa a vez dele'):s.reason)+' · custa '+s.cost+' de energia',extra:String(s.cost)}))};
    if(m.level==='items')return{title:'Itens',level:'items',index:m.sub,list:c.items.map(i=>({id:i.id,label:i.label,ok:i.ok,
      info:i.ok?i.info:i.reason,extra:'×'+i.qty}))};
    const list=TB.targets(b);
    return{title:'Escolha o alvo',level:'target',index:m.target,list:list.map(f=>({id:f.sabido||w.kills[f.e.type]?root.AuroraPets.foeElement(f.e.type)||'target':'target',label:f.tag,ok:true,
      info:f.cast?'Preparando '+TB.MOVES[f.cast.move].name:'Age em '+f.wait+(f.wait===1?' turno':' turnos'),extra:f.e.hp+'/'+f.e.maxHp}))};
  }
  function renderOrder(b){
    // Com todos os lampiões apagados, ninguém sabe de quem é a próxima vez.
    const Art=root.AuroraTurnBattleArt,cego=!!b.postes&&TB.acesos(b)===0,list=TB.forecast(b,5),kind=a=>a.who?cego&&a.who!==b.act?.foe?'escuro':b.orven?.parte===3?'orvenVela':a.who.type:a.ally?b.ally.def.id:'aurora',name=a=>a.who?cego&&a.who!==b.act?.foe?'…':a.who.tag:a.ally?b.ally.def.pet:'Aurora';
    const target=b.phase==='command'&&b.menu.level==='target'?TB.targets(b)[b.menu.target]:null;
    const rows=list.map(a=>name(a)+(a.release||'')+(Art.face(kind(a)).done?'':'~')),key=rows.join('|');
    if(key!==lastOrder){
      // A fila andou: a folha sobe uma linha, em vez de trocar de repente.
      const moved=lastOrder&&lastOrder.split('|').slice(1).every((r,i)=>r===rows[i]);
      order.list.replaceChildren(...list.map((a,i)=>{
        const li=document.createElement('li'),c=document.createElement('canvas'),s=document.createElement('span'),note=cego&&a.who?'':a.release?TB.MOVES[a.release].note||TB.MOVES[a.release].name:i?'':'Agora';
        li.className=(a.who?a.who.def.boss?'boss':'foe':a.ally?'hero ally':'hero')+(i?'':' now')+(a.release?' heavy':'');
        c.width=c.height=24;c.getContext('2d').drawImage(Art.face(kind(a)),0,0);
        s.textContent=name(a);
        if(note){const m=document.createElement('small');m.textContent=note;s.append(m);}
        li.append(c,s);return li;
      }));
      order.list.classList.remove('step');if(moved){void order.list.offsetWidth;order.list.classList.add('step');}
      lastOrder=key;
    }
    [...order.list.children].forEach((li,i)=>li.classList.toggle('aim',!!target&&list[i].who===target));
  }
  function keyHints(w,b,pad){
    const P=root.AuroraGamepad,k=id=>pad?P.label(id):{a:'Enter',b:'Backspace',rb:'L'}[id];
    const boost=b.lumes&&b.who!=='pet'?'<span><kbd>'+k('rb')+'</kbd> Reforçar</span>':'';
    return '<span><kbd>'+k('a')+'</kbd> Escolher</span>'+(b.menu.level!=='root'?'<span><kbd>'+k('b')+'</kbd> Voltar</span>':'')+boost;
  }
  function renderList(view){
    const html=view.list.map((it,i)=>'<li><button type="button" data-i="'+i+'" class="'+(it.ok?'':'off')+(view.level==='target'&&it.id!=='target'?' elo':'')+'">'+icon(it.id)+
      '<span>'+it.label+'</span>'+(it.extra?'<small>'+it.extra+'</small>':'')+'</button></li>').join('');
    if(html!==lastList||view.level!==lastLevel){menu.list.innerHTML=html;menu.root.classList.toggle('aim',view.level==='target');lastList=html;lastLevel=view.level;lastIndex=-1;}
    if(view.index!==lastIndex){
      menu.list.querySelectorAll('button').forEach((bt,i)=>bt.classList.toggle('on',i===view.index));
      lastIndex=view.index;
    }
    set(menu.title,'textContent',view.title);
    set(menu.info,'textContent',view.list[view.index]?.info||'');
  }
  menu.list.addEventListener('pointerdown',e=>{
    const bt=e.target.closest('button[data-i]');if(!bt||!world?.battle)return;
    e.preventDefault();TB.choose(world,lastLevel,+bt.dataset.i);
  });
  // Só o mouse em movimento escolhe: parado sob a página que abre, ele não muda a opção.
  menu.list.addEventListener('pointermove',e=>{if(!e.movementX&&!e.movementY)return;
    const bt=e.target.closest('button[data-i]');if(!bt||!world?.battle)return;
    TB.hover(world,lastLevel,+bt.dataset.i);
  });

  function update(w,ctx){
    world=w;
    if(!warmed)warm(w,ctx.view);
    const b=w?.battle;
    document.body.classList.toggle('in-battle',!!b||w?.room?.velaAt!==undefined);
    if(!b){root.AuroraJointFilm?.update(w,false);if(!el.classList.contains('warming'))set(el,'hidden',true);lastOrder='';return;}
    set(el,'hidden',false);
    const shown=b.zoom>.5&&!['outro'].includes(b.phase);
    el.classList.toggle('shown',shown);
    root.AuroraJointFilm?.update(w,!!root.auroraDungeon?.paused);
    el.classList.toggle('filme',!!b.act?.film&&!b.act.film.done);
    el.classList.toggle('cine',shown&&!!b.act?.cine?.(b.act.t)); // golpe conjunto: tarjas fechadas e folhas recolhidas
    // Mini-chefe no alto.
    const be=b.boss.e;
    set(boss.name,'textContent',b.orven?['Orven, o Regente Vazio','O Vazio','Orven'][b.orven.parte-1]:b.boss.def.name+(b.boss.fury?(b.boss.def.fem?' · Enfurecida':' · Enfurecido'):''));
    style(boss.fill,'width',pct(Math.max(0,be.hp)/be.maxHp));
    style(boss.chip,'width',pct(Math.max(0,be.chip??be.hp)/be.maxHp));
    boss.root.classList.toggle('fury',!!b.boss.fury);style(boss.fill.parentElement,'visibility',b.orven?.parte===3?'hidden':'visible'); // de joelhos, já não há o que derrubar
    // Fila de turnos.
    const fight=['command','act','enemy'].includes(b.phase);
    order.root.classList.toggle('open',shown&&fight);if(fight)renderOrder(b);
    // Faixa do golpe (some sozinha).
    const bn=b.banner,on=!!bn&&bn.t<(b.phase==='victory'?3:1.7);
    set(banner.root,'hidden',!on);
    if(on){set(banner.kicker,'textContent',bn.kicker||'');set(banner.text,'textContent',bn.text);banner.root.classList.toggle('win',b.phase==='victory');}
    // Comandos: só na vez da Aurora, ao lado dela.
    const command=b.phase==='command'&&shown;
    menu.root.classList.toggle('open',command);menu.root.classList.toggle('pet',!!b.ally);
    if(command){
      const view=items(w,b);renderList(view);
      const keys=keyHints(w,b,ctx.pad);if(keys!==lastKeys){menu.keys.innerHTML=keys;lastKeys=keys;}
      const cam=ctx.camera,h=w.hero,p=root.AuroraIso.screenPoint(h.x,h.y,22);
      const x=cam?cam.x+(p.x-cam.x)*cam.zoom:p.x,y=cam?cam.y+(p.y-cam.y)*cam.zoom:p.y;
      style(menu.root,'left',pct(Math.max((menu.root.offsetWidth+8)/(stage.clientWidth||1),x/ctx.view.w-.035)));
      const half=menu.root.offsetHeight/2/(stage.clientHeight||1); // a página inteira cabe na tela, mesmo no celular
      style(menu.root,'top',pct(Math.max(half+.03,Math.min(.98-half,y/ctx.view.h))));
    }
    // Ficha da Aurora.
    const H=w.hero;
    style(life.fill,'width',pct(Math.max(0,H.hp)/H.maxHp));style(life.chip,'width',pct(Math.max(0,H.chipHp??H.hp)/H.maxHp));
    set(life.num,'textContent',Math.max(0,Math.ceil(H.hp))+'/'+H.maxHp);
    party.classList.toggle('low',H.hp<=H.maxHp*.3);
    style(energy.fill,'width',pct(Math.min(1,H.energy/T.special.max)));
    set(energy.num,'textContent',String(Math.floor(H.energy)));
    party.classList.toggle('dawn',H.energy>=T.special.max);
    const p=Array.from({length:TB.LUMES.max},(_,i)=>'<i class="'+(i<b.boost?'boost':i<b.lumes?'on':'')+'"></i>').join('');
    if(pips.innerHTML!==p)pips.innerHTML=p;
    set(boostLabel,'textContent',b.boost?'Reforço '+b.boost:'');
    // O companheiro e o que o apoio dele está fazendo.
    const a=b.ally;set(allyLine,'hidden',!a);set(bondRow.root,'hidden',!a);
    if(a){style(bondRow.fill,'width',pct(b.bond/TB.BOND.max));set(bondRow.num,'textContent',b.bond>=TB.BOND.max?'Pronto':Math.floor(b.bond)+'%');party.classList.toggle('bonded',b.bond>=TB.BOND.max);}
    if(a)set(allyLine,'textContent',b.shield?'Escudo de Geada: segura '+b.shield:b.guard?PET[b.guard.kind]+': '+b.guard.uses+(b.guard.uses===1?' ataque':' ataques'):b.tide?'Maré Mansa: '+b.tide+(b.tide===1?' turno':' turnos'):
      a.def.pet+': '+(a.rest&&!(a.rest===1&&b.who==='hero')?'apoio em descanso':'apoio pronto'));
    // Só o motivo de um comando recusado: o tempo dos golpes, quem joga descobre.
    const text=b.denied?b.denied.text:'';
    set(tip,'hidden',!text||!shown);
    if(text)set(tip,'textContent',text);
    tip.classList.toggle('deny',!!b.denied);
  }
  // Aquecimento: na primeira luta, a moldura, a fonte nos tamanhos do painel e os ícones já estão prontos
  // (mostrar tudo pela primeira vez no meio da cena travava a tela por alguns quadros).
  let warmed=false;
  function warm(w,view){
    if(warmed||!w?.room?.miniboss||w.room.minibossDone)return;
    warmed=true;
    el.hidden=false;el.classList.add('warming');
    menu.list.innerHTML=Object.keys(ICONS).map(id=>'<li><button type="button">'+icon(id)+'<span>Aurora 0123456789</span><small>×3</small></button></li>').join('');
    set(menu.title,'textContent','Vez da Aurora');set(menu.info,'textContent','Dois golpes de corte');
    menu.keys.innerHTML='<span><kbd>Enter</kbd> Escolher</span>';set(banner.root,'hidden',false);set(banner.text,'textContent','Ermitão do Arquivo');
    set(tip,'hidden',false);set(tip,'textContent','Energia incompleta');
    void el.offsetWidth;
    root.AuroraCompanionArt?.load();const mate=w.campaignRun?.companion||w.pet?.id;if(mate)root.AuroraStrikeFx?.load(root.AuroraPets.PETS[mate]?.element);root.AuroraTurnBattleArt?.warm(view,w.enemies.find(e=>root.AuroraTurnBattle.isBoss(e.type))?.type);
    let frames=4;const done=()=>{if(--frames>0)return requestAnimationFrame(done);
      el.classList.remove('warming');lastList='';lastLevel='';lastKeys='';menu.list.innerHTML='';
      set(banner.root,'hidden',true);set(tip,'hidden',true);if(!world?.battle)el.hidden=true;
    };requestAnimationFrame(done);
  }
  root.AuroraTurnBattleUI={update,el,warm};
})(window);
