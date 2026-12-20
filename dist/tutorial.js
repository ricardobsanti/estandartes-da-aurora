/* Progressive onboarding, saved separately from campaign/equipment progress. */
(function(root){
  'use strict';
  const KEY='estandartes-tutorial:v1';
  const LESSONS=[
    {id:'move',title:'Seus primeiros passos',text:'Use a direção para mover Aurora e explorar os caminhos.',keyboard:['W','A','S','D'],pad:['stick'],touch:['Joystick'],tip:'Mover'},
    {id:'mentor',title:'Uma voz amiga',text:'Aproxime-se de Iara e converse. Ela tem algo para proteger você na travessia.',keyboard:['F'],pad:['a'],touch:['Iara'],tip:'Conversar'},
    {id:'attack',title:'Conheça sua lâmina',text:'Dê um golpe. Potes e caixas também podem guardar recursos.',keyboard:['J'],pad:['x'],touch:['Espada'],tip:'Atacar'},
    {id:'roll',title:'Saia da linha de ataque',text:'Escolha uma direção e role para atravessar o perigo. As ondas do Vigia também podem ser atravessadas assim.',keyboard:['Espaço'],pad:['a'],touch:['Rolar'],tip:'Rolar'},
    {id:'combo',title:'Um golpe puxa o outro',text:'Aperte de novo durante o golpe: corte, estocada e finalização pesada. Três toques em sequência.',keyboard:['J','J','J'],pad:['x','x','x'],touch:['Espada','Espada','Espada'],tip:'Encadear 3 golpes'},
    {id:'guard',title:'A lâmina também protege',text:'Segure para defender. Erga a guarda no instante do impacto para aparar e devolver projéteis.',keyboard:['L'],pad:['lb'],touch:['Escudo'],tip:'Segurar para defender'},
    {id:'run',title:'Ganhe impulso',text:'Continue segurando depois de rolar para correr. Ataque durante a corrida para desferir o dash.',keyboard:['Espaço','J'],pad:['a','x'],touch:['Rolar','Espada'],tip:'Segurar após rolar → atacar'},
    {id:'interact',title:'O cenário guarda respostas',text:'Livros, braseiros e fontes podem ser usados de perto. Observe o aviso que aparece ao se aproximar.',keyboard:['F'],pad:['a'],touch:['Interagir'],tip:'Usar / ler'},
    {id:'journal',title:'Tudo fica no diário',text:'Consulte a mochila, equipe seus achados e veja mapa, registros e bestiário. Procure um lugar seguro.',keyboard:['I'],pad:['y'],touch:['Diário'],tip:'Abrir o diário'},
    {id:'pause',title:'Um momento para respirar',text:'A pausa permite ajustar o som, consultar os controles e rever estas dicas.',keyboard:['Esc'],pad:['menu'],touch:['Pausa'],tip:'Pausar'},
    {id:'potion',title:'Recupere o fôlego',text:'Sua vida está baixa. Um tônico recupera 45 de vida; use quando houver espaço entre os ataques.',keyboard:['E'],pad:['lt'],touch:['Frasco'],tip:'Usar tônico'},
    {id:'special',title:'A Alvorada despertou',text:'A energia está cheia. Libere a Alvorada para atingir os inimigos ao seu redor.',keyboard:['K'],pad:['rb'],touch:['Estrela'],tip:'Liberar Alvorada'},
    {id:'tree',title:'Seu primeiro caminho elemental',text:'Você tem um ponto. Abra o diário e escolha Habilidades para estudar um ramo de Fogo ou Água.',keyboard:['I'],pad:['y'],touch:['Diário'],tip:'Diário → Habilidades'},
    {id:'fire',title:'Dance com a Brasa',text:'Ative o giro e use a direção para avançar entre os inimigos. As chamas acompanham você.',keyboard:['Q','WASD'],pad:['rt','stick'],touch:['Giro','Joystick'],tip:'Girar e mover'},
    {id:'ice',title:'O frio abre uma brecha',text:'Olhe na direção dos inimigos e lance o Sopro Boreal. O cone de gelo retarda quem for atingido.',keyboard:['R'],pad:['rs'],touch:['Sopro'],tip:'Lançar gelo'},
    {id:'jump',title:'Um novo jeito de atravessar',text:'Pule sobre os perigos baixos dos Jardins. Use a direção no salto para alcançar plataformas e caminhos elevados.',keyboard:['V'],pad:['b'],touch:['Pular'],tip:'Direção + pulo'},
  ];
  const COMPACT={
    move:'Mova Aurora e explore os caminhos.',mentor:'Aproxime-se de Iara e converse com ela.',
    attack:'Golpeie inimigos, potes e caixas com sua lâmina.',
    roll:'Escolha uma direção e role para atravessar o perigo.',
    combo:'Três toques seguidos: corte, estocada e golpe pesado.',
    guard:'Segure para defender. Na hora do impacto, a guarda apara.',
    run:'Segure após rolar para correr. Ataque correndo para o dash.',
    interact:'Use livros, fontes e braseiros quando o aviso aparecer.',
    journal:'Equipe seus itens e consulte mapa, registros e bestiário.',
    pause:'Ajuste som e controles ou reveja as dicas na pausa.',
    potion:'Sua vida está baixa. Um tônico recupera 45 de vida.',
    special:'Energia cheia! Libere a Alvorada nos inimigos ao redor.',
    tree:'Abra Habilidades no diário para gastar seu ponto.',
    fire:'Ative o giro e mova a direção para alcançar outros alvos.',
    ice:'Olhe para os inimigos e lance o cone de gelo.',
    jump:'Pule os perigos baixos e alcance as plataformas.',
  };
  const ids=new Set(LESSONS.map(l=>l.id));
  function create(storage,{veteran=false}={}){
    let data={version:1,enabled:true,done:[]},raw=null;
    try{raw=storage?.getItem(KEY);const saved=JSON.parse(raw);if(saved?.version===1)data={version:1,enabled:saved.enabled!==false,done:[...new Set((Array.isArray(saved.done)?saved.done:[]).filter(id=>ids.has(id)))]};}catch{}
    if(!raw&&veteran)data.done=LESSONS.filter(l=>!['fire','ice','jump'].includes(l.id)).map(l=>l.id);
    const persist=()=>{try{storage?.setItem(KEY,JSON.stringify(data));}catch{}};
    if(!raw&&veteran)persist();
    let active=null,feedback=null,age=0,gap=0,place=null,settle=0,previous=null,distance=0;
    const snoozed=new Set(),seen=new Set();
    function complete(id){
      if(!ids.has(id)||data.done.includes(id))return false;
      data.done.push(id);persist();
      if(active?.id===id){feedback={...active,success:true};active=null;age=0;gap=1.6;}
      return true;
    }
    function eligible(id,c){
      const h=c.hero||{},dungeon=c.scene==='dungeon',hub=c.scene==='hub';
      const done=id=>data.done.includes(id),advanced=c.roomId!=='archive';
      switch(id){
        case 'move':return hub||dungeon;
        case 'mentor':return hub&&done('move')&&!c.mantle;
        case 'attack':return dungeon;
        case 'roll':return dungeon&&done('attack')&&(advanced||c.threat);
        case 'combo':return dungeon&&done('attack')&&(c.enemies>0||advanced)&&(!c.threat||done('roll'));
        case 'guard':return dungeon&&done('roll')&&advanced;
        case 'run':return dungeon&&done('roll')&&!c.enemies&&advanced;
        case 'interact':return dungeon&&c.canInteract;
        case 'journal':return dungeon&&!c.enemies&&done('attack');
        case 'pause':return dungeon&&!c.enemies&&seen.size>=2;
        case 'potion':return dungeon&&h.hp>0&&h.hp<=h.maxHp*.65&&c.tonics>0;
        case 'special':return dungeon&&h.energy>=100;
        case 'tree':return dungeon&&c.points>0;
        case 'fire':return dungeon&&c.learned?.includes('whirlwind');
        case 'ice':return dungeon&&c.learned?.includes('frost');
        case 'jump':return dungeon&&c.chapter==='glasshouse';
        default:return false;
      }
    }
    function update(c,dt){
      if(c.blocked||!data.enabled)return null;
      dt=Math.max(0,Math.min(.1,dt||0));
      const next=c.scene+':'+(c.roomId||'patio');
      if(next!==place){place=next;settle=0;snoozed.clear();previous=null;if(c.scene==='dungeon')seen.add(next);}
      settle+=dt;gap=Math.max(0,gap-dt);
      if(!gap)feedback=null;
      const h=c.hero||{},events=c.events||[],input=c.input||{};
      if(Number.isFinite(h.x)&&Number.isFinite(h.y)){
        if(previous){const moved=Math.hypot(h.x-previous.x,h.y-previous.y);if(moved<32)distance+=moved;}
        previous={x:h.x,y:h.y};if(distance>=24)complete('move');
      }
      if(c.mantle)complete('mentor');
      if(h.state==='attack'){complete('attack');if(h.combo===2)complete('combo');}
      if(h.state==='roll')complete('roll');
      if(h.state==='guard')complete('guard');
      if(h.state==='attack'&&h.attackStep?.dash)complete('run');
      if(c.canInteract&&input.interact)complete('interact');
      if(h.state==='potion'||events.some(e=>e.type==='healed'))complete('potion');
      if(h.state==='special')complete('special');
      if(h.state==='jump')complete('jump');
      if(c.learned?.length)complete('tree');
      if(h.state==='skill'&&h.skillReleased)complete(h.skill==='whirlwind'?'fire':'ice');
      if(active&&!eligible(active.id,c)){active=null;age=0;}
      const urgent=['potion','special'].find(id=>!data.done.includes(id)&&!snoozed.has(id)&&eligible(id,c));
      if(urgent&&active&&active.id!==urgent&&age>=2){
        snoozed.add(active.id);active=LESSONS.find(l=>l.id===urgent);age=0;
      }
      if(active){age+=dt;if(age>=10){snoozed.add(active.id);active=null;age=0;gap=2;}}
      if(!active&&!gap&&settle>=2){
        // Contextual help outranks safe-room practice, without interrupting an active card.
        const order=['potion','special','jump','tree','fire','ice',...LESSONS.map(l=>l.id)];
        const id=order.find(id=>!data.done.includes(id)&&!snoozed.has(id)&&eligible(id,c));
        active=LESSONS.find(l=>l.id===id)||null;
      }
      return feedback||active;
    }
    function reset(){data={version:1,enabled:true,done:[]};active=feedback=null;age=gap=settle=distance=0;previous=null;snoozed.clear();seen.clear();persist();}
    function disable(){data.enabled=false;active=feedback=null;persist();}
    return {update,complete,reset,disable,read:()=>({...data,done:[...data.done]})};
  }
  const api={KEY,LESSONS,create};
  if(root.document){
    let storage;try{storage=root.localStorage;}catch{}
    const session=api.session=create(storage,{veteran:!!root.AuroraCampaign?.read().completed.length});
    api.mount=function(parent){
      const box=document.createElement('aside');box.className='tutorial-card';box.hidden=true;
      box.setAttribute('role','status');box.setAttribute('aria-live','polite');
      parent.append(box);box.addEventListener('pointerdown',e=>e.stopPropagation());let painted='';
      const hide=()=>{box.hidden=true;};
      function update(context,dt){
        const lesson=session.update(context,dt);if(!lesson){hide();return;}
        const pad=root.AuroraGamepad?.active,touch=!pad&&(matchMedia('(pointer:coarse)').matches||'ontouchstart'in root);
        const compact=touch&&matchMedia('(max-height:590px)').matches;
        const keys=pad?lesson.pad.map(k=>k==='stick'?'Analógico':root.AuroraGamepad.label(k)):touch?(context.scene==='hub'&&lesson.id==='move'?['Toque no chão']:lesson.touch):lesson.keyboard;
        const marker=lesson.id+':'+!!lesson.success+':'+keys.join(',')+':'+compact;
        if(marker!==painted){
          painted=marker;box.classList.toggle('is-done',!!lesson.success);
          box.innerHTML='<div class="tutorial-overline">'+(lesson.success?'Praticado':'Iara · Guia da Travessia')+'</div><h3></h3><p></p><div class="tutorial-keys"></div><div class="tutorial-footer"><span></span><button type="button" data-coach="done">Entendi</button><button type="button" data-coach="off" aria-label="Ocultar dicas de comandos">×</button></div>';
          box.querySelector('h3').textContent=lesson.title;
          box.querySelector('p').textContent=compact?COMPACT[lesson.id]:lesson.text;
          for(const key of keys){const el=document.createElement('kbd');el.textContent=key;box.querySelector('.tutorial-keys').append(el);}
          box.querySelector('.tutorial-footer span').textContent=lesson.tip;
          box.querySelector('[data-coach=done]').onclick=()=>{session.complete(lesson.id);hide();};
          box.querySelector('[data-coach=off]').onclick=()=>{session.disable();hide();};
        }
        box.hidden=false;
      }
      return {update,hide};
    };
  }
  root.AuroraTutorial=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
