/* Capítulo III — Floresta dos Ecos. Percurso em três regiões, 23 salas (uma delas grande, com mini-chefe por turnos) e criaturas próprias. */
(function(root){
 'use strict';
 const C=root.AuroraCombat||require('../masmorra/combat.js'),D=root.AuroraDungeon||require('../masmorra/dungeon.js'),T=root.AuroraTuning||require('../masmorra/tuning.js'),Items=root.AuroraItems||require('../masmorra/items.js');
 const records={
  trail:{id:'forest-trail',title:'A floresta que esqueceu a chuva',place:'Limiar dos Ecos',text:'A água ainda corre, mas a mata perdeu a lembrança das estações. Alguém retirou o nome de cada nascente. Os animais guardam caminhos que antes dividiam conosco.',tip:'Siga as lanternas. Árvores e troncos cortam a linha de tiro; as clareiras dão espaço para desviar.'},
  altar:{id:'forest-altar',title:'A canção da nascente',place:'Círculo das Sementes',text:'Primeiro a água acorda. Depois nasce a folha, e a água volta para regá-la. Por último, a raiz se lembra. A mata escuta os quatro sinais, nessa ordem.',tip:'Água → Folha → Água → Raiz. Os totens destravam a comporta da Nascente. Quando a água baixar, uma escada nas raízes da Toca dos Espinheiros ficará acessível.'},
  bridge:{id:'forest-bridge',title:'O velho guardião',place:'Ponte das Raízes',text:'A ponte não cai pelo peso. Cai quando a corrente perde o compasso. Adiante, o velho guardião ainda cobra a travessia.',tip:'Use as pontes. A corrente fora delas reduz seus passos. O Guardião se expõe após a pancada do tronco.'},
  shrine:{id:'forest-shrine',title:'A ordem do ano',place:'Santuário das Estações',text:'Da raiz à água, da água à folha, e da folha de volta à água. O caminho inverso devolve à floresta uma estação que lhe foi roubada.',tip:'Raiz → Água → Folha → Água. A comporta das Estações baixa o lago e o Véu das Cachoeiras, revelando a gruta e o Poço do Luar.'},
  elder:{id:'forest-elder',title:'A memória das quedas',place:'Coroa das Cachoeiras',text:'O Cerval não protege um tesouro: protege a última lembrança da chuva. Orven chamou isso de descanso. Iara chamaria de esquecimento.',tip:'Observe a preparação dos chifres. Saia das áreas marcadas e ataque durante a recuperação. Reserve espaço para os reforços.'}
 };
 const Layout=root.AuroraForestLayout||require('./forest-layout.js'),Grove=root.AuroraGroveRoom||require('./grove-room.js');records.grove=Grove.record;
 const rooms={};
 const defs=[
  ['forestEntry',0,0,'Limiar dos Ecos','moss',[],{calm:true,record:'trail'}],
  ['fernTrail',1,0,'Trilha das Samambaias','moss',['loboMusgo','loboMusgo','tocoVivo']],
  ['spring',1,-1,'Nascente Serena','spring',[],{calm:true,heal:true,chest:true}],
  ['seedCircle',2,-1,'Círculo das Sementes','ruins',[],{puzzle:[1,2,1,0],record:'altar'}],
  ['oldRuins',3,-1,'Ruínas da Primeira Chuva','ruins',['louvaOrquidea','tocoVivo','sapoRibeiro','loboMusgo']],
  ['riverBend',3,0,'Curva do Rio Cantante','river',['sapoRibeiro','sapoRibeiro','vespaAmbar']],
  ['rootBridge',4,0,'Ponte das Raízes','bridge',['javaliCasca','vespaAmbar','sapoRibeiro'],{record:'bridge'}],
  ['ferry',4,-1,'Travessia do Salgueiro','river',['vespaAmbar','vespaAmbar','tocoVivo']],
  ['lanternCamp',5,0,'Acampamento das Lanternas','camp',[],{calm:true,heal:true,chest:true}],
  ['warden',5,-1,'Terreiro do Velho Guardião','ruins',['guardiaoPonte'],{miniboss:true}],
  ['highCanopy',6,-1,'Mirante das Copas','canopy',['louvaOrquidea','louvaOrquidea','vespaAmbar','tocoVivo']],
  ['falls',6,0,'Véu das Cachoeiras','falls',['sapoRibeiro','sapoRibeiro','javaliCasca','vespaAmbar']],
  ['hollow',2,1,'Bosque dos Troncos Ocos','autumn',['tocoVivo','tocoVivo','loboMusgo','loboMusgo']],
  ['den',3,1,'Toca dos Espinheiros','autumn',['javaliCasca','javaliCasca','loboMusgo','louvaOrquidea'],{chest:true}],
  ['cistern',6,1,'Lago das Pedras Antigas','river',['sapoRibeiro','vespaAmbar','tocoVivo','louvaOrquidea','loboMusgo']],
  ['seasons',5,1,'Santuário das Estações','ruins',[],{puzzle:[0,1,2,1],record:'shrine'}],
  ['maze',4,1,'Labirinto das Raízes','canopy',['louvaOrquidea','tocoVivo','javaliCasca','vespaAmbar','loboMusgo']],
  ['lastGate',4,2,'Portão da Chuva Perdida','ruins',['loboMusgo','sapoRibeiro','louvaOrquidea','vespaAmbar','tocoVivo','javaliCasca']],
  ['elder',5,2,'Coroa das Cachoeiras','falls',['cervalAntigo'],{boss:true,record:'elder'}],
  ['behindFalls',7,0,'Gruta Atrás do Véu','cave',[],{calm:true,secret:true,chest:true}],
  ['moonPool',7,1,'Poço do Luar','spring',['vespaAmbar','louvaOrquidea'],{secret:true,chest:true}],
  ['rootVault',3,2,'Relicário das Raízes','autumn',[],{calm:true,secret:true,chest:true}]
 ];
 const circuitFor=id=>['seedCircle','oldRuins','riverBend','rootBridge','ferry','den','rootVault','lastGate'].includes(id)?'nascente':['seasons','cistern','falls','behindFalls','moonPool','elder'].includes(id)?'cascata':null;
 const spots=[[206,133],[353,246],[369,145],[184,250],[286,178],[150,190]];
 for(let i=0;i<defs.length;i++){
  const [key,gx,gy,title,biome,types,extra={}]=defs[i];
  const props=[['forestTree',90,123,{variant:i%4,height:80,r:13}],['forestTree',421,135,{variant:(i+1)%4,height:80,r:13}],['forestFern',110,274,{blockers:[],variant:4}],['forestFern',405,276,{blockers:[],variant:5}],['forestLog',99,158,{variant:i%2?7:8,height:18}],['forestLantern',444,251,{variant:14,height:34}]];
  props.push(['forestTree',73,268,{variant:(i+2)%3,height:75,r:11}],['forestFern',169,91,{variant:4,blockers:[]}],['forestFern',361,299,{variant:6,blockers:[]}]);
  if(biome==='ruins')props.push(['forestRuin',134,110,{variant:10,height:45}]);
  if(biome==='falls')props.push(['forestWaterfall',(gx+gy)%2?256:77,(gx+gy)%2?89:192,{variant:13,blockers:[],height:64}]);
  if(extra.record)props.push(['pedestal',124,234,{record:records[extra.record]}]);
  if(extra.heal)props.push(['forestSpring',309,110,{variant:13,healing:true,height:26}]);
  if(extra.chest)props.push(['chest',369,227,{lootTable:extra.secret?'forestSecret':'forestChest'}]);
  if(extra.puzzle)props.push(['forestSluice',363,113,{height:48,r:15,circuit:circuitFor(key)}]);
  if(extra.puzzle)for(const [n,[x,y]]of [[151,150],[258,190],[359,244]].entries())props.push(['forestTotem',x,y,{variant:11,symbol:n,height:36}]);
  rooms[key]={gx,gy,title,subtitle:extra.puzzle?'Escute o registro e faça os totens ressoarem':extra.miniboss?'Minichefe · o Velho Guardião protege a travessia':extra.secret?'Um caminho escondido entre as raízes':'Siga as lanternas entre a mata e o rio',doors:[],theme:'forest-'+biome,ambient:'#b7cc9b',calm:!!extra.calm,sealed:!!extra.puzzle,boss:!!extra.boss,secret:!!extra.secret,props,lights:[{x:444,y:251,z:26,radius:100,color:[240,191,111]}],spawns:types.map((type,n)=>[type,...(extra.boss?[282,176]:extra.miniboss?[285,178]:spots[n]),...(extra.boss?[{boss:true}]:[])]),forest:{circuit:circuitFor(key),water:!!extra.puzzle||['den','lastGate'].includes(key)||['river','bridge','falls'].includes(biome),biome,riverAxis:(gx+gy)%2?'x':'y',puzzle:extra.puzzle||null,miniboss:!!extra.miniboss}};
 }
 // Sala grande (grove-room.js): traz os próprios limites, objetos e a Mãe-da-Lua, que guarda a saída leste.
 rooms.grove={...Grove.GROVE,doors:[],props:Grove.GROVE.props.map(([k,x,y,e])=>e?.record?[k,x,y,{...e,record:records.grove}]:[k,x,y,e])};
 const links=[['forestEntry','fernTrail'],['fernTrail','spring'],['fernTrail','grove'],['seedCircle','oldRuins'],['grove','riverBend'],['grove','hollow'],['hollow','den'],['riverBend','rootBridge'],['riverBend','oldRuins'],['oldRuins','ferry'],['rootBridge','ferry'],['rootBridge','lanternCamp'],['ferry','warden'],['lanternCamp','warden'],['warden','highCanopy'],['highCanopy','falls'],['falls','behindFalls'],['falls','cistern'],['behindFalls','moonPool'],['moonPool','cistern'],['cistern','seasons'],['seasons','maze'],['maze','lastGate'],['lastGate','elder'],['lastGate','rootVault'],['den','rootVault']];
 for(const [a,b]of links){const p=rooms[a],q=rooms[b],dx=q.gx-p.gx,dy=q.gy-p.gy;if(Math.abs(dx)+Math.abs(dy)!==1)throw Error('Passagem florestal inválida: '+a);const d=dx===1?'e':dx===-1?'w':dy===1?'s':'n';p.doors.push(d);q.doors.push({e:'w',w:'e',n:'s',s:'n'}[d]);}
 const enemyData={
  loboMusgo:{label:'Lobos de Musgo',flank:60,hp:96,radius:9,speed:81,sight:300,attackRange:44,windup:.48,lunge:.25,lungeSpeed:275,recover:.65,damage:19,contactRadius:10,knockResist:.15,impactZ:20,material:'ichor'},
  javaliCasca:{label:'Javalis de Casca',charge:2.1,dizzy:.85,hp:175,radius:12,speed:48,sight:300,attackRange:83,windup:.85,lunge:.48,lungeSpeed:305,recover:1.05,damage:26,contactRadius:15,knockResist:.8,impactZ:20,material:'wood'},
  sapoRibeiro:{label:'Sapos do Ribeiro',hp:95,radius:9,idle:1.6,telegraph:.78,recover:.7,projectileSpeed:172,projectileRadius:4,damage:20,range:330,knockResist:.25,impactZ:23,material:'ichor',shot:'forestArrow'},
  vespaAmbar:{label:'Vespas de Âmbar',hp:72,radius:8,speed:108,sight:310,attackRange:58,windup:.58,lunge:.3,lungeSpeed:320,recover:.8,damage:19,contactRadius:10,knockResist:.1,impactZ:30,material:'ichor',fly:18},
  tocoVivo:{label:'Tocos Vivos',hp:145,radius:11,idle:2,telegraph:.9,recover:.8,projectileSpeed:130,projectileRadius:6,damage:22,range:300,knockResist:.9,impactZ:23,material:'wood',shot:'forestSeed'},
  ourico:{label:'Ouriços-Folha',charge:1.15,dizzy:.7,quills:{fan:.3,speed:176,radius:4,mult:.7},hp:92,radius:9,speed:62,sight:290,attackRange:92,windup:.6,lunge:.42,lungeSpeed:262,recover:.8,damage:18,contactRadius:11,knockResist:.2,impactZ:12,material:'wood'},
  louvaOrquidea:{label:'Louva-a-deus Orquídea',secondCut:.25,hp:135,radius:10,speed:73,sight:300,attackRange:64,windup:.63,lunge:.35,lungeSpeed:285,recover:.72,damage:24,contactRadius:13,knockResist:.35,impactZ:23,material:'ichor'},
  guardiaoPonte:{label:'Velho Guardião',hp:420,radius:17,speed:39,sight:400,attackRange:84,windup:1,lunge:.42,lungeSpeed:208,recover:1.2,damage:29,contactRadius:21,knockResist:1,impactZ:34,material:'wood'},
  cervalAntigo:{label:'Cerval das Cachoeiras',hp:760,radius:19,idle:.95,telegraph:.85,recover:.8,projectileSpeed:170,projectileRadius:5,damage:25,range:400,knockResist:1,impactZ:43,material:'wood',shot:'forestRain'}
 };
 Object.assign(T.enemies,enemyData);(T.bosses||(T.bosses={})).cervalAntigo=enemyData.cervalAntigo;
 /* Variedade de comportamento (0.43.0): o lobo contorna Aurora antes do bote, o javali investe até bater
  * em parede ou árvore e fica tonto, o louva-a-deus emenda um segundo corte e a vespa mergulha do alto
  * (o mergulho é desenhado em forest-creatures). Tudo sobre o mesmo ciclo do Eco. */
 // Lobo: ao chegar perto, gira em torno de Aurora (c.flank graus) antes de preparar o bote.
 function flank(w,e,c,dt){
  if(e.state!=='chase'){if(e.state==='recover'||e.state==='stagger')e.flankDone=false;e.flank=null;return false;}
  const h=w.hero,dx=e.x-h.x,dy=e.y-h.y,dist=Math.hypot(dx,dy)||1;
  if(!e.flank){
   if(e.flankDone||e.t<=.3||dist>c.attackRange+40||!D.lineFree(w.room,e,h))return false;
   e.flankSide=-(e.flankSide||(e.id%2?1:-1));e.flank={t:0,a0:Math.atan2(dy,dx)};
  }
  const F=e.flank;F.t+=dt;
  const a=F.a0+e.flankSide*c.flank*Math.PI/180*Math.min(1,F.t/.55),r=c.attackRange-6;
  const tx=h.x+Math.cos(a)*r-e.x,ty=h.y+Math.sin(a)*r-e.y,tm=Math.hypot(tx,ty);
  if(F.t>.95||(F.t>=.55&&tm<4)){e.flank=null;e.flankDone=true;return false;}
  const step=Math.min(c.speed*1.3*dt,tm),p=D.sweep(w.room,e.x,e.y,tx/tm*step,ty/tm*step,c.radius-2,false,false,!!c.fly);
  if(p.hit){e.flank=null;e.flankDone=true;return false;}
  e.x=p.x;e.y=p.y;return true;
 }
 // Ouriço: reveza a rolagem com um leque de três folhas-espinho, disparado parado, ainda enrolado.
 function shootQuills(w,e,c){
  const Q=c.quills,a=Math.atan2(e.dir.y,e.dir.x);
  for(const d of quillFan(e,c))w.projectiles.push({x:e.x+d.x*6,y:e.y-8+d.y*6,vx:d.x*Q.speed,vy:d.y*Q.speed,r:Q.radius,damage:Math.round(c.damage*Q.mult),t:0,skin:'forestQuill',spin:a});
  w.events.push({type:'shot',skin:'forestQuill'});w.fx.push({kind:'dust',x:e.x,y:e.y,t:0});
  e.state='recover';e.t=0;
 }
 function quillFan(e,c){const a=Math.atan2(e.dir.y,e.dir.x);return [-1,0,1].map(i=>({x:Math.cos(a+i*c.quills.fan),y:Math.sin(a+i*c.quills.fan)}));}
 // Velocidade do bote: acelera, atinge o pico no meio e solta. O javali mantém o embalo até o fim da investida.
 function lungeEase(e,c){
  const u=Math.max(0,Math.min(1,e.t/c.lunge));
  if(!c.charge||e.t<c.lunge*.5)return .35+1.3*Math.sin(Math.PI*u)**2;
  return 1+.65*Math.exp(-(e.t-c.lunge*.5)*3);
 }
 for(const [type,cfg]of Object.entries(enemyData)){
  const ranged=!!cfg.idle;
  C.registerEnemy(type,{
   spawn(e){if(type==='guardiaoPonte'){e.showBar=true;e.miniboss=true;}},
   update(w,e,c,dt){
    const x=e.x,y=e.y,previous=e.state;
    if(ranged){if(e.state==='stagger'){if(e.t>=.28){e.state='idle';e.t=c.idle*.6;}}else C.updateSentinela(w,e,c);if(e.state!=='recover')e.dir={x:w.hero.x-e.x,y:w.hero.y-e.y};
     if(e.state==='idle'&&(Math.hypot(w.hero.x-e.x,w.hero.y-e.y)>170||!D.lineFree(w.room,e,w.hero)||onBridge(w.room,e.x,e.y)))(root.AuroraForestNavigation||require('./forest-navigation.js')).move(w,e,c,dt);
    }
    else{
     // Keep the attack vector unit length and locked throughout the committed lunge.
     const m=Math.hypot(e.dir.x,e.dir.y)||1;e.dir={x:e.dir.x/m,y:e.dir.y/m};
     if(!(c.flank&&flank(w,e,c,dt))){
      const lungeAge=e.t,span=c.lunge*(c.charge||1);
      C.updateEco(w,e,e.state==='lunge'?{...c,lunge:span,lungeSpeed:c.lungeSpeed*lungeEase(e,c)}:c,dt);
      if(c.quills&&previous!=='windup'&&e.state==='windup')e.quill=!(e.quill??e.id%2===0);
      if(c.quills&&e.quill&&previous==='windup'&&e.state==='lunge')shootQuills(w,e,c);
      if(previous==='lunge'&&e.state==='recover'){
       // Javali: a investida terminou antes do tempo porque bateu em algo sólido.
       if(c.charge&&lungeAge>.08&&lungeAge<span-1e-6){
        e.state='stagger';e.t=-c.dizzy;e.forestDizzyUntil=w.time+c.dizzy+.28;
        w.fx.push({kind:'dust',x:e.x+e.dir.x*c.radius,y:e.y+e.dir.y*c.radius,t:0});
        w.fx.push({kind:'label',x:e.x,y:e.y-44,text:'Tonto!',color:'#f1e6cc',t:0});
        w.events.push({type:'wallSlam',enemy:type});
       }
       // Louva-a-deus: segundo corte logo depois do primeiro, com nova mira.
       else if(c.secondCut&&!e.secondCut){
        e.secondCut=true;e.state='windup';e.t=Math.max(0,c.windup-c.secondCut);
        const hx=w.hero.x-e.x,hy=w.hero.y-e.y,hm=Math.hypot(hx,hy)||1;e.dir={x:hx/hm,y:hy/hm};
       }
       else e.secondCut=false;
      }
     }
    }
    const moved=Math.hypot(e.x-x,e.y-y);e.forestMoving=moved>.01;e.forestTravel=(e.forestTravel||0)+moved;
    if(e.forestMoving&&e.state==='chase')e.dir={x:(e.x-x)/moved,y:(e.y-y)/moved};
    if(previous!==e.state){e.forestBeatAt=w.time;e.forestFrom=previous;
     if(e.state==='recover')e.forestReleaseAt=w.time;
     if(previous==='lunge'&&e.state==='recover')e.forestLandAt=w.time;
    }
   },
   hurt(w,e,knock,dir){e.forestHitDir=dir?{...dir}:{x:0,y:1};e.forestHitPower=Math.min(1,(knock||60)/180);
    // Sem atordoamento em cadeia: o chefe nunca cambaleia; Guardião e javali (com casca) aguentam golpes
    // leves durante o bote; e nenhum atordoamento em curso é reiniciado por um novo golpe.
    if(e.boss)return;
    const armored=e.miniboss||type==='javaliCasca';
    if(armored&&(knock||0)<150&&['windup','lunge','telegraph'].includes(e.state))return;
    if(e.state==='stagger')return;
    e.state='stagger';e.t=0;e.flank=null;e.secondCut=false;},
   parried(w,e,away){if(e.boss)return;e.state='stagger';e.t=-.6;e.vx=-away.x*130;e.vy=-away.y*130;}
  });
  Items.TABLES[type]=[['coin',1,4,11],['sap',.5],['ore',.35],['tonic',type==='guardiaoPonte'?1:.18]];
 }
 Items.TABLES.forestChest=[['coin',1,14,23],['tonic',1],['ore',1]];Items.TABLES.forestSecret=[['coin',1,24,35],['gem',1],['tonic',1]];
 Items.TABLES.forestSecret.push(['forestCharm',.55]);Items.TABLES.guardiaoPonte.push(['forestSpear',1]);Items.TABLES.cervalAntigo.push(['forestMantle',1]);
 const encounter={title:'Cerval das Cachoeiras',caption:'A última memória da chuva',scroll:'Pergaminho da Chuva',phases:[{name:'Casca Ancestral',light:'#8acfa7',white:'#edffd8'},{name:'Chifres da Tempestade',light:'#71d7ec',white:'#e2ffff'},{name:'Última Chuva',light:'#f3cc83',white:'#fff3bd'}],calls:[{type:'loboMusgo',count:2,text:'A mata atende ao chamado!'},{type:'vespaAmbar',count:2,text:'A última chuva desperta!'}]};
 function setup(room,def){if(!def)return;room.boundary=Layout.outline(room);for(const p of room.props){p.x=256+(p.x-256)*1.25;p.y=192+(p.y-192)*1.25;if(p.kind==='forestTree')p.height=128;if(p.kind==='forestLog')p.footprint={w:34,d:20};if(p.kind==='forestRuin')p.footprint={w:38,d:15};}for(const e of room.spawns){e.x=256+(e.x-256)*1.25;e.y=192+(e.y-192)*1.25;}room.forest={...def,step:0,solved:false,level:1};(root.AuroraForestSetpieces||require('./forest-setpieces.js')).apply(room);
 for(const p of room.props)if(p.kind==='forestFern')p.blockers=[];}
 // Both ends of every submerged passage stay closed until the water has finished falling.
 const gates=[['den','rootVault','nascente'],['lastGate','rootVault','nascente'],['falls','behindFalls','cascata'],['cistern','moonPool','cascata']];
 function prepare(w){
  w.floor.waterworks={nascente:{opened:false,t:0,level:1,beat:0},cascata:{opened:false,t:0,level:1,beat:0}};
  sync(w);
  for(const room of w.floor.rooms.values()){
   if(!room.forest)continue; // a sala grande já vem com tudo no lugar
   for(const source of room.props.filter(p=>p.kind==='forestWaterfall')){const axis=room.forest.riverAxis==='x',u=axis?source.y:source.x,center=river(room,u).center;if(axis)source.x=center;else source.y=center;}
   for(const p of [...room.props]){
    if(['forestDoorFrame','forestWaterfall','forestSource'].includes(p.kind))continue;
    const extent=p.footprint?Math.max(p.footprint.w,p.footprint.d)/2+6:p.r||8;
    if((p.footprint||p.blockers?.length)&&(onBridge(room,p.x,p.y,-extent-18)||deepBlocked(room,p.x,p.y,3))){
     const at=room.props.indexOf(p);room.props.splice(at,1);Object.assign(p,safePoint(room,p.x,p.y,extent,true));room.props.splice(at,0,p);
    }
   }
   for(const e of room.spawns){const cfg=enemyData[e.type],fly=!!cfg?.fly;if(D.blockedLocal(room,e.x,e.y,(cfg?.radius||10)-2,false,false,fly))Object.assign(e,safePoint(room,e.x,e.y,(cfg?.radius||10)-2,false,fly));}
  }
 }
 function sync(w){
  const all=[...w.floor.rooms.values()],by=id=>all.find(r=>r.id===id);
  for(const r of all)if(r.forest){r.forest.level=w.floor.waterworks[r.forest.circuit]?.level??1;r.exitLocks={};}
  for(const [a,b,circuit]of gates){const p=by(a),q=by(b),dx=q.gx-p.gx,dy=q.gy-p.gy,dir=dx===1?'e':dx===-1?'w':dy===1?'s':'n',locked=!w.floor.waterworks[circuit].opened||w.floor.waterworks[circuit].t<5.2;
   p.exitLocks[dir]=locked;q.exitLocks[D.OPPOSITE[dir]]=locked;
   if(!locked){p.forest.revealed=true;q.forest.revealed=true;}
  }
 }
 function activate(w,circuit){
  const a=w.floor.waterworks[circuit];if(!a||a.opened)return false;
  a.opened=true;w.events.push({type:'forestSluiceStart',circuit});return true;
 }
 function river(room,u,level=room.forest.level??1){
  const x=room.forest.riverAxis==='x',cross=x?192:256;
  const curve=.013+(Math.abs(room.gx)%3)*.003,amplitude=10+(Math.abs(room.gy)%3)*3;
  const B=Layout.bounds,lo=x?B.y0:B.x0,hi=x?B.y1:B.x1,smooth=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
  const start=room.doors[x?'n':'w']?112*smooth(1-(u-lo)/120):0,end=room.doors[x?'s':'e']?-112*smooth(1-(hi-u)/120):0;
  const center=(x?256:191)+Math.sin((u-cross)*curve)*amplitude+Math.sin((u-cross)*.047)*4+start+end;
  const full=35+Math.sin(u*.027+room.gx)*5+Math.sin(u*.063+room.gy)*3;
  return{center,half:full*(.21+.79*level),bed:full+12};
 }
 function onBridge(room,x,y,pad=0){
  if(!room.forest?.water)return false;const axis=room.forest.riverAxis==='x',u=axis?y:x,v=axis?x:y,c=axis?256:191,near=axis?170:234;
  return u>=near+pad&&u<=near+44-pad&&v>=c-56+pad&&v<=c+56-pad;
 }
 function wet(room,x,y){if(!room.forest?.water||onBridge(room,x,y))return false;const axis=room.forest.riverAxis==='x',u=axis?y:x,r=river(room,u);return Math.abs((axis?x:y)-r.center)<r.half;}
 function deepBlocked(room,x,y,r=0){
  if(!room.forest?.water||(room.forest.level??1)<=.13)return false;
  return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].some(([a,b])=>wet(room,x+a,y+b));
 }
 function safePoint(room,x,y,r=7,avoidBridge=false,fly=false){
  const good=(a,b)=>!D.blockedLocal(room,a,b,r,false,false,fly)&&(!avoidBridge||!onBridge(room,a,b,-r-18));
  if(good(x,y))return{x,y};for(let radius=8;radius<=240;radius+=8)for(let i=0;i<32;i++){const a=x+Math.cos(i/32*Math.PI*2)*radius,b=y+Math.sin(i/32*Math.PI*2)*radius;if(good(a,b))return{x:a,y:b};}return{x:256,y:192};
 }
 const poolsCache=new WeakMap(),brookCache=new WeakMap(),hash=(a,b=0)=>{const v=Math.sin(a*71.13+b*37.19)*43758.545;return v-Math.floor(v)};
 function pools(room){if(!room.forest)return[];
  if(poolsCache.has(room))return poolsCache.get(room);const seed=[...room.id].reduce((n,c)=>n+c.charCodeAt(0),0),list=[];
  for(let i=0;i<4;i++){const x=100+hash(seed,i)*310,y=99+hash(i,seed)*175;if(room.forest.water&&wet(room,x,y))continue;if(Math.abs(x-256)<44||Math.abs(y-192)<32||room.props.some(p=>Math.hypot(p.x-x,p.y-y)<29))continue;list.push({x,y,r:11+hash(i,3)*9,seed:seed+i});}
  if(room.id==='moonPool')list.push({x:354,y:159,r:34,seed:91});poolsCache.set(room,list);return list;
 }
 function poolOutline(p,r=p.r){return Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2,e=1+Math.sin(i*2.7+p.seed)*.15;return[p.x+Math.cos(a)*r*e,p.y+Math.sin(a)*r*.72*e]});}
 function brookPoints(room){
  if(brookCache.has(room))return brookCache.get(room);const source=room.props.find(p=>['forestSpring','forestSource'].includes(p.kind));if(!source)return[];const sway=n=>(Math.sin(n*.2+room.gx)-Math.sin(room.gx))*11,endX=source.x+sway(49),end=Layout.shore(room,endX,true),pts=Array.from({length:50},(_,n)=>[source.x+sway(n),source.y+(end-source.y)*n/49]);brookCache.set(room,pts);return pts;
 }
 function surface(room,x,y){
  if(room.mata)return Grove.surface(x,y);if(!room.forest)return'stone';if(onBridge(room,x,y))return room.forest.design?.bridge==='stone'?'stone':'wood';if(wet(room,x,y))return(room.forest.level??1)<=.13?'water':'deep';
  for(const p of pools(room))if(Math.abs(x-p.x)<p.r*1.2&&Math.abs(y-p.y)<p.r&&Layout.contains(poolOutline(p),x,y))return'water';
  if(['spring','hollow','highCanopy','lanternCamp'].includes(room.id)){const pts=brookPoints(room);for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],dx=c-a,dy=d-b,k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(x-a-k*dx,y-b-k*dy)<5)return'water';}}
  return Math.abs(x-256)<23||Math.abs(y-192)<21||['ruins','arena','terrace','camp','cistern','seasons','crown','gate'].includes(room.forest.design?.ground)?'stone':'soil';
 }
 function contacts(w){
  for(const actor of [w.hero,...w.enemies]){
   const hero=actor===w.hero,cfg=hero?null:enemyData[actor.type];if(!hero&&(!cfg||cfg.fly||actor.dying>=0))continue;
   const prev=actor.forestFoot;if(!prev||prev.room!==w.room){actor.forestFoot={room:w.room,x:actor.x,y:actor.y,travel:0};continue;}
   const distance=Math.hypot(actor.x-prev.x,actor.y-prev.y);prev.x=actor.x;prev.y=actor.y;
   if(distance>30||actor.lift>1||actor.state==='jump'||actor.state==='dead'){prev.travel=0;continue;}prev.travel+=distance;
   const stride=hero?(actor.running?14:18):22+(cfg.radius||10)*.5;if(prev.travel<stride)continue;prev.travel%=stride;
   const material=surface(w.room,actor.x,actor.y),volume=hero?1:Math.max(0,1-Math.hypot(actor.x-w.hero.x,actor.y-w.hero.y)/240)*.38;
   if(material==='wood'&&onBridge(w.room,actor.x,actor.y))(root.AuroraForestBridge||require('./forest-bridge.js')).foot(w,actor);
   if(material==='water')w.fx.push({kind:'forestRipple',x:actor.x,y:actor.y,t:0,power:hero?1:Math.min(1.5,(cfg.radius||10)/9)});
   if(volume>.01)w.events.push({type:'forestFootstep',material:material==='deep'?'water':material,volume,pan:Math.max(-.6,Math.min(.6,(actor.x-w.hero.x)/200)),enemy:!hero});
  }
 }
 function target(w){
  const f=w.room.forest;if(!f)return null;
  if(f.puzzle&&!f.solved){const p=w.room.props.find(p=>p.kind==='forestTotem'&&Math.hypot(p.x-w.hero.x,p.y-w.hero.y)<35);
   if(p)return{text:'Ressoar '+['Raiz','Água','Folha'][p.symbol],act(){
    if(f.puzzle[f.step]===p.symbol){p.totemPulse={at:w.time,success:true};p.lit=true;f.step++;w.events.push({type:'gardenPlate'});
     if(f.step===f.puzzle.length){f.solved=true;w.room.sealed=false;activate(w,f.circuit);}}
    else{f.step=0;for(const q of w.room.props)if(q.kind==='forestTotem'){q.lit=false;q.totemPulse={at:w.time,success:false};}w.fx.push({kind:'label',x:p.x,y:p.y-40,text:'A mata pede outra ordem...',color:'#ffcf8c',t:0});}return true;
   }};
  }
  const valve=w.room.props.find(p=>p.kind==='forestSluice'&&Math.hypot(p.x-w.hero.x,p.y-w.hero.y)<40);
  if(valve)return{text:f.solved?'Comporta liberada':'Examinar a comporta',act(){w.fx.push({kind:'label',x:valve.x,y:valve.y-40,text:f.solved?(f.level>.13?'A corrente está baixando...':'A passagem já está livre'):'Os três totens controlam esta roda',color:'#c6e5d7',t:0});return true;}};
  for(const [dir,locked]of Object.entries(w.room.exitLocks||{}))if(locked){const p=D.DOOR[dir];if(Math.hypot(p.x-w.hero.x,p.y-w.hero.y)<45)return{text:'Passagem submersa',act(){w.fx.push({kind:'label',x:w.hero.x,y:w.hero.y-34,text:'Procure a comporta nos totens',color:'#a6d7dc',t:0});return true;}};}
  return null;
 }
 function update(w,dt){
  if(w.room.mata&&!w.battle)contacts(w);if(!w.room.forest)return;const f=w.room.forest,h=w.hero;
  for(const [id,a]of Object.entries(w.floor.waterworks||{}))if(a.opened&&a.t<5.2){
   const before=a.t;a.t=Math.min(5.2,a.t+dt);const k=a.t/5.2;a.level=1-.88*(k*k*(3-2*k));
   if(f.circuit===id&&Math.floor(a.t/.42)>Math.floor(before/.42)&&a.t<4.8)w.events.push({type:'forestSluiceFlow',strength:a.level});
   if(a.t===5.2){w.events.push({type:'forestSluiceStop',circuit:id});if(f.circuit===id)w.fx.push({kind:'label',x:h.x,y:h.y-42,text:'A água revelou uma passagem',color:'#efd69b',t:0});}
  }
  sync(w);
  if(h.lift<8&&surface(w.room,h.x,h.y)==='water')h.slow=.86;
  (root.AuroraForestNavigation||require('./forest-navigation.js')).separate(w,dt);
  (root.AuroraForestBridge||require('./forest-bridge.js')).update(w,dt);
  contacts(w);
  for(const z of w.hazards)if(z.kind==='forestGeyser'){z.t+=dt;if(z.t>=z.warning&&z.t<z.warning+.5&&!z.hit&&h.lift<12&&Math.hypot(h.x-z.x,h.y-z.y)<z.radius)z.hit=!!C.hurtHero(w,z.damage,z.x,z.y,null);}
  w.hazards=w.hazards.filter(z=>z.kind!=='forestGeyser'||z.t<z.warning+.85);
 }
 function cast(w,phase){const caster=w.enemies.find(e=>e.boss&&e.dying<0);if(caster)caster.forestCastAt=w.time;const h=w.hero;for(let i=0;i<phase+1;i++)w.hazards.push({kind:'forestGeyser',phase,x:Math.max(D.INNER.x0+24,Math.min(D.INNER.x1-24,h.x+(i%2?1:-1)*(i?48:0))),y:Math.max(D.INNER.y0+24,Math.min(D.INNER.y1-24,h.y+(i-1)*28)),t:0,warning:1.1+i*.13,radius:23+phase*2,damage:18+phase*2,hit:false});}

 const api={id:'forest',title:'Floresta dos Ecos',guardian:encounter.title,rooms,records,encounter,enemyData,setup,prepare,target,activate,river,wet,onBridge,deepBlocked,safePoint,pools,poolOutline,brookPoints,surface,contacts,gates,update,cast};root.AuroraForest=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
