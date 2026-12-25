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
    {id:'guard',title:'A lâmina também protege',text:'Segure para reduzir o dano; golpes demais seguidos quebram a guarda. Erga-a no impacto para aparar e devolver projéteis.',keyboard:['L'],pad:['lb'],touch:['Escudo'],tip:'Segurar para defender'},
    {id:'run',title:'Ganhe impulso',text:'Continue segurando depois de rolar para correr. Ataque durante a corrida para desferir a investida.',keyboard:['Espaço','J'],pad:['a','x'],touch:['Rolar','Espada'],tip:'Segurar após rolar → atacar'},
    {id:'interact',title:'O cenário guarda respostas',text:'Livros, braseiros e fontes podem ser usados de perto. Observe o aviso que aparece ao se aproximar.',keyboard:['F'],pad:['a'],touch:['Interagir'],tip:'Usar / ler'},
    {id:'journal',title:'Tudo fica no diário',text:'Consulte a mochila, equipe seus achados e veja mapa, registros e bestiário. Procure um lugar seguro.',keyboard:['I'],pad:['view'],touch:['Diário'],tip:'Abrir o diário'},
    {id:'pause',title:'Um momento para respirar',text:'A pausa permite ajustar o som, consultar os controles e rever estas dicas.',keyboard:['Esc'],pad:['menu'],touch:['Pausa'],tip:'Pausar'},
    {id:'potion',title:'Recupere o fôlego',text:'Sua vida está baixa. Um tônico recupera 45 de vida; use quando houver espaço entre os ataques.',keyboard:['E'],pad:['lt'],touch:['Frasco'],tip:'Usar tônico'},
    {id:'special',title:'A Alvorada despertou',text:'A energia está cheia. Libere a Alvorada para atingir os inimigos ao seu redor.',keyboard:['K'],pad:['rb'],touch:['Estrela'],tip:'Liberar Alvorada'},
    {id:'tree',title:'Seu primeiro caminho elemental',text:'Você tem um ponto. Abra o diário e escolha Habilidades para estudar um ramo de Fogo ou Água.',keyboard:['I'],pad:['view'],touch:['Diário'],tip:'Diário → Habilidades'},
    {id:'technique',title:'Técnicas elementais',text:'Lance a técnica escolhida. Cada uso gasta cartas de energia, que voltam a encher quando seus golpes acertam.',keyboard:['Q'],pad:['rt'],touch:['Técnica'],tip:'Lançar técnica'},
    {id:'swap',title:'Duas técnicas, uma escolha',text:'Troque a técnica ativa conforme o confronto: a Brasa gira entre vários inimigos, o Sopro congela quem está à frente.',keyboard:['R'],pad:['y'],touch:['Trocar'],tip:'Trocar técnica'},
    {id:'jump',title:'Um novo jeito de atravessar',text:'Pule sobre os perigos baixos dos Jardins. Use a direção no salto para alcançar plataformas e caminhos elevados.',keyboard:['V'],pad:['b'],touch:['Pular'],tip:'Direção + pulo'},
  ];
  const ids=new Set(LESSONS.map(l=>l.id));
  function create(storage,{veteran=false}={}){
    let data={version:1,enabled:true,done:[],explained:[]},raw=null;
    try{raw=storage?.getItem(KEY);const saved=JSON.parse(raw);if(saved?.version===1)data={version:1,enabled:saved.enabled!==false,done:[...new Set((Array.isArray(saved.done)?saved.done:[]).filter(id=>ids.has(id)))],explained:[...new Set((Array.isArray(saved.explained)?saved.explained:[]).filter(id=>ids.has(id)))]};}catch{}
    if(!raw&&veteran)data.done=LESSONS.filter(l=>!['technique','swap','jump'].includes(l.id)).map(l=>l.id);
    const persist=()=>{try{storage?.setItem(KEY,JSON.stringify(data));}catch{}};
    if(!raw&&veteran)persist();
    let active=null,feedback=null,age=0,gap=0,place=null,settle=0,previous=null,distance=0,quiet=0;
    // Uma conversa nunca interrompe o perigo: só em momentos calmos e com intervalo entre uma e outra.
    const QUIET=14,URGENT_QUIET=5;
    const COMBAT=new Set(['roll','combo','guard','special','technique','swap']);
    const SAFE=new Set(['run','interact','journal','pause','tree']);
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
      if(dungeon&&c.calm===false)return false;
      if(dungeon&&COMBAT.has(id)&&!(c.enemies>0))return false;
      if(dungeon&&SAFE.has(id)&&c.enemies>0)return false;
      const cost=c.techniqueCost??25;
      switch(id){
        case 'move':return hub||dungeon;
        case 'mentor':return hub&&done('move')&&!c.mantle;
        case 'attack':return dungeon;
        case 'combo':return dungeon&&done('attack');
        case 'roll':return dungeon&&done('combo');
        case 'guard':return dungeon&&done('roll')&&advanced;
        case 'run':return dungeon&&done('roll')&&advanced;
        case 'interact':return dungeon&&c.canInteract;
        case 'journal':return dungeon&&done('attack')&&seen.size>=2;
        case 'pause':return dungeon&&seen.size>=3;
        case 'potion':return dungeon&&h.hp>0&&h.hp<=h.maxHp*.65&&c.tonics>0;
        case 'special':return dungeon&&h.energy>=100;
        case 'tree':return dungeon&&c.points>0;
        case 'technique':return dungeon&&c.learned?.length>0&&h.energy>=cost;
        case 'swap':return dungeon&&c.learned?.length>1&&done('technique');
        case 'jump':return dungeon&&c.chapter==='glasshouse';
        default:return false;
      }
    }
    function update(c,dt){
      if(c.blocked||!data.enabled)return null;
      dt=Math.max(0,Math.min(.1,dt||0));
      const next=c.scene+':'+(c.roomId||'patio');
      if(next!==place){place=next;settle=0;snoozed.clear();previous=null;if(c.scene==='dungeon')seen.add(next);}
      settle+=dt;gap=Math.max(0,gap-dt);quiet=Math.max(0,quiet-dt);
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
      if(h.state==='skill'&&h.skillReleased)complete('technique');
      if(events.some(e=>e.type==='skillSwap'))complete('swap');
      if(active&&!eligible(active.id,c)){active=null;age=0;}
      const urgent=quiet<=URGENT_QUIET&&['potion','special'].find(id=>!data.done.includes(id)&&!snoozed.has(id)&&eligible(id,c));
      if(urgent&&active&&active.id!==urgent&&age>=2){
        snoozed.add(active.id);active=LESSONS.find(l=>l.id===urgent);age=0;
      }
      if(active){age+=dt;if(age>=10){snoozed.add(active.id);active=null;age=0;gap=2;}}
      if(!active&&!gap&&settle>=(c.scene==='dungeon'?.8:2)){
        // Contextual help outranks safe-room practice, without interrupting an active card.
        const order=['potion','special','jump','tree','technique','swap',...LESSONS.map(l=>l.id)];
        const ready=id=>quiet<=(['potion','special'].includes(id)?URGENT_QUIET:0)||data.explained.includes(id);
        const id=order.find(id=>!data.done.includes(id)&&!snoozed.has(id)&&ready(id)&&eligible(id,c));
        active=LESSONS.find(l=>l.id===id)||null;
      }
      return feedback||active;
    }
    function reset(){data={version:1,enabled:true,done:[],explained:[]};active=feedback=null;age=gap=settle=distance=quiet=0;previous=null;snoozed.clear();seen.clear();persist();}
    function explain(id){if(!ids.has(id)||data.explained.includes(id))return false;data.explained.push(id);persist();age=0;quiet=QUIET;return true;}
    function disable(){data.enabled=false;active=feedback=null;persist();}
    return {update,complete,explain,reset,disable,read:()=>({...data,done:[...data.done],explained:[...data.explained]})};
  }
  const api={KEY,LESSONS,create};
  if(root.document){
    let storage;try{storage=root.localStorage;}catch{}
    const session=api.session=create(storage,{veteran:!!root.AuroraCampaign?.read().completed.length});
    api.mount=function(parent,{onBlock}={}){
      const layer=document.createElement('div');layer.className='tutorial-layer';layer.hidden=true;
      layer.innerHTML=`<section class="mentor-dialog tutorial-dialog" role="dialog" aria-modal="true" aria-labelledby="tutorial-speaker" aria-describedby="tutorial-line">
        <div class="mentor-portrait" aria-hidden="true"><canvas width="68" height="70"></canvas></div>
        <div class="mentor-copy"><header class="mentor-label"><h2 id="tutorial-speaker">Iara</h2><p>Tecelã do Limiar</p></header>
          <h3 class="tutorial-lesson"></h3><p id="tutorial-line" class="mentor-line"></p>
          <div class="tutorial-keys" aria-label="Comandos"></div>
          <div class="mentor-actions"><button type="button" class="mentor-next" data-coach="done"><span>Continuar</span><kbd>Enter</kbd><i class="mentor-next-arrow" aria-hidden="true"></i></button>
          <button type="button" class="tutorial-off" data-coach="off">Ocultar dicas</button></div>
        </div></section>`;
      parent.append(layer);
      const dialog=layer.querySelector('section'),confirm=layer.querySelector('[data-coach=done]');
      const heldKeys=new Set(),blockedKeys=new Set();
      let lesson=null,blocking=false,release=false,previousFocus=null,lastKeys='',portraitTime=0,talkFor=3;
      const reduced=matchMedia('(prefers-reduced-motion:reduce)');
      function close(acknowledge=false){
        if(!blocking)return;
        if(acknowledge)session.explain(lesson.id);
        blocking=false;layer.hidden=true;release=true;lesson=null;
        document.body.classList.remove('tutorial-open');onBlock?.(false);
        if(previousFocus?.isConnected)previousFocus.focus?.({preventScroll:true});
      }
      confirm.onclick=()=>close(true);
      layer.querySelector('[data-coach=off]').onclick=()=>{session.disable();close(false);};
      layer.addEventListener('pointerdown',e=>e.stopPropagation());
      function keys(context){
        if(!lesson)return;
        const pad=root.AuroraGamepad?.active,touch=!pad&&(matchMedia('(pointer:coarse)').matches||'ontouchstart'in root);
        const labels=pad?lesson.pad.map(k=>k==='stick'?'Analógico':root.AuroraGamepad.label(k)):
          touch?(context.scene==='hub'&&lesson.id==='move'?['Toque no chão']:lesson.touch):lesson.keyboard;
        const marker=labels.join(',')+':'+(pad?'pad':touch?'touch':'keyboard');
        layer.dataset.input=pad?'pad':touch?'touch':'keyboard';
        if(marker===lastKeys)return;lastKeys=marker;
        const list=layer.querySelector('.tutorial-keys');list.replaceChildren();
        const caption=document.createElement('span');caption.textContent=lesson.tip;list.append(caption);
        labels.forEach(text=>{const key=document.createElement('kbd');key.textContent=text;list.append(key);});
        confirm.querySelector('kbd').textContent=pad?root.AuroraGamepad.label('a'):'Enter';
      }
      const lines={
        move:'Respire, Aurora. Dê alguns passos e se acostume com este lugar. Você pode explorar os caminhos com a direção.',
        mentor:'Venha até mim, Aurora. Tenho algo que vai ajudar você a resistir aos efeitos da travessia.',
        attack:'Comece com um golpe de lâmina, Aurora. Potes e caixas também podem guardar recursos para a sua jornada.',
        roll:'Escolha uma direção e role para sair do perigo. Você também pode atravessar as ondas do Vigia durante o rolamento.',
        combo:'Não pare no primeiro golpe. Aperte de novo durante o ataque: corte, estocada e golpe pesado. Três toques, um combo.',
        guard:'A lâmina também protege. Segure a guarda para reduzir o dano, mas não confie só nela: golpes demais seguidos quebram a sua defesa. Se a erguer no instante do impacto, poderá aparar e devolver projéteis.',
        run:'Continue segurando depois de rolar para ganhar velocidade. Quando estiver correndo, ataque: o impulso fortalece seu dash.',
        interact:'Observe o que há ao seu redor. Livros, fontes e braseiros podem ajudar. Aproxime-se e use o comando indicado.',
        journal:'Guarde suas descobertas no diário. Ali você pode equipar seus achados e consultar mapa, registros e bestiário.',
        pause:'Você pode fazer uma pausa, Aurora. Nesse menu estão os controles, os ajustes de som e estas explicações.',
        potion:'Você está ferida. Espere uma brecha e beba um tônico: ele recupera 45 de vida.',
        special:'Sente essa energia? A Alvorada está pronta. Libere-a para atingir os inimigos ao seu redor.',
        tree:'Este ponto abre um caminho para você. Vá até Habilidades no diário e escolha um ramo de Fogo ou Água.',
        technique:'Sua técnica está pronta. Cada uso consome cartas de energia, as mesmas da Alvorada, e elas voltam quando seus golpes acertam. Escolha bem o momento.',
        swap:'Agora você conhece duas técnicas. Troque a ativa conforme o confronto: a Brasa gira entre muitos inimigos e você pode guiá-la; o Sopro congela e retarda quem estiver à frente.',
        jump:'Os Jardins pedem outro tipo de passo. Pule os perigos baixos e use a direção no salto para alcançar plataformas e caminhos elevados.',
      };
      function update(context,dt){
        if(blocking){
          keys(context);portraitTime+=Math.min(.05,dt||0);
          root.KalandraArrivalArt?.portrait(layer.querySelector('canvas'),portraitTime,'talk',reduced.matches,{talk:talkFor});
          return;
        }
        const next=session.update(context,dt);
        if(!next||next.success||session.read().explained.includes(next.id))return;
        if(context.hero?.state&&context.hero.state!=='move')return;
        if(context.calm===false)return;
        lesson=next;portraitTime=0;lastKeys='';previousFocus=document.activeElement;
        layer.querySelector('.tutorial-lesson').textContent=lesson.title;
        layer.querySelector('.mentor-line').textContent=lines[lesson.id]||lesson.text;
        // fala o tempo de uma leitura em voz alta da linha (e depois só escuta, piscando)
        talkFor=Math.max(1.6,Math.min(6.5,(lines[lesson.id]||lesson.text||'').length*.045));
        root.KalandraArrivalArt?.portrait(layer.querySelector('canvas'),0,'talk',reduced.matches,{talk:talkFor});
        for(const code of heldKeys)blockedKeys.add(code);
        blocking=true;layer.hidden=false;document.body.classList.add('tutorial-open');
        keys(context);onBlock?.(true);confirm.focus({preventScroll:true});
      }
      function pad(frame){
        if(blocking){
          if(frame.tap?.b||frame.tap?.menu)close(true);
          else root.AuroraGamepad?.navigate(dialog,frame);
          return true;
        }
        if(release){
          if(!Object.values(frame.held||{}).some(Boolean)&&Math.hypot(frame.stick?.x||0,frame.stick?.y||0)<.01)release=false;
          return true;
        }
        return false;
      }
      root.addEventListener('keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;heldKeys.add(e.code);
        if(!blocking&&!blockedKeys.has(e.code))return;
        if(blocking)blockedKeys.add(e.code);
        e.preventDefault();e.stopImmediatePropagation();if(!blocking||e.repeat)return;
        if(e.code==='Tab'){
          const buttons=[...dialog.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);
          buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
        }else if(['Enter','NumpadEnter','Space'].includes(e.code)){
          if(dialog.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON')document.activeElement.click();else close(true);
        }else if(e.code==='Escape')close(true);
      },true);
      root.addEventListener('keyup',e=>{heldKeys.delete(e.code);blockedKeys.delete(e.code);},true);
      root.addEventListener('blur',()=>{heldKeys.clear();blockedKeys.clear();});
      return {update,hide:()=>close(false),pad,get blocking(){return blocking;},get capturing(){return blocking||release;}};
    };
  }

  root.AuroraTutorial=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
