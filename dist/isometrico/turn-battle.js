/* Batalha por turnos dos mini-chefes (0.49).
 * Nas salas grandes o mini-chefe luta no próprio mapa: a câmera se aproxima da arena, a Aurora vai
 * para o seu lado (frente, à esquerda) e os inimigos para o outro (fundo, à direita). Regras:
 *  - A Aurora escolhe um comando por vez: Atacar, Técnicas, Itens ou Alvorada. Cada ação dela
 *    desconta um turno da espera de todos os inimigos; quem chega a zero age logo depois e volta
 *    à própria espera. forecast() devolve as próximas ações em ordem, para a fila do painel.
 *  - Golpe no tempo: apertar a ação no instante do impacto acerta em cheio (dano extra).
 *    Defesa no tempo: apertar no instante do golpe inimigo corta o dano pela metade.
 *    Apertar cedo demais perde a chance daquele golpe.
 *  - Golpes fortes dos inimigos levam turnos para sair e mostram travas por tipo de dano
 *    (corte, brasa, gelo, luz). Cada golpe do tipo certo quebra uma trava; quebrar todas
 *    interrompe o golpe, e cada trava quebrada enfraquece o que sobrar.
 *  - Lumes: os golpes do Atacar soltam lumes. Antes de agir, a Aurora gasta até 3 para reforçar
 *    a ação, que ganha dano e quebra travas de luz.
 *  - Companheiro (0.52): quem viaja com a Aurora tem turno próprio, logo depois do dela: golpe do elemento,
 *    apoio (com descanso) ou esperar. Os inimigos não o atacam. A espera deles desconta uma vez por rodada.
 *  - Laço: enche com os golpes e apoios do companheiro e com cada acerto no tempo. Cheio, libera o golpe
 *    conjunto do elemento dele, que gasta a vez dos dois.
 * Só lógica sobre o mundo, sem DOM nem desenho: testada no node (tests/turn-battle.test.cjs). */
(function(root){
  'use strict';
  const T=root.AuroraTuning||require('../masmorra/tuning.js');
  const Cb=()=>root.AuroraCombat||require('../masmorra/combat.js');
  const Bag=()=>root.SanctuaryBag||require('../santuario/bag.js');
  const Pets=root.AuroraPets||require('../kalandra/pets.js');
  const Moves=root.AuroraCompanionMoves||require('./companion-moves.js');
  const Escort=root.AuroraEscortMoves||require('./escort-moves.js');
  const BossMoves=root.AuroraBossMoves||require('./boss-moves.js');
  const K=2/3;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const lerp=(a,b,k)=>a+(b-a)*k;
  const smooth=k=>{k=clamp(k);return k*k*(3-2*k);};
  const unit=(x,y)=>{const m=Math.hypot(x,y)||1;return{x:x/m,y:y/m};};
  const toScreen=d=>({x:(d.x-d.y)*K,y:(d.x+d.y)*K/2});
  // Deslocamento de tela (pixels) para deslocamento no chão do mundo.
  const fromScreen=(sx,sy)=>({x:(sx+2*sy)*.75,y:(2*sy-sx)*.75});
  const faceOf=(x,y)=>Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):y<0?'up':'down';
  const faceToward=(a,b)=>{const s=toScreen({x:b.x-a.x,y:b.y-a.y});return faceOf(s.x,s.y);};

  // Janelas (s) em volta do impacto. "early": quem aperta até esse tanto antes da janela perde a vez.
  const WINDOW={hit:{before:.1,after:.06},block:{before:.12,after:.05},early:.2};
  const RUN=215,WALK=120,SCUTTLE=135;
  const LUMES={max:5,boost:3};
  const SOME=.4; // quanto da aproximação da câmera quem não luta leva para sumir
  const BOND={max:100,strike:18,aid:14,timed:9}; // quanto cada coisa enche o Laço
  const TYPES={corte:'Corte',brasa:'Brasa',gelo:'Gelo',luz:'Luz'};
  const SKILL_TYPE={whirlwind:'brasa',frost:'gelo'};

  const FOES={
    ermitao:{name:'Ermitão do Arquivo',short:'Ermitão',hp:540,speed:2,first:2,approach:52,radius:16,height:62,hit:[-29,26],num:40,boss:true,prize:'quebraCasco',material:'stone',rage:'O Ermitão se enfurece!',
      pattern:['pinca','pancada','tomos'],fury:['pinca','tomos','pancada'],furyAt:.5},
    // A moreia mora no poço da cisterna: não anda e ataca de lá, com o corpo por cima da mureta (swims).
    moreia:{name:'Moreia-Lanterna',short:'Moreia',hp:600,speed:2,first:2,approach:62,radius:20,height:100,hit:[-10,38],num:62,boss:true,prize:'sabreMare',swims:true,fem:true,material:'ichor',rage:'A Moreia se enfurece!',
      pattern:['bote','jatos','clarao'],fury:['jatos','clarao','bote'],furyAt:.5},
    // Dorme entre as orquídeas da rotunda. Ferida, fecha-se em botão para recuperar vida.
    ceifeira:{name:'Orquídea Ceifeira',short:'Ceifeira',hp:640,speed:2,first:2,approach:46,radius:15,height:84,hit:[-10,40],num:66,boss:true,prize:'laminaPetala',fem:true,material:'ichor',rage:'A Ceifeira floresce em fúria!',
      pattern:['tesoura','salto','florada'],fury:['broto','tesoura','florada','salto'],furyAt:.5},
    // Guarda a escada da Galeria das Vinhas. Fechado na casca (casca), sente só parte dos golpes.
    caracol:{name:'Caracol-Vitral',short:'Caracol',hp:680,speed:2,first:2,approach:42,radius:18,height:78,hit:[6,34],num:62,boss:true,prize:'espadaVitral',material:'stone',rage:'O Caracol-Vitral se enfurece!',
      pattern:['rolagem','mosto','vitral'],fury:['casca','rolagem','vitral','mosto'],furyAt:.5},
    // Guarda a passagem para o Regente. Enfurecido, jura de novo e levanta os escudeiros que já caíram.
    cavaleiro:{name:'Cavaleiro Roseira',short:'Cavaleiro',hp:720,speed:2,first:2,approach:42,radius:15,height:84,hit:[-2,40],num:70,boss:true,prize:'lancaRoseira',material:'stone',rage:'As rosas do Cavaleiro se abrem!',
      pattern:['investida','chicote','roseiral'],fury:['juramento','investida','roseiral','chicote'],furyAt:.5},
    // Dorme de olhos fechados num galho quebrado (perch: altura do poleiro), igual a um pedaço dele. Enfurecida, vira toco e devolve o que sentiu.
    urutau:{name:'Mãe-da-Lua',short:'Mãe-da-Lua',hp:760,speed:2,first:2,approach:34,radius:15,height:118,hit:[-2,72],num:100,perch:35,boss:true,prize:'penaLua',fem:true,material:'ichor',rage:'A Mãe-da-Lua abre os olhos!',
      pattern:['rapina','canto','noite'],fury:['toco','rapina','noite','canto'],furyAt:.5},
    // Dorme enrolado como tora queimada. Enfurecido, bebe os lumes que a Aurora guardou e devolve em fogo.
    fornalha:{name:'Serpente-Fornalha',short:'Serpente',hp:810,speed:2,first:2,approach:44,radius:17,height:88,hit:[-4,34],num:78,boss:true,prize:'linguaBrasa',material:'ichor',rage:'Os olhos da Serpente-Fornalha se acendem!',
      pattern:['rastro','olhos','anel'],fury:['engole','rastro','anel','olhos'],furyAt:.5},
    // Dorme na praça como um monte de limo. Enfurecido, para de se mexer e conta os golpes que leva: bate uma vez para cada um.
    sineiro:{name:'Sapo-Sineiro',short:'Sineiro',hp:860,speed:2,first:2,approach:48,radius:18,height:80,hit:[2,30],num:72,boss:true,prize:'vozSino',material:'ichor',rage:'O sino bate dentro do Sapo-Sineiro!',
      pattern:['badalada','lingua','dobre','mergulho'],fury:['hora','mergulho','dobre','badalada','lingua'],furyAt:.5},
    // Dorme na praça como um monte de neve. Enfurecido, vira bola: o gelo a engorda (cresce) e a brasa passa pela neve sem perder força.
    carneiro:{name:'Carneiro-Avalanche',short:'Carneiro',hp:940,speed:2,first:2,approach:52,radius:18,height:84,hit:[-6,32],num:80,boss:true,prize:'chifreGeada',material:'stone',rage:'A montanha treme com o Carneiro!',
      pattern:['marrada','cascos','avalanche','lascas'],fury:['bola','cascos','marrada','avalanche','lascas'],furyAt:.5},
    // Dorme com o lampião de um mineiro preso no geodo. Enfurecida, fecha-se nele: o golpe repetido volta do cristal, o diferente racha.
    aranha:{name:'Aranha-Cristal',short:'Aranha',hp:980,speed:2,first:2,approach:52,radius:19,height:88,hit:[-6,34],num:82,boss:true,prize:'agulhaVidro',fem:true,material:'stone',rage:'O geodo se acende dentro da Aranha!',
      pattern:['agulhada','fio','teia','descida'],fury:['geodo','descida','fio','teia','agulhada'],furyAt:.5},
    // Reza no alto do campanário. Tira a voz dos comandos: o último usado (Voto) ou, enquanto reza enfurecido, todos os que ela usar.
    monge:{name:'Monge do Sino Mudo',short:'Monge',hp:1030,speed:2,first:2,approach:48,radius:16,height:96,hit:[-4,38],num:90,boss:true,prize:'bordaoMudo',material:'stone',rage:'O Monge arranca o próprio voto!',
      pattern:['martelo','voto','corda','dobreMudo'],fury:['silencio','martelo','corda','dobreMudo','voto'],furyAt:.5},
    // Apaga um lampião do campo a cada golpe (apaga). Com menos luz, os golpes nele quase não acham corpo; enfurecido, bebe a brasa (bebe).
    acendedor:{name:'Acendedor sem Chama',short:'Acendedor',hp:1010,speed:2,first:2,approach:54,radius:15,height:98,hit:[-2,40],num:92,boss:true,prize:'varaVigilia',material:'stone',rage:'Uma luz roubada arde na cabeça do Acendedor!',
      pattern:['apagador','cinzas','ultimaLuz','passo'],fury:['chamaPresa','passo','ultimaLuz','apagador','cinzas'],furyAt:.5},
    // Tece fios em volta de si (tece): só o elemento do primeiro o parte, o errado embaralha tudo; enquanto houver fio, a Aurora esquece um comando.
    tecela:{name:'Tecelã do Esquecimento',short:'Tecelã',hp:1060,speed:2,first:2,approach:50,radius:17,height:98,hit:[-2,38],num:92,boss:true,prize:'tesouraNomes',fem:true,material:'cloth',rage:'Os pontos se desfazem: a Tecelã abre os olhos!',
      pattern:['retece','agulhas','mortalha','lancadeira'],fury:['retece','lancadeira','mortalha','agulhas'],furyAt:.5},
    // Chefe final. Três partes (b.orven): heranças dos guardiões; companheiros apagados um a um; e a vela, que só cresce se ninguém bater.
    orven:{name:'Orven, o Regente Vazio',short:'Orven',hp:1280,speed:1,first:1,approach:46,radius:16,height:104,hit:[-2,44],num:98,boss:true,final:true,material:'cloth',rage:'O capuz se esvazia: não há mais ninguém ali',
      pattern:['hVigia','maoVazia','hRegente','coroaOca','hCervo','maoVazia','hGuardia','coroaOca'],fury:['apagar','ninguem','apagar','maoVazia','apagar','ninguem','coroaOca','apagar'],furyAt:.5},
    mariposaoca:{name:'Mariposa Oca',short:'Mariposa',hp:108,speed:3,first:2,approach:24,radius:9,height:58,hit:[0,30],num:52,fem:true,material:'ichor',pattern:['bebeLuz','cinzaAsas']},
    novico:{name:'Noviço Oco',short:'Noviço',hp:110,speed:3,first:2,approach:30,radius:9,height:70,hit:[0,30],num:60,material:'ichor',pattern:['sineta','habito']},
    badalo:{name:'Badalo',short:'Badalo',hp:120,speed:3,first:3,approach:28,radius:10,height:46,hit:[0,18],num:42,material:'stone',pattern:['bigorna','carrilhao']},
    fiandeira:{name:'Fiandeira',short:'Fiandeira',hp:102,speed:3,first:2,approach:30,radius:9,height:66,hit:[4,28],num:58,fem:true,material:'stone',pattern:['laco','costura']},
    boneco:{name:'Boneco Esquecido',short:'Boneco',hp:98,speed:3,first:2,approach:30,radius:10,height:60,hit:[0,24],num:52,material:'stone',pattern:['bolada','cabecada']},
    apagavelas:{name:'Apaga-Velas',short:'Apaga-Velas',hp:88,speed:3,first:3,approach:30,radius:9,height:78,hit:[0,30],num:64,material:'ichor',pattern:['apagao','geada']},
    cincerro:{name:'Cincerro',short:'Cincerro',hp:88,speed:3,first:2,approach:28,radius:9,height:52,hit:[0,24],num:46,material:'stone',pattern:['repique','emborca']},
    escudeiro:{name:'Escudeiro Vazio',short:'Escudeiro',hp:74,speed:3,first:2,approach:62,radius:10,height:56,hit:[0,26],num:44,material:'stone',pattern:['trinca','queda']},
    caramujo:{name:'Caramujo',short:'Caramujo',hp:66,speed:3,first:2,approach:26,radius:10,height:40,hit:[0,18],material:'stone',pattern:['piao','bolha']},
    ourico:{name:'Ouriço-Folha',short:'Ouriço',hp:80,speed:3,first:2,approach:38,radius:10,height:42,hit:[0,17],material:'ichor',pattern:['toca','outono']},
    fagulha:{name:'Fagulha',short:'Fagulha',hp:84,speed:3,first:2,approach:30,radius:9,height:56,hit:[0,24],num:46,material:'ichor',pattern:['pulo','brasas']},
    espinheiro:{name:'Espinheiro',short:'Espinheiro',hp:62,speed:3,first:2,approach:34,radius:10,height:40,hit:[0,18],material:'ichor',pattern:['zigue','raiz']},
    esporeira:{name:'Esporeira',short:'Esporeira',hp:56,speed:3,first:3,approach:26,radius:10,height:40,hit:[0,20],material:'ichor',pattern:['nevoa','esporo']},
    mariposa:{name:'Mariposa',short:'Mariposa',hp:36,speed:3,first:2,approach:20,radius:9,height:40,material:'ichor',pattern:['espiral','po']},
    cascudo:{name:'Cascudo',short:'Cascudo',hp:52,speed:3,first:2,approach:26,radius:11,height:26,material:'stone',pattern:['pincada','casco']},
  };
  // Golpes: instantes de impacto relativos ao começo do golpe (depois da aproximação) e dano de cada um.
  const MOVES={
    pinca:{name:'Pinça Dupla',hits:[.5,.78],damage:[11,11]},
    pancada:{name:'Pancada de Concha',hits:[.72],damage:[22],heavy:true},
    tomos:{name:'Chuva de Tomos',cast:2,locks:['corte','brasa','corte'],furyLocks:['corte','brasa','luz','corte'],
      hits:[.7,.95,1.2,1.52],damage:[9,9,9,13]},
    bote:{name:'Bote do Poço',hits:[.98],damage:[24],heavy:true},
    jatos:{name:'Jatos de Maré',hits:[.86,1.2,1.54],damage:[9,9,11]},
    tesoura:{name:'Tesoura de Pétalas',hits:BossMoves.TIMES.tesoura.hit,damage:[11,13]},
    salto:{name:'Salto da Ceifeira',hits:BossMoves.TIMES.salto.hit,damage:[25],heavy:true},
    florada:{name:'Florada Cortante',cast:2,ranged:true,locks:['brasa','corte','gelo'],furyLocks:['brasa','corte','luz','gelo'],hits:BossMoves.TIMES.florada.hit,damage:[8,8,8,16]},
    broto:{name:'Botão Dormente',cast:2,locks:['corte','brasa','corte'],hold:'bud',hits:[],damage:[]},
    rolagem:{name:'Rolagem de Vitral',hits:BossMoves.TIMES.rolagem.hit,damage:[10,17],heavy:true},
    mosto:{name:'Cuspe de Mosto',ranged:true,hits:BossMoves.TIMES.mosto.hit,damage:[8,8,10]},
    vitral:{name:'Luz do Vitral',cast:2,ranged:true,locks:['gelo','corte','brasa'],furyLocks:['gelo','corte','luz','brasa'],hits:BossMoves.TIMES.vitral.hit,damage:[8,8,8,17]},
    casca:{name:'Casca Fechada',cast:2,ranged:true,armor:.5,locks:['corte','brasa','corte'],hold:'shut',hits:BossMoves.TIMES.casca.hit,damage:[11,15]},
    investida:{name:'Investida da Rosa',hits:BossMoves.TIMES.investida.hit,damage:[13,15],heavy:true},
    chicote:{name:'Chicote de Espinhos',ranged:true,hits:BossMoves.TIMES.chicote.hit,damage:[8,8,12]},
    roseiral:{name:'Jardim de Espinhos',note:'Espinhos',cast:2,ranged:true,locks:['brasa','corte','gelo'],furyLocks:['brasa','corte','luz','gelo'],hits:BossMoves.TIMES.roseiral.hit,damage:[8,8,8,18]},
    // Só jura quando há escudeiro caído (fallen); sem nenhum, usa o golpe de or.
    juramento:{name:'Juramento da Guarda',note:'Juramento',cast:2,locks:['corte','luz','corte'],hold:'vow',fallen:true,or:'chicote',hits:[],damage:[]},
    rapina:{name:'Voo de Rapina',hits:BossMoves.TIMES.rapina.hit,damage:[13,15],heavy:true},
    canto:{name:'Canto que Volta',note:'Eco',ranged:true,hits:BossMoves.TIMES.canto.hit,damage:[7,7,8,10]},
    noite:{name:'Noite Fechada',cast:2,ranged:true,locks:['corte','brasa','luz'],furyLocks:['corte','brasa','gelo','luz'],hits:BossMoves.TIMES.noite.hit,damage:[8,8,8,19]},
    // Imóvel, sente metade e guarda na memória; no fim devolve parte (echo: [fração, mínimo, máximo]).
    toco:{name:'Vira Toco',note:'Memória',cast:2,ranged:true,armor:.5,warn:'Virou toco!',echo:[.3,10,30],locks:['brasa','corte','brasa'],hold:'frozen',hits:BossMoves.TIMES.toco.hit,damage:[10]},
    rastro:{name:'Rastro de Brasa',hits:BossMoves.TIMES.rastro.hit,damage:[14,17],heavy:true},
    olhos:{name:'Cem Olhos',note:'Olhos',ranged:true,hits:BossMoves.TIMES.olhos.hit,damage:[7,8,8,12]},
    anel:{name:'Anel de Fogo',cast:2,ranged:true,locks:['gelo','corte','gelo'],furyLocks:['gelo','corte','luz','gelo'],hits:BossMoves.TIMES.anel.hit,damage:[8,8,8,21]},
    // Bebe todos os lumes guardados: cada um soma lume[0] e lume[1] ao dano dos dois golpes.
    engole:{name:'Engole a Luz',note:'Luz',cast:2,ranged:true,locks:['luz','corte','gelo','luz'],hold:'maw',lume:[1,3],hits:BossMoves.TIMES.engole.hit,damage:[8,13]},
    badalada:{name:'Badalada',ranged:true,hits:BossMoves.TIMES.badalada.hit,damage:[8,8,14]},
    lingua:{name:'Língua de Corda',ranged:true,hits:BossMoves.TIMES.lingua.hit,damage:[11,16]},
    mergulho:{name:'Salto do Campanário',note:'Salto',hits:BossMoves.TIMES.mergulho.hit,damage:[15,17],heavy:true},
    dobre:{name:'Dobre Fúnebre',note:'Dobre',cast:2,ranged:true,locks:['corte','brasa','corte'],furyLocks:['corte','brasa','luz','corte'],hits:BossMoves.TIMES.dobre.hit,damage:[8,8,8,21]},
    // Cada golpe que entra durante o preparo vira uma badalada (conta); a de número um sempre toca.
    hora:{name:'Hora Cheia',note:'Hora',cast:2,ranged:true,conta:true,locks:['gelo','brasa','gelo'],hold:'still',hits:BossMoves.TIMES.hora.hit,damage:[10,9,9,9,12]},
    marrada:{name:'Marrada',hits:BossMoves.TIMES.marrada.hit,damage:[13,18],heavy:true},
    cascos:{name:'Cascos de Gelo',note:'Cascos',ranged:true,hits:BossMoves.TIMES.cascos.hit,damage:[9,9,14]},
    lascas:{name:'Chuva de Sincelos',note:'Sincelos',ranged:true,hits:BossMoves.TIMES.lascas.hit,damage:[8,8,8,12]},
    avalanche:{name:'Avalanche',cast:2,ranged:true,locks:['brasa','corte','brasa'],furyLocks:['brasa','corte','luz','brasa'],hits:BossMoves.TIMES.avalanche.hit,damage:[9,9,9,23]},
    // Dentro da bola, os golpes entram pela metade. Cada golpe de gelo põe mais neve (cresce: dano a mais por camada, até três); a brasa atravessa.
    bola:{name:'Bola de Neve',cast:2,ranged:true,armor:.5,warn:'Neve fofa!',atravessa:'brasa',cresce:[4,6],locks:['brasa','corte','brasa'],hold:'ball',hits:BossMoves.TIMES.bola.hit,damage:[13,18]},
    agulhada:{name:'Agulhada',hits:BossMoves.TIMES.agulhada.hit,damage:[9,9,17],heavy:true},
    fio:{name:'Fio de Vidro',note:'Fio',ranged:true,hits:BossMoves.TIMES.fio.hit,damage:[12,18]},
    descida:{name:'Descida',hits:BossMoves.TIMES.descida.hit,damage:[21,12],heavy:true},
    teia:{name:'Teia Fechada',note:'Teia',cast:2,ranged:true,locks:['corte','brasa','corte'],furyLocks:['corte','brasa','luz','corte'],hits:BossMoves.TIMES.teia.hit,damage:[9,9,9,24]},
    // prisma: fechada, o cristal guarda a cor do último golpe; repetir a cor quase não fere (.25), trocar de cor entra inteiro.
    geodo:{name:'Geodo Fechado',note:'Geodo',cast:2,ranged:true,prisma:.25,warn:'O cristal devolveu!',locks:['brasa','gelo','corte','gelo'],hold:'shut',hits:BossMoves.TIMES.geodo.hit,damage:[9,9,9,16]},
    martelo:{name:'Badalo Arrancado',note:'Badalo',hits:BossMoves.TIMES.martelo.hit,damage:[11,11,19],heavy:true},
    corda:{name:'Corda do Céu',note:'Corda',ranged:true,hits:BossMoves.TIMES.corda.hit,damage:[10,10,15]},
    voto:{name:'Voto de Silêncio',note:'Voto',ranged:true,hits:BossMoves.TIMES.voto.hit,damage:[17]},
    dobreMudo:{name:'Dobre Mudo',note:'Dobre',cast:2,ranged:true,locks:['corte','gelo','corte'],furyLocks:['corte','gelo','luz','corte'],hits:BossMoves.TIMES.dobreMudo.hit,damage:[12,9,9,24]},
    // emudece: até o golpe sair, cada comando usado não pode ser repetido.
    silencio:{name:'Grande Silêncio',note:'Silêncio',cast:3,ranged:true,emudece:true,locks:['corte','gelo','brasa','luz'],hold:'still',hits:BossMoves.TIMES.silencio.hit,damage:[9,9,9,28]},
    apagador:{name:'Apagador',apaga:1,hits:BossMoves.TIMES.apagador.hit,damage:[14,18],heavy:true},
    cinzas:{name:'Chuva de Cinzas',note:'Cinzas',ranged:true,apaga:1,hits:BossMoves.TIMES.cinzas.hit,damage:[9,9,9,13]},
    passo:{name:'Passo no Escuro',note:'Passo',apaga:1,hits:BossMoves.TIMES.passo.hit,damage:[12,20],heavy:true},
    // Puxa para a cabeça todas as luzes que ainda houver no campo e as devolve de uma vez: quanto mais lampiões acesos, mais forte.
    ultimaLuz:{name:'Última Luz',cast:2,ranged:true,apaga:4,colhe:.09,locks:['corte','brasa','corte'],furyLocks:['corte','gelo','luz','corte'],hits:BossMoves.TIMES.ultimaLuz.hit,damage:[9,9,9,27]},
    // A chama roubada: a brasa a alimenta (cresceCom) e não o fere; o gelo entra dobrado e a apaga.
    chamaPresa:{name:'Chama Roubada',note:'Chama',cast:2,ranged:true,bebe:'brasa',apagaCom:'gelo',cresce:[4,6],warn:'A chama cresceu!',locks:['gelo','corte','gelo'],hold:'cheio',hits:BossMoves.TIMES.chamaPresa.hit,damage:[12,19]},
    retece:{name:'Fio do Esquecimento',note:'Fio',ranged:true,tece:true,hits:BossMoves.TIMES.retece.hit,damage:[13]},
    agulhas:{name:'Chuva de Agulhas',note:'Agulhas',ranged:true,hits:BossMoves.TIMES.agulhas.hit,damage:[9,9,9,17]},
    lancadeira:{name:'Lançadeira',ranged:true,hits:BossMoves.TIMES.lancadeira.hit,damage:[14,19],heavy:true},
    // Cada fio ainda esticado aperta mais a mortalha (fios: dano a mais por fio).
    mortalha:{name:'Mortalha de Nomes',note:'Mortalha',cast:2,ranged:true,fios:.1,locks:['corte','brasa','gelo'],furyLocks:['corte','brasa','luz','gelo'],hits:BossMoves.TIMES.mortalha.hit,damage:[9,9,9,28]},
    ...(root.AuroraLabMoves||require('./lab-moves.js')).MOVES,
    ...(root.AuroraRegentMoves||require('./lab-regent-moves.js')).MOVES,
    ...Escort.MOVES, // dois golpes para cada monstro da guarda (escort-moves.js)
    esporo:{name:'Esporo',ranged:true,hits:BossMoves.TIMES.esporo.hit,damage:[8]},
    clarao:{name:'Clarão do Abismo',cast:2,locks:['corte','gelo','corte'],furyLocks:['corte','gelo','luz','corte'],
      hits:[.62,.96,1.4],damage:[11,11,19]},
  };
  // O Ermitão existe no mapa (dorme na arena) antes da batalha: sem IA, imune aos golpes de exploração.
  // Todos os mini-chefes seguem essa regra.
  const BOSSES=Object.keys(FOES).filter(id=>FOES[id].boss);
  if(T.enemies)for(const id of BOSSES)T.enemies[id]=T.enemies[id]||{label:FOES[id].name,hp:FOES[id].hp,radius:FOES[id].radius,knockResist:1,impactZ:30,material:FOES[id].material};
  const isBoss=type=>BOSSES.includes(type);

  const alive=b=>b.foes.filter(f=>!f.dead);
  const heroAttack=w=>Cb().heroStats(w).attack||T.attack.base;

  // Golpe que o inimigo usa no passo dado do seu ciclo.
  const caidos=b=>b.foes.filter(f=>f.dead&&!f.def.boss);
  function moveAt(b,f,step){if(f.def.final&&b.orven.parte===3)return'calado';const list=f.fury&&f.def.fury?f.def.fury:f.lista||f.def.pattern,id=list[Math.max(0,step)%list.length];return MOVES[id].fallen&&!caidos(b).length||MOVES[id].some&&!b.ally?MOVES[id].or:id;}
  // Levanta de novo quem caiu, com parte da vida.
  function erguer(w,b,scale){
    for(const f of caidos(b)){
      const e=f.e;e.hp=e.chip=Math.max(1,Math.round(e.maxHp*.5*scale));Object.assign(e,{dying:-1,burst:false,chilled:0,hitAt:-9});if(!w.enemies.includes(e))w.enemies.push(e);
      Object.assign(f,{dead:false,cast:null,stagger:0,burn:0,recoil:0,wait:2,slowed:false,erguido:.8});foeAt(f,f.home.x,f.home.y,unit(b.home.x-f.home.x,b.home.y-f.home.y));
    }
  }

  /* ---------- Lampiões do campo (Acendedor sem Chama) ---------- */
  // Quanto do golpe acha corpo, conforme quantos lampiões do campo estão acesos.
  const CORPO=[.22,.5,.74,.9,1],acesos=b=>b.postes?b.postes.filter(p=>p.on).length:4;
  function apagaPoste(w,b,de){const p=b.postes?.filter(p=>p.on);if(!p?.length)return null;const q=p[(b.turn*7+b.apagou++*3)%p.length];q.on=false;q.at=w.time;q.de=de?{x:de.x,y:de.y}:null;w.events.push({type:'posteApaga',resta:p.length-1});return q;}
  function acendePoste(w,b,n=1){const p=b.postes?.filter(p=>!p.on)||[];for(const q of p.slice(0,n)){q.on=true;q.at=w.time;q.de=null;}if(p.length)w.events.push({type:'posteAcende',n:Math.min(n,p.length)});return p.length;}
  // Outro companheiro toma o lugar do que está no campo; não gasta a vez, e cada um guarda o próprio descanso.
  function trocaPet(w,id){const b=w.battle,a=b?.ally;if(!a||b.phase!=='command'||!Pets.has(id)||a.def.id===id)return false;
    if(b.orven?.foram.some(q=>q.id===id)){w.events.push({type:'petPreso',element:Pets.PETS[id].element});return false;}
    (b.descanso||={})[a.def.id]=a.rest;const de=a.p.element;a.def=Pets.PETS[id];a.rest=b.descanso[id]||0;Object.assign(a.p,{id,element:a.def.element,trocou:w.time,born:0});w.hero.elemento=a.def.element;
    if(b.menu.level==='target'&&b.pending?.kind!=='attack'){b.menu.level='root';b.pending=null;}b.menu.pet=0;b.fx.push({kind:'petBloom',element:a.def.element,x:a.p.x,y:a.p.y,seed:b.turn+3,t:0,life:.6});w.events.push({type:'petTroca',element:a.def.element,de});return true;}

  /* ---------- Fios do esquecimento (Tecelã) ---------- */
  const ELS=['fire','water','wind','earth'],GUARDA=.35,sorte=(...k)=>{const v=Math.sin(k.reduce((a,b,i)=>a+b*[127.1,311.7,74.7][i],3.3))*43758.5453;return v-Math.floor(v);};
  const fiosDe=b=>b?.fios?.L.length||0,esquecido=(b,id)=>fiosDe(b)>0&&b.fios.esquece.includes(id);
  const embaralha=(L,s)=>L.map((v,i)=>[sorte(i,s,1.7),v]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  function tece(w,b,f){
    const n=f.fury?4:3,s=b.turn+(b.teceu=(b.teceu||0)+1)*7+(b.novelo??=Math.floor(Math.random()*900));
    b.fios={L:embaralha(ELS,s).slice(0,n).map((el,i)=>({el,nasce:w.time+i*.09,de:i,mudou:-9})),mortos:[],max:n,esquece:embaralha(['skills','joint','items','dawn'],s+3).slice(0,f.fury?2:1)};
    w.events.push({type:'fioTece',n});
  }
  // Um julgamento por ação: a sequência de golpes de um mesmo comando conta uma vez.
  function puxaFio(w,b,f,el,junto){
    const F=b.fios,a=F.L[0];
    if(a.el===el||junto){F.L.shift();F.mortos.push({...a,quebra:w.time});F.L.forEach((q,i)=>{q.de=i+1;q.mudou=w.time;});w.events.push({type:'fioRompe',element:a.el,resta:F.L.length});
      if(!F.L.length){f.stagger=.9;if(!f.cast)f.wait=Math.min(f.def.speed+1,f.wait+1);w.events.push({type:'fioAcaba'});}return;}
    const s=b.turn*3+(b.novelo||0)+(F.erros=(F.erros||0)+1)*11,antes=[...F.L];if(F.L.length<F.max)F.L.push({el:ELS.find(e=>!F.L.some(q=>q.el===e)),nasce:w.time+.2,de:F.max-1,mudou:-9});
    F.L=embaralha(F.L,s);if(F.L[0]===a&&F.L.length>1)F.L.push(F.L.shift());F.L.forEach(q=>{const i=antes.indexOf(q);if(i>=0){q.de=i;q.mudou=w.time;}});F.erro=w.time;w.events.push({type:'fioErra'});
  }

  /* ---------- Orven, o Regente Vazio ---------- */
  const TROPA=['fire','water','wind','earth'],SOBRA=.14,FRASES=['Não olhe.','Vá embora.','Por que você não luta?','…Está quente.'];
  // Tira de campo o companheiro que está nele; o próximo que restar entra. Sem mais ninguém, a Aurora luta sozinha.
  function apagaPet(w,b){
    const O=b.orven,a=b.ally;if(!a||!O)return false;const el=a.def.element;O.foram.push({el,id:a.def.id,at:w.time});(b.descanso||={})[a.def.id]=a.rest;
    w.events.push({type:'petApaga',element:el,restam:4-O.foram.length});
    const prox=TROPA.find(e=>w.equipe?.[e]&&!O.foram.some(q=>q.el===e));if(prox)poePet(w,b,a,w.equipe[prox]);
    else{O.sozinha=a;b.ally=null;a.p.hide=true;a.p.apagado=true;w.hero.elemento=null;b.bond=0;b.bonus=b.again=false;}return true;
  }
  function poePet(w,b,a,id){a.def=Pets.PETS[id];a.rest=b.descanso?.[id]||0;Object.assign(a.p,{id,element:a.def.element,trocou:w.time,born:0,hide:false,apagado:false,fairy:false,x:a.home.x,y:a.home.y});b.ally=a;w.hero.elemento=a.def.element;
    b.fx.push({kind:'petBloom',element:a.def.element,x:a.home.x,y:a.home.y,seed:b.turn+3,t:0,life:.6});}
  function devolvePet(w,b){
    const O=b.orven,q=O.foram.pop();if(!q)return false;const a=b.ally||O.sozinha;if(!a)return false;if(b.ally)(b.descanso||={})[a.def.id]=a.rest;O.sozinha=null;O.voltou={el:q.el,at:w.time};
    poePet(w,b,a,q.id);w.events.push({type:'petVolta',element:q.el,n:4-O.foram.length});return true;
  }
  const efeito={apagaPet,levaTodos(w,b){while(b.ally&&apagaPet(w,b));},
    cresce(w,b){const O=b.orven;if(O.vela<4)O.vela++;O.cresceu=w.time;devolvePet(w,b);b.bond=O.vela>=4&&b.ally?BOND.max:0;w.events.push({type:'velaCresce',n:O.vela});},
    mingua(w,b){const O=b.orven;for(let n=O.estouro?O.vela:1;n>0&&O.vela>0;n--){O.vela--;apagaPet(w,b);}O.minguou=w.time;O.estouro=false;b.bond=0;w.events.push({type:'velaMingua',n:O.vela});}};
  // Vez dele na última parte: responde ao que a Aurora fez desde a vez anterior.
  function vezDaVela(w,b,f){
    const O=b.orven,bateu=O.bateu;O.bateu=false;f.wait=1;
    if(bateu){b.banner={kicker:'Orven',text:'Deixe-me apagar!',t:0};return Boss.run('desespero',w,b,f,O.estouro?1.4:1);}
    b.banner={kicker:'Orven',text:FRASES[Math.min(O.vela,3)],t:0};return Boss.run(O.vela<2?'fraca':'lembra',w,b,f);
  }
  function cai(w,b,f){const O=b.orven;O.cair=false;O.parte=3;O.vela=0;O.bateu=false;f.cast=null;f.wait=1;f.stagger=0;f.burn=f.e.burn=0;b.guard=null;b.shield=0;b.tide=0;b.boost=0;b.banner=null;f.e.hp=f.e.chip=Math.round(f.e.maxHp*SOBRA);return Boss.run('quedaOrven',w,b,f);}
  // Os quatro, juntos, em volta de uma vela. Não é um golpe.
  function velaAct(w,b){
    const h=w.hero,a=b.ally,f=b.boss,X={sobe:1.1,voa:2,acende:3.6,luz:4.4,hit:[3.6],end:7.4},home={...b.home},perto={x:lerp(home.x,f.home.x,.5),y:lerp(home.y,f.home.y,.5)},O=b.orven;
    b.bonus=true;b.banner=null;const cues=[cue(0,()=>{cena(b,{id:'orven_vela',element:'fire',home:{...f.home},hero:home,pet:{...a.home},T:X});w.events.push({type:'velaChama'});}),
      cue(X.voa,()=>w.events.push({type:'velaVoa'})),cue(X.acende,()=>{O.acesa=w.time;w.events.push({type:'velaAcende'});})];
    return{kind:'vela',duo:true,element:'fire',strikes:[],end:X.end,cues,pose(w,t){
      if(t<X.sobe)heroAt(w,home.x,home.y,faceToward(home,f.e));
      else{const k=smooth((t-X.sobe)/1.3);heroAt(w,lerp(home.x,perto.x,k),lerp(home.y,perto.y,k),faceToward(home,f.e));}
      h.state='move';h.t=0;petIdle(b);a.p.hide=t>X.sobe;foeAt(f,f.home.x,f.home.y,unit(home.x-f.home.x,home.y-f.home.y));f.e.state='cena';f.e.clip=t<X.acende?['joelho',(t*.7)%1]:['olha',clamp((t-X.acende)/1.6)];
    },cam:t=>t<X.sobe?{...a.home,z:22,zoom:1.24,rate:4}:t<X.acende?{x:f.home.x,y:f.home.y,z:26,zoom:1.32,rate:2.6}:{x:lerp(home.x,f.home.x,.76),y:lerp(home.y,f.home.y,.76),z:34,zoom:1.44,rate:1.6},cine:()=>true,fim(){f.dead=true;f.cast=null;O.fim=true;}};
  }
  const esperaAct=(w,b)=>({kind:'wait',end:.3,strikes:[],cues:[],pose(){heroIdle(w,b);w.hero.state='move';}});

  /* ---------- Início ---------- */
  function slotOf(focus,[sx,sy]){const d=fromScreen(sx,sy);return{x:Math.round(focus.x+d.x),y:Math.round(focus.y+d.y)};}
  function knownTypes(w){
    const out=new Set(['corte','luz']);
    for(const id of Cb().knownSkills(w.hero))if(SKILL_TYPE[id])out.add(SKILL_TYPE[id]);
    const pet=w.pet&&Pets.PETS[w.pet.id].strike.type;if(TYPES[pet])out.add(pet);
    return out;
  }
  // Travas que a Aurora consegue quebrar: um tipo que ela ainda não tem vira luz (os lumes sempre servem).
  function locksFor(w,list){const ok=knownTypes(w);return list.map(type=>({type:ok.has(type)?type:'luz',broken:false}));}

  // Com o companheiro ao lado, a rodada rende mais golpes: os inimigos aguentam um pouco mais.
  const ALLY_HP=1.2;
  function makeFoe(w,e,type,home){
    const F=FOES[type],tier=w.floor?.difficulty||{},hp=Math.round(F.hp*(F.boss?tier.boss||1:tier.hp||1)*(w.pet?ALLY_HP:1));
    e.lift=F.perch||0;Object.assign(e,{hp,maxHp:hp,chip:hp,chipDelay:0,tier:1,battle:true,state:F.boss?'sleep':'walk',t:0,vx:0,vy:0,awake:true,showBar:false,dying:-1});
    return{e,type,def:F,home,from:{x:e.x,y:e.y},wait:F.first,cast:null,step:0,fury:false,dead:false,stagger:0};
  }
  function start(w,boss,opts={}){
    const def=w.room.miniboss,h=w.hero,focus={x:def.focus[0],y:def.focus[1]};
    // Quem estava pela sala não luta: some enquanto a câmera chega, sai do salão (b.away) e só volta no fim.
    for(const e of w.enemies)if(e!==boss)Object.assign(e,{awake:false,showBar:false,vx:0,vy:0,...(e.dying>=0?{}:{state:'idle',t:0})});
    const foes=[makeFoe(w,boss,boss.type,slotOf(focus,def.boss))],title=foes[0].def.name;
    let id=900;
    for(const add of def.adds||[]){
      const type=add.type||'cascudo',e={id:id++,type,boss:false,x:add.from[0],y:add.from[1],radius:FOES[type].radius,hitAt:-9,
        dir:{x:0,y:1},dealt:false,glow:0,face:{x:-1,y:0}};
      w.enemies.push(e);
      const f=makeFoe(w,e,type,slotOf(focus,add.slot));
      f.wait=add.first??f.wait;f.step=foes.filter(o=>o.type===type).length;foes.push(f); // dois iguais começam por golpes diferentes
    }
    // Inimigos iguais ganham uma letra, para o jogador saber de quem é cada vez na fila e no menu.
    for(const f of foes){const same=foes.filter(o=>o.type===f.type);f.tag=f.def.short+(same.length>1?' '+'ABCDEF'[same.indexOf(f)]:'');}
    if(opts.surprise)for(const f of foes)f.wait+=1;
    const home=slotOf(focus,def.hero);
    // Ponto que a câmera centraliza: o meio da cena, um pouco acima do chão da arena.
    const camera=slotOf(focus,def.camera||[0,-12]);
    const p=w.pet,ally=p?{p,def:Pets.PETS[p.id],home:slotOf(focus,def.pet||[def.hero[0]+48,def.hero[1]+30]),from:{x:p.x,y:p.y},rest:0}:null;
    if(p)Object.assign(p,{state:'idle',t:0,moving:false,z:0,fairy:true});
    w.battle={phase:'intro',t:0,time:0,focus,home,camera,start:{x:h.x,y:h.y},foes,boss:foes[0],ally,who:'hero',shield:0,guard:null,tide:0,again:false,bonus:false,bond:w.testBond?BOND.max:0,
      menu:{level:'root',index:0,sub:0,target:0,pet:0},boost:0,lumes:0,act:null,queue:[],fx:[],zoom:0,turn:0,
      away:null,banner:{kicker:'Mini-chefe',text:title,t:0},brace:0,react:null,freeze:0,surprise:!!opts.surprise,
      postes:def.postes?def.postes.map(([x,y])=>({x,y,on:true,at:-9})):null,apagou:0,
      orven:foes[0].def.final?{parte:1,foram:[],vela:0,bateu:false,cair:false,at:w.time}:null,
      stats:{timedHits:0,timedBlocks:0,locks:0,interrupts:0},title,pending:null};
    if(foes[0].def.final)foes[0].lista=(root.AuroraRegentMoves||require('./lab-regent-moves.js')).roteiro();
    Object.assign(h,{state:'move',t:0,running:true,moving:true,invul:0,attackBuffer:0,rollBuffer:0,skill:null,skillReleased:false,skillBuffer:null,potionBuffer:0,platform:null,air:null,mudo:0,guarda:0});
    w.projectiles=[];w.hitstop=0;w.skillBeat=null;w.dashBeat=null;w.finishBeat=null;
    w.events.push({type:'battleStart'},{type:'bossIntro',battle:true,enemy:foes[0].type});
    return w.battle;
  }
  // Começa quando a Aurora chega perto do mini-chefe adormecido (ou o acerta: ataque surpresa).
  function check(w){
    const def=w.room?.miniboss;
    if(w.battle||!def||w.room.minibossDone||w.finished)return false;
    const boss=w.enemies.find(e=>isBoss(e.type)&&e.dying<0);
    if(!boss)return false;
    const h=w.hero;
    if(['dead','sinking','jump'].includes(h.state))return false;
    if(!boss.provoked&&(h.state!=='move'||Math.hypot(h.x-boss.x,h.y-boss.y)>def.trigger))return false;
    start(w,boss,{surprise:!!boss.provoked});
    return true;
  }

  /* ---------- Comandos ---------- */
  const ROOT=['attack','skills','items','dawn'],RAIZ={attack:'attack',skill:'skills',item:'items',dawn:'dawn',joint:'joint'};
  // Comandos sem voz (Monge do Sino Mudo): b.mudos guarda quantos turnos faltam; ATE vale enquanto durar o Grande Silêncio.
  const ATE=99,rezando=b=>alive(b).some(f=>f.cast&&MOVES[f.cast.move].emudece),semVoz=(b,id)=>{const n=b?.mudos?.[id]||0;return n>0&&(n<ATE||rezando(b));};
  // Nunca fica sem o que fazer: se nada mais serve, a espada volta a responder.
  function emudece(b,list,serve){for(const r of list)if(esquecido(b,r.id)){r.ok=false;r.reason='Esquecido';r.mudo=true;}for(const r of list)if(r.ok&&semVoz(b,r.id)){r.ok=false;r.reason='Sem voz';r.mudo=true;}if(!list.some(r=>r.ok&&(serve[r.id]??true))){const r=list[0];r.ok=true;r.mudo=false;}return list;}
  function commands(w){
    const h=w.hero,known=Cb().knownSkills(h),tonics=Bag().count(w.bag,'tonic'),cheia=h.energy>=T.special.max-1e-6;
    const frascos=Object.entries(T.hero.brews).map(([id,n])=>({id,label:Bag().items[id]?.name||id,qty:Bag().count(w.bag,id),ok:!cheia,reason:'Energia cheia',info:n>=T.special.max?'Enche toda a energia':'Devolve '+n+' de energia'})).filter(i=>i.qty>0);
    const skills=known.map(id=>{const s=T.skills[id];return{id,label:s.name,cost:s.cost,type:SKILL_TYPE[id],
      target:id==='frost'?'one':'all',ok:h.energy>=s.cost-1e-6,reason:'Energia insuficiente'};});
    const a=w.battle?.ally,reach=a?.def.strike.reach;
    return{
      pet:a?[
        {id:'petStrike',label:a.def.strike.name,ok:true,hint:a.def.strike.text,target:reach==='all'?'all':'one'},
        {id:'petAid',label:a.def.aid.name,ok:!a.rest,reason:'Descansando: volta em '+a.rest+(a.rest===1?' turno':' turnos'),hint:a.def.aid.text},
        ...(w.battle.postes&&a.def.element==='fire'?[{id:'petAcende',label:'Reacender',ok:acesos(w.battle)<4,reason:'Tudo aceso',hint:'Uma chama para o campo'}]:[]),
        {id:'petWait',label:'Esperar',ok:true,hint:'Passa a vez sem agir'},
      ]:[],
      root:emudece(w.battle,[
        {id:'attack',label:'Atacar',ok:true,hint:'Dois golpes de corte'},
        {id:'skills',label:'Técnicas',ok:skills.length>0,reason:'Nenhuma técnica aprendida',hint:'Gastam energia'},
        {id:'items',label:'Itens',ok:tonics>0||frascos.length>0,reason:'Sem tônicos',hint:frascos.length?'Frascos do cinto':'Tônico: +'+T.hero.potion.heal+' de vida'},
        {id:'dawn',label:'Alvorada',ok:h.energy>=T.special.max-1e-6,reason:'Energia incompleta',hint:'Luz em todos os inimigos'},
        ...(a?[{id:'joint',label:'Golpe conjunto',ok:w.battle.bond>=BOND.max&&(w.battle.orven?.parte!==3||w.battle.orven.vela>=4),reason:Pets.JOINTS[a.def.element].name+': o Laço está em '+Math.floor(w.battle.bond)+'%',hint:Pets.JOINTS[a.def.element].name+': '+Pets.JOINTS[a.def.element].text,one:!!Pets.JOINTS[a.def.element].one}]:[]),
        ...(w.battle.orven?[{id:'wait',label:'Esperar',ok:true,hint:'Passa a vez sem agir'}]:[]),
      ],{skills:skills.some(s=>s.ok),items:tonics>0&&h.hp<h.maxHp||frascos.some(i=>i.ok)}),
      skills,
      items:[{id:'tonic',label:'Tônico',qty:tonics,ok:tonics>0&&h.hp<h.maxHp,reason:tonics?'Vida cheia':'Sem tônicos',info:'Recupera '+T.hero.potion.heal+' de vida'},...frascos],
    };
  }
  // Alvos na ordem em que aparecem na tela, da esquerda para a direita.
  function targets(b){return alive(b).sort((p,q)=>toScreen(p.e).x-toScreen(q.e).x);}
  function deny(w,b,reason){w.events.push({type:'denied',reason,battle:true});b.denied={text:reason,t:0};}

  function menuInput(w,b,input){
    const m=b.menu,c=commands(w),pet=b.who==='pet',top=pet?c.pet:c.root,key=pet?'pet':'index';
    if(input.boost&&!pet){
      const most=Math.min(LUMES.boost,b.lumes);
      b.boost=most?(b.boost+1)%(most+1):0;
      w.events.push({type:most?'battleBoost':'denied',level:b.boost,reason:'Sem lumes',battle:true});
    }
    const list=m.level==='root'?top:m.level==='skills'?c.skills:m.level==='items'?c.items:targets(b);
    const n=list.length;
    if(input.nav&&n){
      const back=['up','left'].includes(input.nav);
      if(m.level==='target'){m.target=(m.target+(back?-1:1)+n)%n;}
      else if(m.level==='root'){m[key]=(m[key]+(back?-1:1)+n)%n;}
      else m.sub=(m.sub+(back?-1:1)+n)%n;
      w.events.push({type:'battleCursor'});
    }
    if(input.back){
      if(m.level==='target')m.level=b.pending?.kind==='skill'?'skills':'root';
      else if(m.level!=='root')m.level='root';
      b.pending=m.level==='root'?null:b.pending;
      w.events.push({type:'battleBack'});
      return;
    }
    if(!input.confirm)return;
    if(m.level==='root'){
      const it=top[m[key]=Math.min(m[key],top.length-1)]; /* a lista encurta quando um companheiro some */
      if(!it.ok)return deny(w,b,it.reason);
      w.events.push({type:'battleConfirm'});
      if(it.id==='petStrike'){if(it.target==='all')return begin(w,b,{kind:'petStrike'});b.pending={kind:'petStrike'};return toTargets(b);}
      if(pet)return begin(w,b,{kind:it.id});
      if(it.id==='attack'){b.pending={kind:'attack'};return toTargets(b);}
      if(it.id==='skills'){m.level='skills';m.sub=Math.min(m.sub,c.skills.length-1);return;}
      if(it.id==='items'){m.level='items';m.sub=0;return;}
      if(it.id==='dawn')return begin(w,b,{kind:'dawn'});if(it.id==='wait')return begin(w,b,{kind:'wait'});
      if(it.id==='joint'){if(!it.one||b.orven?.parte===3)return begin(w,b,{kind:'joint'});b.pending={kind:'joint'};return toTargets(b);}
    }
    if(m.level==='skills'){
      const s=c.skills[m.sub];
      if(!s.ok)return deny(w,b,s.reason);
      w.events.push({type:'battleConfirm'});
      if(s.target==='one'){b.pending={kind:'skill',id:s.id};return toTargets(b);}
      return begin(w,b,{kind:'skill',id:s.id});
    }
    if(m.level==='items'){
      const it=c.items[m.sub];
      if(!it.ok)return deny(w,b,it.reason);
      w.events.push({type:'battleConfirm'});
      return begin(w,b,{kind:'item',id:it.id});
    }
    if(m.level==='target'){
      const f=targets(b)[m.target];
      if(!f)return;
      w.events.push({type:'battleConfirm'});
      b.lastTarget=f;
      return begin(w,b,{...b.pending,target:f});
    }
  }
  function toTargets(b){
    const list=targets(b),keep=list.indexOf(b.lastTarget);
    b.menu.level='target';b.menu.target=keep>=0?keep:Math.max(0,list.indexOf(b.boss));
  }
  // Clique ou toque no painel: escolhe o item e confirma no próximo quadro.
  function choose(w,level,index){const b=w.battle;if(!b||b.phase!=='command'||b.menu.level!==level)return false;
    if(level==='root')b.menu[b.who==='pet'?'pet':'index']=index;else if(level==='target')b.menu.target=index;else b.menu.sub=index;
    b.pendingConfirm=true;return true;}
  function hover(w,level,index){const b=w.battle;if(!b||b.phase!=='command'||b.menu.level!==level)return;
    const key=level==='root'?(b.who==='pet'?'pet':'index'):level==='target'?'target':'sub';if(b.menu[key]!==index){b.menu[key]=index;w.events.push({type:'battleCursor'});}}

  /* ---------- Ações da Aurora ---------- */
  function begin(w,b,cmd){
    if(b.who==='pet'){
      b.pending=null;b.menu.level='root';b.phase='act';
      b.act=cmd.kind==='petAid'?aidAct(w,b):cmd.kind==='petWait'?waitAct(w,b):cmd.kind==='petAcende'?acendeAct(w,b):Script.petStrike(w,b,cmd.target);
      b.act.hero=true;b.act.pet=true;b.act.t=0;return;
    }
    b.ultimo=RAIZ[cmd.kind];if(rezando(b)){(b.mudos||={})[b.ultimo]=ATE;w.events.push({type:'foeCue',id:'muted'});}
    const boost=['item','dawn','joint','wait'].includes(cmd.kind)?0:b.boost;
    b.lumes-=boost;b.boost=0;b.pending=null;b.menu.level='root';
    b.phase='act';
    b.act=cmd.kind==='attack'?attackAct(w,b,cmd.target,boost):cmd.kind==='skill'?(cmd.id==='frost'?frostAct(w,b,cmd.target,boost):spinAct(w,b,boost)):
      cmd.kind==='dawn'?dawnAct(w,b):cmd.kind==='wait'?esperaAct(w,b):cmd.kind==='joint'?(b.orven?.parte===3?velaAct(w,b):jointAct(w,b,cmd.target)):potionAct(w,b,cmd.id);
    b.act.hero=true;b.act.t=0;
  }
  function heroAt(w,x,y,face,running=false){
    const h=w.hero,d=Math.hypot(x-h.x,y-h.y);
    h.walk+=d;h.x=x;h.y=y;h.moving=d>.01;h.running=running&&h.moving;if(face)h.face=face;
  }
  function heroIdle(w,b){const h=w.hero;heroAt(w,b.home.x,b.home.y,faceToward(b.home,b.boss.dead?targets(b)[0]?.e||b.focus:b.boss.e));h.running=false;h.hop=0;h.blur=h.hide=false;}
  const cue=(at,fn)=>({at,fn,done:false});
  function strike(kind,at,data){return{kind,at,timed:false,early:false,landed:false,done:false,...data};}

  function attackAct(w,b,foe,boost){
    const h=w.hero,home=b.home,e=foe.e;
    const dir=unit(home.x-e.x,home.y-e.y),stop={x:e.x+dir.x*foe.def.approach,y:e.y+dir.y*foe.def.approach};
    const run=clamp(Math.hypot(stop.x-home.x,stop.y-home.y)/RUN,.24,.62);
    const arma=w.bag.equipment.weapon,dom=T.weapons[arma]||{},steps=[T.combo[0],T.combo[1]].map(s=>({...s,arma}));if(boost)steps.push({...T.combo[2],arma});
    const segs=[],cues=[];let t=run+.04;
    steps.forEach((step,i)=>{
      segs.push({i,step,start:t});
      cues.push(cue(t,()=>w.events.push(step.heavy?{type:'heavy',arma}:{type:'swing',combo:i,arma})),cue(t+step.windup,()=>Cb().swingFx?.(w,step,i,stop,unit(e.x-stop.x,e.y-stop.y))));
      t+=i<steps.length-1?step.chainAt+.08:step.duration;
    });
    const back=t+.04,end=back+run+.14,face=faceToward(home,e),away=faceToward(e,home);
    const forca=dom.turno||1; // armas lentas de forja: a força extra compensava a demora, que nos turnos não existe
    const strikes=segs.map(s=>strike('hit',s.start+s.step.windup+s.step.active*.5,{foes:[foe],
      type:s.i<2?'corte':'luz',breaks:(s.i<2?1:boost)+(dom.tip&&s.i===segs.length-1?1:0),power:(s.i<2?[.72,.84][s.i]:.9+.3*boost)*forca,heavy:!!s.step.heavy,lume:s.i===1,energy:10+(dom.energy||0),
      arma,dom,final:s.i===segs.length-1}));
    // Pétala que volta: um corte a mais, fraco, depois de cada acerto.
    if(dom.echo)for(const s of strikes)cues.push(cue(s.at+.2,()=>{if(foe.dead)return;damageFoe(w,b,foe,Math.max(1,Math.round(heroAttack(w)*s.power*dom.echo)),{type:'corte',quieto:true},false);armaFx(w,foe,arma,{volta:true});w.events.push({type:'petalReturn'});}));
    // Sino que ressoa: o golpe final volta duas vezes, cada vez mais baixo.
    if(dom.toll){const s=strikes[strikes.length-1];dom.toll.forEach((mult,i)=>cues.push(cue(s.at+.25*(i+1),()=>{if(foe.dead)return;damageFoe(w,b,foe,Math.max(1,Math.round(heroAttack(w)*s.power*mult)),{type:'corte',quieto:true},false);armaFx(w,foe,arma,{volta:true,toque:i+1});w.events.push({type:'tollReturn',n:i+1});})));}
    return{kind:'attack',end,strikes,cues,pose(w,t){
      if(t<run){const k=t/run;h.state='move';h.t=0;heroAt(w,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),face,true);return;}
      if(t<back){
        const seg=segs.filter(s=>t>=s.start).pop();
        heroAt(w,stop.x,stop.y,face);
        if(!seg){h.state='move';return;}
        h.state='attack';h.attackStep=seg.step;h.combo=seg.i;h.t=t-seg.start;h.attackDir=unit(e.x-stop.x,e.y-stop.y);return;
      }
      h.state='move';h.t=0;h.attackStep=null;
      if(t<back+run){const k=(t-back)/run;heroAt(w,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),away,true);return;}
      heroIdle(w,b);
    }};
  }
  // Cena pintada da técnica (strike-fx.js), presa ao relógio da ação.
  const cena=(b,data)=>b.fx.push({kind:'scene',clock:b.act,t:0,life:b.act.end+.2,...data});
  const conjura=(w,h,skill)=>{h.skillSerial=(h.skillSerial||0)+1;w.events.push({type:'skillStart',skill});};
  // Giro da Brasa: junta fogo na lâmina, corre para o meio dos inimigos, gira dentro de um anel de chamas e o
  // solta de uma vez; acerta todos (brasa).
  function spinAct(w,b,boost){
    const h=w.hero,home={...b.home},s=T.skills.whirlwind,list=alive(b);
    const c=list.reduce((a,f)=>({x:a.x+f.e.x/list.length,y:a.y+f.e.y/list.length}),{x:0,y:0});
    const dir=unit(home.x-c.x,home.y-c.y),stop={x:c.x+dir.x*30,y:c.y+dir.y*30};
    const run=clamp(Math.hypot(stop.x-home.x,stop.y-home.y)/RUN,.26,.62),go=.56,spin=go+run,solta=spin+.6,back=spin+1.02,end=back+run+.14;
    const face=faceToward(home,c),away=faceToward(c,home),aim=unit(c.x-stop.x,c.y-stop.y),X={go,spin,solta,luz:spin,hit:[solta]};
    h.energy=Math.max(0,h.energy-s.cost);
    const cues=[cue(0,()=>{conjura(w,h,'whirlwind');cena(b,{id:'giro',element:'fire',list,home,c:stop,stop,T:X});}),
      cue(go,()=>w.events.push({type:'heavy'})),cue(spin,()=>w.events.push({type:'skillRelease',skill:'whirlwind'})),
      cue(solta,()=>{b.freeze=Math.max(b.freeze,.07);w.events.push({type:'strikeBurst',element:'fire',big:true});})];
    const strikes=[strike('hit',solta,{foes:list,type:'brasa',breaks:1,extra:boost,power:1.05+.3*boost,element:'ember',cena:true,energy:0})];
    return{kind:'spin',cena:true,end,strikes,cues,pose(w,t){
      h.blur=t>=go&&t<spin;
      if(t<go){heroAt(w,home.x,home.y,face);h.state='skill';h.skill='whirlwind';h.skillReleased=false;h.t=Math.min(s.windup-.01,t*.5);h.attackDir=aim;return;}
      if(t<spin){const k=(t-go)/run;h.state='move';h.skill=null;h.t=0;heroAt(w,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),face,true);return;}
      if(t<back-.08){const v=t-spin;heroAt(w,stop.x,stop.y,face);h.state='skill';h.skill='whirlwind';h.skillReleased=true;h.t=s.windup+Math.min(v%(s.recover*.8),v<.86?9:s.recover*.78);h.attackDir=v<.86?unit(Math.cos(v*11),Math.sin(v*11)):aim;return;}
      h.state='move';h.skill=null;h.skillReleased=false;h.t=0;
      if(t<back){heroAt(w,stop.x,stop.y,face);return;}
      if(t<back+run){const k=(t-back)/run;heroAt(w,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),away,true);return;}
      heroIdle(w,b);
    },tempo:t=>t>solta-.1&&t<solta?.55:1,
    cam:t=>t<go?{...home,z:20,zoom:1.32,rate:5}:t<spin+.06?{x:h.x,y:h.y,z:18,zoom:1.18,rate:7}:t<solta-.04?{...stop,z:20,zoom:1.26,rate:4}:t<solta+.5?{...c,z:16,zoom:1.04,rate:13}:null};
  }
  // Sopro Boreal: puxa a neve para a mão, sopra a nevasca num inimigo, que fica preso no gelo até ele se
  // estilhaçar; acerta (gelo) e atrasa a vez dele.
  function frostAct(w,b,foe,boost){
    const h=w.hero,s=T.skills.frost,home={...b.home},e=foe.e,rel=.62,hit=.94,quebra=1.66,end=2.2,X={rel,hit:[hit],quebra};
    h.energy=Math.max(0,h.energy-s.cost);
    const cues=[cue(0,()=>{conjura(w,h,'frost');cena(b,{id:'sopro',element:'water',foe,list:[foe],home,T:X});}),
      cue(rel,()=>w.events.push({type:'skillRelease',skill:'frost'})),
      cue(quebra,()=>w.events.push({type:'strikeBurst',element:'water',big:true}))];
    const strikes=[strike('hit',hit,{foes:[foe],type:'gelo',breaks:1,extra:boost,power:.95+.3*boost,element:'frost',chill:true,energy:0})];
    return{kind:'frost',cena:true,end,strikes,cues,pose(w,t){
      heroAt(w,home.x,home.y,faceToward(home,e));h.attackDir=unit(e.x-h.x,e.y-h.y);
      if(t>=1.5){h.state='move';h.skill=null;h.skillReleased=false;h.t=0;return;}
      h.state='skill';h.skill='frost';h.skillReleased=t>=rel;h.t=t<rel?Math.min(s.windup-.01,t*.55):s.windup+Math.min(s.recover-.01,(t-rel)*.34);
    },cam:t=>t<rel-.04?{...home,z:22,zoom:1.32,rate:5}:t<hit?{x:(home.x+e.x)/2,y:(home.y+e.y)/2,z:22,zoom:1.1,rate:8}:t<quebra-.04?{x:e.x,y:e.y,z:foe.def.hit?.[1]??16,zoom:1.26,rate:3}:t<quebra+.36?{x:e.x,y:e.y,z:20,zoom:1.08,rate:13}:null};
  }
  // Alvorada: a carga inteira vira luz em todos os inimigos (três estouros).
  function dawnAct(w,b){
    const h=w.hero,S=T.special,end=S.charge+S.recover+.5,list=alive(b);
    h.energy=0;
    const cues=[cue(0,()=>{h.state='special';h.t=0;h.released=false;w.events.push({type:'specialStart'});}),
      cue(S.charge,()=>{h.released=true;w.fx.push({kind:'dawn',x:h.x,y:h.y,z:0,t:0});w.events.push({type:'specialRelease'});})];
    const strikes=[0,.16,.32].map((d,i)=>strike('hit',S.charge+.06+d,{foes:list,type:'luz',breaks:1,power:i<2?.8:1.15,element:'light',energy:0,heavy:i===2}));
    return{kind:'dawn',end,strikes,cues,pose(w,t){
      heroAt(w,b.home.x,b.home.y,faceToward(b.home,b.focus));
      if(t<S.charge+S.recover){h.state='special';h.t=t;h.released=t>=S.charge;}else{h.state='move';h.released=false;h.t=0;}
    }};
  }
  function potionAct(w,b,id='tonic'){
    const h=w.hero,P=T.hero.potion,brew=T.hero.brews[id]?id:null;
    Bag().remove(w.bag,id,1);
    const cues=[cue(0,()=>{h.brew=brew;w.events.push({type:'potion'});}),cue(P.healAt,()=>{
      if(brew){(root.AuroraCamp||require('../masmorra/acampamento.js')).drink(w,brew);return;}
      const before=h.hp;h.hp=Math.min(h.maxHp,h.hp+P.heal);
      w.fx.push({kind:'heal',x:h.x,y:h.y-26,value:h.hp-before,t:0});w.events.push({type:'healed'});})];
    return{kind:'potion',end:P.duration+.2,strikes:[],cues,pose(w,t){
      heroAt(w,b.home.x,b.home.y,null);
      if(t<P.duration){h.state='potion';h.t=t;}else{h.state='move';h.t=0;h.brew=null;heroIdle(w,b);}
    }};
  }

  /* ---------- Vez do companheiro ---------- */
  const sideOf=(from,to)=>toScreen({x:to.x-from.x,y:to.y-from.y}).x<0?-1:1;
  function petAt(b,x,y,face){const p=b.ally.p,d=Math.hypot(x-p.x,y-p.y);p.walk+=d;p.x=x;p.y=y;p.moving=d>.01;if(face)p.face=face;}
  function petIdle(b){const a=b.ally;if(!a)return;petAt(b,a.home.x,a.home.y,sideOf(a.home,b.boss.dead?alive(b)[0]?.e||b.focus:b.boss.e));Object.assign(a.p,{state:'idle',t:0,z:0,moving:false,blur:false,hide:false});}
  function heal(w,amount){
    const h=w.hero,before=h.hp;h.hp=Math.min(h.maxHp,h.hp+Math.round(amount));
    if(h.hp>before){w.fx.push({kind:'heal',x:h.x,y:h.y-26,value:h.hp-before,t:0});w.events.push({type:'healed'});}
  }
  function bond(w,b,n){
    if(!b.ally||b.orven?.parte===3)return;const before=b.bond;b.bond=Math.min(BOND.max,b.bond+n);
    if(before<BOND.max&&b.bond>=BOND.max)w.events.push({type:'specialReady',battle:true});
  }
  /* ---------- Golpe conjunto: a Aurora e o companheiro agem juntos, cada elemento do seu jeito ---------- */
  // Quem mora no poço fica lá dentro: ninguém para nem passa por cima da mureta.
  function dry(b,p){for(const f of alive(b))if(f.def.swims){const d=Math.hypot(p.x-f.e.x,p.y-f.e.y);if(d<56){const u=unit(p.x-f.e.x,p.y-f.e.y);p={x:f.e.x+u.x*56,y:f.e.y+u.y*56};}}return p;}
  const Script=Moves.create({strike,cue,heroAt,heroIdle,petAt,petIdle,sideOf,faceToward,fromScreen,alive,dry,unit});
  function jointAct(w,b,foe){
    const a=b.ally,J=Pets.JOINTS[a.def.element];
    b.bond=w.testBond?BOND.max:0;b.bonus=true;if(a.rest)a.rest--; // vale pela vez dos dois
    b.banner={kicker:'Golpe conjunto',text:J.name,t:0};
    const act={kind:'joint',duo:true,element:a.def.element,...Script.petJoint(w,b,foe)};
    // Com filme: os dois erguem o golpe e seguram, a faixa conta a cena, e a luta retoma com ele já caindo.
    if(root.AuroraJointFilm?.has(a.def.id)){
      const X=Moves.JOINT[a.def.element],film=act.film={hold:.8,from:Math.max(X.ready,X.hit[0]-.5),done:false},{cam,cine}=act,meio={x:(b.home.x+b.boss.e.x)/2,y:(b.home.y+b.boss.e.y)/2,z:22,zoom:1,rate:6};
      act.cam=t=>film.done?cam(t):meio;act.cine=t=>film.done?cine(t):true;
    }
    return act;
  }
  const AID={
    warmth(w){heal(w,w.hero.maxHp*.28);},
    veil(w,b){b.guard={kind:'veil',element:'fire',mult:.5,uses:1};},
    shield(w,b){b.shield=24;},
    tide(w,b){heal(w,w.hero.maxHp*.12);b.tide=2;},
    tailwind(w,b){b.again=true;},
    lumes(w,b){for(let i=0;i<2&&b.lumes<LUMES.max;i++){b.lumes++;b.fx.push({kind:'lume',x:b.ally.p.x,y:b.ally.p.y,tx:b.home.x,ty:b.home.y,t:-.12*i,life:.7});}},
    shell(w,b){b.guard={kind:'shell',element:'earth',mult:.65,uses:2};},
    spores(w){heal(w,w.hero.maxHp*.14);const h=w.hero;h.energy=Math.min(T.special.max,h.energy+25);},
  };
  function aidAct(w,b){
    const a=b.ally,el=a.def.element;
    a.rest=Pets.AID_REST+1; // o próprio turno já desconta um
    b.banner={kicker:a.def.pet,text:a.def.aid.name,t:0};
    const act=Script.petAid(w,b);
    act.cues.push(cue(.55,()=>{b.fx.push({kind:'petAura',element:el,t:0,life:.8});AID[a.def.aid.id](w,b);bond(w,b,BOND.aid);}));
    return{kind:'petAid',strikes:[],...act};
  }
  // O companheiro de fogo leva uma chama a um lampião apagado; com o Laço cheio de brasa, a dois.
  function acendeAct(w,b){const p=b.postes.find(p=>!p.on);b.banner={kicker:b.ally.def.pet,text:'Reacender',t:0};
    return{kind:'petAcende',strikes:[],end:1.3,alvo:p,cues:[cue(.42,()=>{b.fx.push({kind:'petAura',element:'fire',t:0,life:.8});w.events.push({type:'petToca',element:'fire'});}),cue(.8,()=>{acendePoste(w,b,2);bond(w,b,BOND.aid);})],pose(w,t){petIdle(b);b.ally.p.z=Math.sin(Math.PI*clamp((t-.15)/.6))*12;}};}
  function waitAct(w,b){return{kind:'petWait',end:.25,strikes:[],cues:[],pose(){petIdle(b);}};}

  /* ---------- Ações dos inimigos ---------- */
  function foeAt(f,x,y,face){const e=f.e;e.x=x;e.y=y;if(face){e.face=face;e.dir=face;}}
  function idleFoe(w,b,f){
    const e=f.e;if(f.dead)return;
    foeAt(f,f.home.x,f.home.y,unit(b.home.x-f.home.x,b.home.y-f.home.y));e.hide=false;
    if(f.erguido>0){e.lift=0;e.state='erguer';e.t=1-f.erguido/.8;return;}
    e.lift=f.def.perch||0;e.state=f.stagger>0?(f.def.boss?'stagger':'dizzy'):f.cast?MOVES[f.cast.move].hold||'casting':'idle';
  }
  // Vai até a Aurora, golpeia e volta. moves: poses depois de chegar ([estado, duração]).
  function melee(w,b,f,move,poses,speed){
    const e=f.e,home=f.home,hero=b.home,dir=unit(home.x-hero.x,home.y-hero.y);
    const stop={x:hero.x+dir.x*f.def.approach,y:hero.y+dir.y*f.def.approach};
    const go=clamp(Math.hypot(stop.x-home.x,stop.y-home.y)/speed,.28,.8),toward=unit(hero.x-home.x,hero.y-home.y);
    const stay=poses.reduce((a,p)=>a+p[1],0),end=go*2+stay+.12;
    const strikes=MOVES[move].hits.map((at,i)=>strike('block',go+at,{foe:f,damage:MOVES[move].damage[i],heavy:!!MOVES[move].heavy&&i===MOVES[move].hits.length-1}));
    return{end,strikes,cues:[],pose(w,t){
      if(t<go){const k=smooth(t/go);foeAt(f,lerp(home.x,stop.x,k),lerp(home.y,stop.y,k),toward);e.state='walk';e.t=t;return;}
      let at=go;
      for(const [state,d] of poses){if(t<at+d){foeAt(f,stop.x,stop.y,toward);e.state=state;e.t=t-at;return;}at+=d;}
      if(t<at+go){const k=smooth((t-at)/go);foeAt(f,lerp(stop.x,home.x,k),lerp(stop.y,home.y,k),toward);e.state='walk';e.t=t-at;return;}
      idleFoe(w,b,f);
    }};
  }
  const Boss=BossMoves.create({strike,cue,foeAt,idleFoe,unit,MOVES,caidos,erguer,efeito});
  // Bote da moreia: a cauda fica no poço. Ela se encolhe, lança o corpo por cima da mureta, morde e recua.
  // O lugar dela no chão nunca muda; o alcance é do desenho (LUNGE em turn-battle-art.js, no mesmo compasso).
  function lunge(w,b,f,move){
    const m=MOVES[move],home=f.home,toward=unit(b.home.x-home.x,b.home.y-home.y);
    const splash=(at,big)=>cue(at,()=>{b.fx.push({kind:'splash',x:home.x,y:home.y,seed:b.turn+at,big,well:true,t:0,life:.7});w.events.push({type:'waveHit',battle:true});});
    const strikes=m.hits.map((at,i)=>strike('block',at,{foe:f,damage:m.damage[i],heavy:!!m.heavy}));
    return{end:2.1,strikes,cues:[splash(.74,.8),splash(1.86,.6)],pose(w,t){
      foeAt(f,home.x,home.y,toward);f.e.state='bote';f.e.t=t;}};
  }
  // Jatos: do poço, cospe três bolas d'água em arco; cada uma cai sobre a Aurora no instante do golpe.
  function volley(w,b,f,move){
    const m=MOVES[move],fly=.42,h=b.home;
    const strikes=m.hits.map((at,i)=>strike('block',at,{foe:f,damage:m.damage[i],tome:i}));
    const cues=strikes.map((s,i)=>cue(s.at-fly,()=>{b.fx.push({kind:'jet',x:f.home.x,y:f.home.y,tx:h.x+[-5,6,0][i%3],ty:h.y+[4,-4,1][i%3],seed:i,t:0,life:fly+.4,hit:fly});w.events.push({type:'bolt',battle:true});}));
    const last=m.hits[m.hits.length-1];
    return{end:last+.6,strikes,cues,pose(w,t){
      foeAt(f,f.home.x,f.home.y,unit(b.home.x-f.home.x,b.home.y-f.home.y));
      const next=m.hits.map(a=>a-fly).find(a=>t<a+.16);f.e.state=t<last+.1?'spit':'idle';f.e.t=next===undefined?.2:t-next;}};
  }
  function castStart(w,b,f,move){
    const e=f.e,m=MOVES[move];
    f.cast={move,turns:m.cast,total:m.cast,locks:m.guarda?Array.from({length:(f.herdou=(f.herdou||0)+1)>4?2:1},()=>({type:'selo',broken:false})):locksFor(w,f.fury&&m.furyLocks?m.furyLocks:m.locks)};
    return{end:1.15,strikes:[],cues:[cue(.25,()=>w.events.push({type:'battleCast',move}))],pose(w,t){
      foeAt(f,f.home.x,f.home.y,unit(b.home.x-f.home.x,b.home.y-f.home.y));const prep=Boss.prep[move];if(prep){e.state='cena';e.clip=prep(t);e.lift=f.def.perch||0;}else e.state=t<1?'cast':'casting';e.t=t;}};
  }
  function castRelease(w,b,f){
    const e=f.e,move=f.cast.move,m=MOVES[move],broken=f.cast.locks.filter(l=>l.broken).length,scale=Math.max(.4,1-.2*broken)*(f.cast.nutrido?1.3:1);
    const h=w.hero,strikes=m.hits.map((at,i)=>strike('block',at,{foe:f,damage:m.damage[i],scale,heavy:i===m.hits.length-1,tome:i}));
    f.luzes=b.postes?acesos(b):0;f.fios=fiosDe(b);f.eco=f.cast.eco||0;f.toques=f.cast.toques||0;f.neve=f.cast.neve||0;f.tom=f.cast.tom||null;if(Boss.has(move)){f.cast=null;const act=Boss.run(move,w,b,f,scale);act.cues.unshift(cue(0,()=>w.events.push({type:'battleRelease',move})));return act;}
    // Os tomos caem do alto: aparecem antes do impacto e o desenho mostra a sombra crescendo.
    const cues=move==='clarao'?strikes.map((s,i)=>cue(Math.max(0,s.at-.3),()=>b.fx.push({kind:'flash',x:h.x,y:h.y,seed:i,big:s.heavy,t:0,life:.75,hit:.3}))):strikes.map((s,i)=>cue(Math.max(0,s.at-.55),()=>b.fx.push({kind:'tome',x:h.x+[-10,9,-4,3][i%4],y:h.y+[4,-6,7,-2][i%4],t:0,life:.98,hit:.55,big:s.heavy})));
    cues.unshift(cue(0,()=>w.events.push({type:'battleRelease',move})));
    f.cast=null;
    return{end:m.hits[m.hits.length-1]+.55,strikes,cues,pose(w,t){
      foeAt(f,f.home.x,f.home.y,unit(b.home.x-f.home.x,b.home.y-f.home.y));e.state=t<m.hits[m.hits.length-1]+.2?'release':'idle';e.t=t;}};
  }
  // Golpe forte do mini-chefe com filme: ele ergue o golpe, a faixa mostra o que vem, e a luta retoma do mesmo ponto.
  function withFilm(f,move,act){if(root.AuroraJointFilm?.bossFilm?.(f.type,move))act.film={id:f.type,hold:.3,from:.3,done:false};return act;}
  function foeAct(w,b,f){
    f.slowed=false;
    if(b.orven?.cair)return cai(w,b,f);if(b.orven?.parte===3)return vezDaVela(w,b,f);
    if(f.cast){b.banner={kicker:f.def.name,text:MOVES[f.cast.move].name,t:0};f.wait=f.def.speed;return withFilm(f,f.cast.move,castRelease(w,b,f));}
    const move=moveAt(b,f,f.step);
    f.step++;
    const m=MOVES[move];
    b.banner={kicker:f.def.boss?f.def.name:f.tag,text:m.cast?m.name+' · em preparo':m.name,t:0};
    if(m.cast)return castStart(w,b,f,move);
    f.wait=f.def.speed;
    if(Boss.has(move))return Boss.run(move,w,b,f);
    if(move==='pinca')return melee(w,b,f,move,[['raise',.5],['snap',.14],['raise',.14],['snap',.3]],SCUTTLE);
    if(move==='pancada')return melee(w,b,f,move,[['heave',.72],['slam',.42]],SCUTTLE);
    if(move==='bote')return lunge(w,b,f,move);
    if(move==='jatos')return volley(w,b,f,move);
    return melee(w,b,f,move,[['snap',.4]],WALK);
  }

  // Próximas ações na ordem em que vão acontecer ({who:null} é a Aurora; com ally, o companheiro). A rodada é
  // a Aurora e depois ele; aí a espera de todos desconta um, e quem chega a zero age. Não muda a batalha.
  function forecast(b,n=6){
    const out=[],sim=alive(b).map(f=>({f,wait:f.wait,cast:f.cast?.move||null,turns:f.cast?.turns??0,step:f.step}));
    const acts=s=>{
      if(s.cast){out.push({who:s.f,release:s.cast});s.cast=null;s.wait=s.f.def.speed;return;}
      const move=moveAt(b,s.f,s.step++);
      out.push({who:s.f});s.wait=s.f.def.speed;
      if(MOVES[move].cast){s.cast=move;s.turns=MOVES[move].cast;}
    };
    if(b.phase==='enemy'&&b.act?.foe&&!b.act.foe.dead){
      out.push({who:b.act.foe,release:b.act.release||null});
      for(const f of b.queue){const s=sim.find(s=>s.f===f);if(s)acts(s);}
    }
    // De onde a rodada está agora: na vez dele (ou agindo), a Aurora já jogou.
    const mine=b.ally&&(b.phase==='command'||b.phase==='act');let turn=mine&&b.who==='pet'?'pet':mine&&b.bonus?'bonus':'hero';
    while(out.length<n&&sim.length){
      if(turn==='pet'){out.push({who:null,ally:true});if(b.again)out.push({who:null});}
      else{out.push({who:null});if(b.ally&&turn!=='bonus')out.push({who:null,ally:true});}
      turn='hero';
      for(const s of sim)if((s.cast?--s.turns:--s.wait)<=0)acts(s);}
    return out.slice(0,n);
  }

  /* ---------- Golpes e defesas no tempo ---------- */
  // Aperto do botão de ação durante uma ação: marca o próximo golpe ainda aberto.
  function press(act,t){
    for(const s of act.strikes){
      if(s.done||s.timed||s.early)continue;
      const win=WINDOW[s.kind];
      if(t>s.at+win.after)continue;
      if(t>=s.at-win.before){s.timed=true;s.pressAt=t;return{result:'timed',strike:s};}
      if(t>=s.at-win.before-WINDOW.early){s.early=true;return{result:'early',strike:s};}
      return null;
    }
    return null;
  }
  // Ponto do efeito px pixels acima dos pés de e. O desenho dos efeitos já sobe `lift` (número 34,
  // rótulo 48); o resto sobe na diagonal (x e y juntos), que na tela é a vertical.
  const above=(e,lift,px)=>{const d=1.5*(px-lift);return{x:e.x-d,y:e.y-lift-d};};
  function label(w,at,text,color){w.fx.push({kind:'label',...at,text,color,t:0});}
  // Elemento do golpe: o do companheiro nos golpes dele e na arma da Aurora; as técnicas têm o próprio; a luz não tem.
  const elemento=(w,s)=>s.pet||{brasa:'fire',gelo:'water'}[s.type]||(s.arma||s.type==='corte'?Cb().elementOf?.(w):null);
  function damageFoe(w,b,f,amount,s,bonus){
    const e=f.e,h=w.hero;
    if(f.dead)return;if(w.forca>1&&!s.quieto)amount*=w.forca;
    const el=elemento(w,s),elo=el?Pets.matchup(el,f.type,Cb().ressonancia?.(w)||0):1;
    if(elo!==1){amount=Math.max(1,Math.round(amount*elo));
      f.sabido=true;
      if(b.act&&!s.quieto&&b.act.elo!==f){b.act.elo=f;label(w,above(e,48,f.def.height+36),elo>1?'Vantagem!':'Resistiu',elo>1?Pets.ELEMENTS[el].tones[4]:'#a9a3b4');if(elo>1)w.fx.push({kind:'eloForte',x:e.x,y:e.y,z:f.def.hit?.[1]??15,el,seed:b.fxSeed||1,t:0});w.events.push({type:elo>1?'eloForte':'eloFraco',elemento:el});}}
    if(f.def.boss&&!s.quieto&&fiosDe(b)){amount=Math.max(1,Math.round(amount*GUARDA));if(b.act&&!b.act.fio&&(el||s.joint)){b.act.fio=true;puxaFio(w,b,f,el,!!s.joint);}}
    // Pouca luz no campo: o golpe quase não acha corpo.
    if(b.postes&&!s.quieto){const n=acesos(b);if(n<4){amount=Math.max(1,Math.round(amount*CORPO[n]));if(n<2&&b.act&&!b.act.vazou){b.act.vazou=true;w.events.push({type:'breuVaza'});}}}
    const mv=f.cast&&MOVES[f.cast.move];
    if(mv?.bebe){if(s.type===mv.bebe){if(!s.quieto&&(f.cast.neve||0)<3){f.cast.neve=(f.cast.neve||0)+1;e.neveAt=w.time;w.events.push({type:'foeCue',id:'flameGrow'});}if(b.act&&!b.act.armored){b.act.armored=true;label(w,above(e,48,f.def.height+30),mv.warn,'#ffb45c');}return;}if(s.type===mv.apagaCom)amount=Math.round(amount*1.8);}
    // Fechado na casca: o golpe entra pela metade, e um aviso explica por quê (um por ação).
    const armor=f.cast&&MOVES[f.cast.move].atravessa!==s.type&&MOVES[f.cast.move].armor;
    if(armor){amount=Math.max(1,Math.round(amount*armor));if(b.act&&!b.act.armored){b.act.armored=true;label(w,above(e,48,f.def.height+30),MOVES[f.cast.move].warn||'Casca fechada!','#e8c8a0');}if(MOVES[f.cast.move].echo)f.cast.eco=(f.cast.eco||0)+amount;}
    // Prisma: vale a cor com que a ação começou; os golpes seguidos da mesma ação não se anulam entre si.
    const prisma=f.cast&&MOVES[f.cast.move].prisma;
    if(prisma&&!s.quieto){const de=b.act||f.cast;if(de.prisma===undefined||de===f.cast)de.prisma=f.cast.tom||null;if(de.prisma===s.type){amount=Math.max(1,Math.round(amount*prisma));if(b.act&&!b.act.armored){b.act.armored=true;label(w,above(e,48,f.def.height+30),MOVES[f.cast.move].warn,'#d8c8ff');w.events.push({type:'foeCue',id:'prismBack'});}}else if(f.cast.tom!==s.type)w.events.push({type:'foeCue',id:'prismTurn'});f.cast.tom=e.tom=s.type;e.tomAt=w.time;}
    if(f.cast&&MOVES[f.cast.move].conta&&!s.quieto){f.cast.toques=(f.cast.toques||0)+1;e.toqueAt=w.time;w.events.push({type:'foeCue',id:'count'+Math.min(5,f.cast.toques)});}
    if(f.cast&&MOVES[f.cast.move].cresce&&!MOVES[f.cast.move].bebe&&s.type==='gelo'&&!s.quieto&&(f.cast.neve||0)<3){f.cast.neve=(f.cast.neve||0)+1;e.neveAt=w.time;w.events.push({type:'foeCue',id:'snowGrow'});}
    // Herança: o elemento que vence o do guardião lembrado parte um selo por ação (o golpe conjunto, todos); o que ele vence o fortalece.
    if(mv?.guarda&&el&&!s.quieto&&b.act&&!b.act.selo){
      if(Pets.VENCE[el]===mv.guarda){b.act.selo=true;f.cede=s.joint?9:1;amount=Math.round(amount*1.5);}
      else if(Pets.VENCE[mv.guarda]===el){b.act.selo=true;f.cast.nutrido=true;e.nutriu=w.time;w.events.push({type:'foeCue',id:'heirFeed'});}
    }
    if(b.orven?.parte===3&&!s.quieto){b.orven.bateu=true;amount=Math.max(1,Math.round(amount*.5));}
    const dir=unit(e.x-h.x,e.y-h.y);
    if(s.pet&&!s.joint){const p=b.ally.p;Object.assign(dir,unit(e.x-p.x,e.y-p.y));}
    e.hp=Math.max(0,e.hp-amount);if(b.orven)segura(b,f);e.hitAt=w.time;e.showBar=true;e.chipDelay=T.enemyBar.chipDelay;f.recoil=.18;f.recoilDir=dir;
    if(!s.quieto)b.fx.push({kind:'hit',foe:f,type:s.pet==='earth'?'terra':s.pet==='wind'?'vento':s.type,crit:!!bonus,heavy:!!s.heavy,z:f.def.hit?.[1]??15,dx:f.def.hit?.[0]??-6,seed:b.fxSeed=(b.fxSeed||0)+1,t:0,life:.42});
    const n=above(e,34,(f.def.num||34)+(bonus?10:0));w.fx.push({kind:'number',x:n.x+(bonus?8:0),y:n.y-(bonus?8:0),value:amount,color:'enemy',crit:!!bonus,elo:elo>1?el:elo<1?'fraco':null,t:0});
    Cb().splatter?.(w,e.x,e.y,dir,f.def.material,bonus||s.heavy?2:1);
    w.events.push({type:'enemyHit',enemy:e.type,amount,dir,heavy:!!(s.heavy||bonus),crit:!!bonus,element:s.pet||s.type,joint:!!s.joint,arma:s.arma,ambient:!!s.quieto,battle:true});
    b.freeze=Math.max(b.freeze,bonus?.07:.05);
    if(e.hp<=0){
      f.dead=true;f.cast=null;e.dying=0;e.state='dying';
      if(!f.def.boss)w.kills[e.type]=(w.kills[e.type]||0)+1;
      w.events.push({type:'enemyDied',enemy:e.type,battle:true});
      b.freeze=Math.max(b.freeze,.09);
    }else if(f.def.boss&&!f.fury&&e.hp<=e.maxHp*f.def.furyAt){
      f.fury=true;f.step=0;b.banner={kicker:f.def.name,text:f.def.rage,t:0};
      w.events.push({type:'bossPhase',phase:2,battle:true,enemy:e.type});
    }
  }
  // Ele não cai de uma vez: cada parte da luta tem de acontecer.
  function segura(b,f){
    const e=f.e,O=b.orven,meio=Math.floor(e.maxHp*f.def.furyAt);
    if(O.parte===1&&e.hp<=meio){e.hp=meio;O.parte=2;O.at=b.time;}
    else if(O.parte===2&&e.hp<=0){e.hp=1;O.cair=true;}
    else if(O.parte===3&&e.hp<=0){e.hp=Math.round(e.maxHp*SOBRA);O.estouro=true;} // bater até o fim só o faz recomeçar
  }
  function breakLocks(w,b,f,type,count){
    if(!f.cast||f.dead||!count)return;
    for(const l of f.cast.locks){
      if(!count)break;
      if(l.broken||(l.type==='selo'?type!=='selo':type!=='any'&&l.type!==type))continue;
      l.broken=true;count--;b.stats.locks++;
      b.fx.push({kind:'lockBreak',foe:f,lock:f.cast.locks.indexOf(l),type:l.type,t:0,life:.6});
      w.events.push({type:'shellBreak',battle:true});
    }
    if(f.cast.locks.every(l=>l.broken)){
      const volta=MOVES[f.cast.move].devolve;f.cast=null;if(volta&&b.orven)devolvePet(w,b);f.wait=f.def.speed+1;f.stagger=.9;b.stats.interrupts++;
      label(w,above(f.e,48,f.def.height+18),'Interrompido!','#f1e6cc');
      b.banner={kicker:f.def.name,text:'Golpe interrompido!',t:0};
      w.events.push({type:'interrupt'});
    }
  }
  // Impacto próprio da arma no corpo do monstro.
  const armaFx=(w,f,arma,more)=>Cb().hitFx?.(w,arma,f.e,f.def.hit?.[1]??15,{dx:f.def.hit?.[0]??0,...more});
  // Dom da arma no golpe final do Atacar: a onda fere os outros, a pena devolve vida, a brasa continua queimando.
  function arder(w,b){
    for(const f of alive(b))if(f.burn>0){f.burn--;damageFoe(w,b,f,f.burnPower,{type:'brasa',quieto:true},false);armaFx(w,f,'linguaBrasa',{volta:true});f.e.burn=f.burn;w.events.push({type:'burnTick'});}
  }
  function gift(w,b,s,atk){
    const main=s.foes[0];
    if(s.dom.wave)for(const f of alive(b))if(f!==main){damageFoe(w,b,f,Math.max(1,Math.round(atk*s.power*s.dom.wave.mult)),{type:'corte',quieto:true},false);armaFx(w,f,s.arma);}
    if(s.dom.crosta)Cb().poeCrosta?.(w,s.dom.crosta);
    if(s.dom.fio){const f=alive(b).find(o=>o!==main);if(f){w.fx.push({kind:'fioLiga',x:main.e.x,y:main.e.y,tx:f.e.x,ty:f.e.y,seed:b.fxSeed||1,t:0});w.events.push({type:'fioLiga'});damageFoe(w,b,f,Math.max(1,Math.round(atk*s.power*s.dom.fio.mult)),{type:'corte',quieto:true},false);armaFx(w,f,s.arma);}}
    if(s.dom.guarda&&Cb().guardaSom?.(w,s.dom.guarda.turnos))for(const f of alive(b)){damageFoe(w,b,f,Math.max(1,Math.round(atk*s.dom.guarda.turno)),{type:'luz',quieto:true},false);armaFx(w,f,s.arma,{heavy:true});}
    if(s.dom.heal)heal(w,w.hero.maxHp*.04*s.dom.heal/3);
    if(s.dom.burn&&!main.dead){main.burn=main.e.burn=s.dom.burn.turns;main.burnPower=Math.max(1,Math.round(atk*s.dom.burn.mult));}
  }
  function land(w,b,s){
    const atk=heroAttack(w),h=w.hero;
    for(const f of s.foes){
      if(f.dead)continue;
      damageFoe(w,b,f,Math.max(1,Math.round(atk*s.power*(s.arma&&f===s.foes[0]&&Cb().arremate?.(w,f.e,s.dom?.arremata)||1))),s,false);
      const burst={ember:['blaze',.85],frost:['ice',1.15],light:['pillar',.55]}[s.element];
      if(burst&&burst[0]!=='ice'&&!s.cena&&!(s.joint&&!s.heavy))b.fx.push({kind:burst[0],foe:f,boss:f.def.boss,seed:b.fxSeed,t:0,life:burst[1]});
      if(f.cede){const n=f.cede;f.cede=0;breakLocks(w,b,f,'selo',n);}
      breakLocks(w,b,f,s.type,s.breaks);
      if(s.extra)breakLocks(w,b,f,'luz',s.extra);
      if(b.postes&&s.type==='brasa'&&!s.quieto&&b.act&&!b.act.reacendeu){b.act.reacendeu=true;acendePoste(w,b,s.joint?4:1);} // a brasa que passa pega no pavio de um lampião
      if(s.chill&&!f.dead&&!f.cast&&!(s.pet&&f.slowed)){f.slowed=true;f.wait=Math.min(f.wait+1,f.def.speed+1);f.e.chilled=2.4;label(w,above(f.e,48,f.def.height+8),'+1 turno','#b8f5ff');}
    }
    if(s.arma){armaFx(w,s.foes[0],s.arma,{heavy:s.heavy||s.final});const pv=s.dom?.pavio,m=s.foes[0];if(pv&&!m.dead&&Cb().acendePavio?.(w,m.e,pv.n))for(const f of alive(b))damageFoe(w,b,f,Math.max(1,Math.round(atk*s.power*(f===m?pv.mult:pv.perto))),{type:'brasa',quieto:true},false);if(s.final)gift(w,b,s,atk);}
    if(s.pet&&!s.joint&&!b.act.bonded){b.act.bonded=true;bond(w,b,BOND.strike);}
    if(s.energy)Cb().gainEnergy?Cb().gainEnergy(w,s.energy):(h.energy=Math.min(T.special.max,h.energy+s.energy));
    if(s.lume&&b.lumes<LUMES.max){
      const f=s.foes[0];b.lumes++;
      b.fx.push({kind:'lume',x:f.e.x,y:f.e.y,tx:b.home.x,ty:b.home.y,t:0,life:.7});
    }
  }
  function bonus(w,b,s){
    const atk=heroAttack(w);
    b.stats.timedHits++;if(!s.joint)bond(w,b,BOND.timed);
    for(const f of s.foes){if(!f.dead)damageFoe(w,b,f,Math.max(1,Math.round(atk*s.power*(s.dom?.crit?.75:.5))),s,true);}
    if(s.arma&&s.dom.crit)armaFx(w,s.foes[0],s.arma,{crit:true});
    const f=s.foes.find(x=>x.e)||s.foes[0];
    label(w,above(f.e,48,f.def.height+24),'Em cheio!','#ffe08a');
    b.fx.push({kind:'glint',x:f.e.x,y:f.e.y,z:f.def.height*.55,t:0,life:.35});
    w.events.push({type:'parry',battle:true});
    if(s.energy)Cb().gainEnergy?.(w,5);
  }
  function hurtHero(w,b,s){
    const h=w.hero,tier=w.floor?.difficulty?.turn||w.floor?.difficulty?.damage||1,def=Cb().heroStats(w).defense||0,from=s.foe.e;
    const bruto=Math.round(s.damage*tier*(s.scale||1)*(Cb().forro?.(w,s.foe.type)||1));
    let dmg=Math.max(1,bruto-Math.min(def,Math.floor(bruto*.5)));
    dmg=Cb().amortece?.(w,dmg)??dmg;if(s.timed)dmg=Math.max(1,Math.round(dmg*.5));
    if(b.guard)dmg=Math.max(1,Math.round(dmg*b.guard.mult));
    if(b.shield>0){const held=Math.min(b.shield,dmg);b.shield-=held;dmg-=held;b.fx.push({kind:'petGuard',element:'water',x:h.x,y:h.y,seed:b.turn,broke:!b.shield,t:0,life:.4});if(!dmg){shielded(w,b,s);return;}}
    h.hp=Math.max(0,h.hp-dmg);h.chipDelay=.35;
    w.fx.push({kind:'number',x:h.x,y:h.y-30,value:dmg,color:'hero',t:0});
    if(s.timed){
      b.stats.timedBlocks++;bond(w,b,BOND.timed);
      b.fx.push({kind:'ward',x:h.x,y:h.y,seed:b.stats.timedBlocks,t:0,life:.45});w.fx.push({kind:'shock',x:h.x,y:h.y,t:0,parry:true});
      label(w,above(h,48,50),'Defendido!','#ffe08a');
      w.events.push({type:'block',timed:true,heavy:!!s.heavy,battle:true});
      b.react={state:'guard',t:.3};
    }else{
      Cb().splatter?.(w,h.x,h.y,unit(h.x-from.x,h.y-from.y),'blood',.5);
      w.events.push({type:'heroHurt',damage:dmg,heavy:!!s.heavy,enemy:s.foe.e.type,battle:true});
      b.react={state:'hurt',t:.32};
    }
    if(s.foe.def.swims){if(s.tome===undefined)b.fx.push({kind:'splash',x:h.x,y:h.y,seed:b.turn+1,big:1.25,t:0,life:.7});}
    else if(s.heavy)b.fx.push({kind:'slam',x:h.x,y:h.y,seed:b.turn+1,t:0,life:.8});
    else if(s.tome===undefined)b.fx.push({kind:'dust',x:h.x,y:h.y,seed:b.turn+3,t:0,life:.6});
    b.freeze=Math.max(b.freeze,s.timed?.06:.05);
    {const r=!s.timed&&s.rouba;if(r&&b.lumes>0){b.lumes--;b.boost=Math.min(b.boost,b.lumes);w.events.push({type:'foeCue',id:'lumeGone'});}}
    if(b.act?.cala&&!s.timed&&b.ultimo){b.mudos={[b.ultimo]:3};b.calou=w.time;w.events.push({type:'foeCue',id:'muted'});}
    if(h.hp<=0)defeat(w,b,from);
  }
  // O escudo segurou o golpe inteiro.
  function shielded(w,b,s){
    const h=w.hero;if(s.timed){b.stats.timedBlocks++;bond(w,b,BOND.timed);b.react={state:'guard',t:.3};}
    label(w,above(h,48,50),'Protegida!','#b8f5ff');w.events.push({type:'block'});b.freeze=Math.max(b.freeze,.05);
  }
  function resolve(w,b,a){
    for(const s of a.strikes){
      if(s.done)continue;
      const win=WINDOW[s.kind];
      if(s.kind==='hit'){
        if(!s.landed&&a.t>=s.at){s.landed=true;land(w,b,s);}
        if(s.landed&&s.timed){s.done=true;bonus(w,b,s);}
        else if(s.landed&&(s.early||a.t>s.at+win.after))s.done=true;
      }else{
        const due=s.timed||s.early?a.t>=s.at:a.t>s.at+win.after;
        if(due){s.done=true;hurtHero(w,b,s);if(b.phase==='defeat')return;}
      }
    }
  }

  /* ---------- Turnos ---------- */
  function command(w,b,who){
    b.who=who;b.phase='command';b.menu.level='root';b.pending=null;
    if(who==='hero'&&!b.bonus&&b.mudos){const reza=rezando(b);for(const id in b.mudos)if(b.mudos[id]>=ATE?!reza:--b.mudos[id]<=0)delete b.mudos[id];}
    if(who==='pet'){b.menu.pet=0;if(b.ally.rest)b.ally.rest--;}
    else if(b.tide&&!b.bonus){b.tide--;b.fx.push({kind:'petAura',element:'water',t:0,life:.95});heal(w,w.hero.maxHp*.12);}
  }
  function endHeroTurn(w,b){
    if(b.orven?.cair){b.bonus=b.again=false;b.turn++;b.queue=[b.boss];return nextFoe(w,b);}
    if(b.ally&&alive(b).length){
      if(b.who==='hero'&&!b.bonus)return command(w,b,'pet');
      if(b.who==='pet'&&b.again){b.again=false;b.bonus=true;b.turn++;return command(w,b,'hero');}
      b.bonus=false;
    }
    b.turn++;arder(w,b);
    for(const f of alive(b)){if(f.cast)f.cast.turns--;else f.wait--;}
    b.queue=alive(b).filter(f=>f.cast?f.cast.turns<=0:f.wait<=0);
    nextFoe(w,b);
  }
  function nextFoe(w,b){
    if(!alive(b).length)return victory(w,b);
    const f=b.queue.shift();
    if(!f)return command(w,b,'hero');
    if(f.dead)return nextFoe(w,b);
    const release=f.cast?.move||null;
    b.phase='enemy';b.act=foeAct(w,b,f);{const m=MOVES[release||(f.cast?'':moveAt(b,f,f.step-1))];if(m?.apaga&&b.postes){const n=m.apaga;(b.act.cues||=[]).push(cue((b.act.strikes.at(-1)?.at??.6)+.12,()=>{for(let i=0;i<n;i++)if(!apagaPoste(w,b,f.e))break;}));}}if(MOVES[release||(f.cast?'':moveAt(b,f,f.step-1))]?.tece)(b.act.cues||=[]).push(cue(BossMoves.TIMES.retece.prende,()=>tece(w,b,f)));b.act.cam||=Boss.camera(b,f,b.act);b.act.t=0;b.act.foe=f;b.act.release=release;
  }
  function victory(w,b){
    b.phase='victory';b.t=0;b.act=null;if(b.orven){b.banner={kicker:'',text:'A vela ficou acesa',t:0};if(b.ally)petIdle(b);w.events.push({type:'orvenLembra'});return;}
    b.banner={kicker:'Vitória',text:b.title+(b.boss.def.fem?' derrotada':' derrotado'),t:0};
    if(b.ally)petIdle(b);
    w.events.push({type:'bossDown',battle:true,enemy:b.boss.e.type});
  }
  // Encerra a luta na vez da Aurora ou do companheiro (cheats.js). Orven não cai: a vela dele se acende.
  function vence(w){
    const b=w.battle;if(b?.phase!=='command')return false;
    if(b.orven){const O=b.orven;while(O.foram.length&&devolvePet(w,b));Object.assign(O,{parte:3,vela:4,cair:false,fim:true,acesa:w.time});b.boss.dead=true;}
    else for(const f of b.foes)if(!f.dead){f.dead=true;Object.assign(f.e,{hp:0,dying:0,state:'dying'});if(!f.def.boss)w.kills[f.type]=(w.kills[f.type]||0)+1;w.events.push({type:'enemyDied',enemy:f.type,battle:true});}
    for(const f of b.foes)f.cast=null;b.boost=0;b.pending=null;victory(w,b);return true;
  }
  function defeat(w,b,from){
    const h=w.hero;
    b.phase='defeat';b.t=0;b.act=null;b.react=null;
    Object.assign(h,{state:'dead',t:0,knock:unit(h.x-from.x,h.y-from.y),moving:false,running:false,skill:null});
    w.events.push({type:'heroDied'});
  }
  function finish(w,b){
    const room=w.room,boss=b.boss.e;
    room.minibossDone=true;
    room.spawns=room.spawns.filter(s=>!isBoss(s.type));
    if(room.miniboss?.gate&&room.exitLocks){room.exitLocks[room.miniboss.gate]=false;w.events.push({type:'sealOpen'});
      w.fx.push({kind:'label',x:w.hero.x,y:w.hero.y-50,text:'A passagem se abriu!',color:'#ffe08a',t:0});}
    w.enemies=[...w.enemies.filter(e=>!e.battle),...(b.away||[])];
    // Quem mora no poço deixa as moedas na beira, do lado da Aurora.
    const side=b.boss.def.swims?unit(b.home.x-boss.x,b.home.y-boss.y):{x:0,y:0};
    for(const e of b.loot||[])Cb().dropLoot?.(w,e); // o que os abatidos na última hora deixariam
    if(!b.orven)Cb().spawnLoot?.(w,boss.x+side.x*78,boss.y+side.y*78,[{id:'coin',qty:36},...(b.boss.def.prize?root.AuroraItems.fresh(w.bag,[{id:b.boss.def.prize,qty:1}]):[])],1.3);
    const h=w.hero;Object.assign(h,{state:'move',t:0,running:false,moving:false,attackStep:null,skill:null,released:false,invul:.6,hop:0,blur:false,hide:false,echo:null});
    if(b.ally){const p=b.ally.p;Object.assign(p,{fairy:true,ox:(toScreen(p).x-toScreen(h).x),oy:toScreen(h).y-toScreen(p).y+14,hx:h.x,hy:h.y,vx:0,vy:0,trail:[],still:0});}
    if(b.orven){Object.assign(room,{boss:true,cleared:true,velaAt:b.orven.acesa??w.time,velaFim:w.time});room.props.push({kind:'hallLabOrven',x:b.boss.home.x,y:b.boss.home.y,r:0,blockers:[],height:60,quem:{...boss,type:'orven',x:b.boss.home.x,y:b.boss.home.y,state:'idle',vela:b.orven.acesa??w.time,hitAt:-9,dying:-1}});if(w.progression)w.progression.phase='mastered';}
    w.battle=null;
    w.events.push({type:'battleEnd',result:'victory'});
  }

  /* ---------- Quadro a quadro ---------- */
  // Vultos de quem passa depressa: um retrato a cada 0,03 s, que some em 0,2 s (o desenho é de cada um).
  function echo(o,dt){
    if(!o)return;const list=o.echo||=[];
    for(const q of list)q.age+=dt;while(list.length&&list[0].age>.2)list.shift();
    if(!o.blur||o.hide||list.length&&list.at(-1).age<.03)return;
    list.push({age:0,x:o.x,y:o.y,z:o.z||0,hop:o.hop||0,frame:o.frame,face:o.face,state:o.state,t:o.t,walk:o.walk,moving:o.moving,running:o.running,attackStep:o.attackStep,combo:o.combo,attackDir:o.attackDir,skill:o.skill,skillReleased:o.skillReleased});
  }
  // Tira do salão quem não luta, já apagado: cada um volta ao seu posto, dormindo. Quem estava caindo termina de cair.
  function recolhe(w,b){
    const fora=w.enemies.filter(e=>!e.battle);if(!fora.length&&b.away)return;
    b.away||=[];w.enemies=w.enemies.filter(e=>e.battle);
    for(const e of fora){
      if(e.dying>=0){if(!e.burst&&!e.noLoot)(b.loot||=[]).push(e);continue;}
      const s=w.room.spawns[e.id];if(s){e.x=s.x;e.y=s.y;}
      e.chip=e.hp;e.chilled=0;b.away.push(e);
    }
  }
  function life(w,b,dt){
    if(!b.away&&b.zoom>=SOME)recolhe(w,b);
    for(const f of b.foes){
      const e=f.e;
      if(e.chipDelay>0)e.chipDelay-=dt;else e.chip=Math.max(e.hp,(e.chip??e.hp)-e.maxHp*T.enemyBar.chipSpeed*dt);
      if(f.recoil>0)f.recoil=Math.max(0,f.recoil-dt);
      if(f.stagger>0)f.stagger=Math.max(0,f.stagger-dt);
      if(f.erguido>0)f.erguido=Math.max(0,f.erguido-dt);
      if(e.chilled>0)e.chilled=Math.max(0,e.chilled-dt);
      if(e.dying>=0){
        e.dying+=dt;
        const pale=f.def.boss?1.2:T.death.pale;
        if(e.dying>=pale&&!e.burst){e.burst=true;w.fx.push({kind:'puff',x:e.x,y:e.y-10,t:0});}
      }
    }
    w.enemies=w.enemies.filter(e=>!(e.battle&&e.dying>=(isBoss(e.type)?1.6:T.death.pale+.05)));
    const h=w.hero;
    if(h.chipDelay>0)h.chipDelay-=dt;else h.chipHp=Math.max(h.hp,(h.chipHp??h.hp)-h.maxHp*1.6*dt);
    for(const f of b.fx)if(!f.clock||f.clock!==b.act)f.t+=dt; // as cenas presas a uma ação andam com ela
    if(b.ally&&!b.ally.p.fairy)b.ally.p.born=Math.min(1,b.ally.p.born+dt);
    b.fx=b.fx.filter(f=>f.t<(f.life||1));
    if(b.banner)b.banner.t+=dt;
    if(b.denied&&(b.denied.t+=dt)>1.4)b.denied=null;
  }
  function intro(w,b,dt){
    const h=w.hero,d=Math.hypot(b.home.x-b.start.x,b.home.y-b.start.y),run=clamp(d/RUN,.3,1);
    const k=smooth(b.t/run);
    // A fada voa até o lugar do companheiro, desce e se transforma nele.
    if(b.ally){const a=b.ally,p=a.p;a.fly??={ox:p.ox,oy:p.oy};
      if(p.fairy){const k=smooth(b.t/.95);petAt(b,lerp(a.from.x,a.home.x,k),lerp(a.from.y,a.home.y,k));p.time+=dt;
        p.ox=lerp(a.fly.ox,0,k)+Math.sin(k*Math.PI)*-12;p.oy=lerp(a.fly.oy,12,k)+Math.sin(k*Math.PI)*22;p.vx=0;p.trail.length=0;
        if(k>=1){p.fairy=false;p.born=0;p.face=sideOf(a.home,b.boss.e);b.fx.push({kind:'petBloom',element:a.def.element,x:p.x,y:p.y,seed:3,t:0,life:.6});w.events.push({type:'petAid',element:a.def.element});}
      }else petIdle(b);}
    if(b.t<run){heroAt(w,lerp(b.start.x,b.home.x,k),lerp(b.start.y,b.home.y,k),faceToward(h,b.home),true);h.state='move';}
    else heroIdle(w,b);
    for(const f of b.foes){
      const e=f.e;
      if(f.def.boss){foeAt(f,f.home.x,f.home.y,unit(b.home.x-f.home.x,b.home.y-f.home.y));e.state=b.t<1.15?'wake':'idle';e.t=b.t;continue;}
      const go=clamp(Math.hypot(f.home.x-f.from.x,f.home.y-f.from.y)/WALK,.3,1.1),q=smooth((b.t-.25)/go);
      foeAt(f,lerp(f.from.x,f.home.x,q),lerp(f.from.y,f.home.y,q),unit(b.home.x-e.x,b.home.y-e.y));
      e.state=q>0&&q<1?'walk':'idle';
    }
    if(b.t>=1.7){command(w,b,'hero');b.t=0;for(const f of b.foes)idleFoe(w,b,f);heroIdle(w,b);}
  }
  function step(w,input,dt){
    const b=w.battle;
    if(!b)return;
    w.events=[];
    dt=Math.min(dt,1/20);
    b.time+=dt;
    w.time+=dt;
    Cb().updateFx?.(w,dt);
    life(w,b,dt);
    const out=b.phase==='victory'&&b.t>(b.orven?3.4:1.6)||b.phase==='outro';
    b.zoom=clamp(b.zoom+(out?-dt/.7:dt/.9));
    if(b.react&&(b.react.t-=dt)<=0)b.react=null;
    if(b.brace>0)b.brace=Math.max(0,b.brace-dt);
    if(b.phase==='defeat'){
      const h=w.hero,F=T.hero.fall,before=h.t;h.t+=dt;
      if(before<F.stagger&&h.t>=F.stagger)w.events.push({type:'heroKneel'});
      if(before<F.dissolve&&h.t>=F.dissolve)w.events.push({type:'heroFade'});
      return;
    }
    if(b.freeze>0){
      b.freeze=Math.max(0,b.freeze-dt);
      if(input?.press&&b.act)pressAct(w,b);
      return;
    }
    b.t+=dt;
    if(b.phase==='intro')return intro(w,b,dt);
    if(b.phase==='command'){
      heroIdle(w,b);w.hero.state='move';petIdle(b);
      for(const f of b.foes)idleFoe(w,b,f);
      const confirm=input?.confirm||b.pendingConfirm;b.pendingConfirm=false;
      menuInput(w,b,{...input,confirm});
      return;
    }
    if(b.phase==='act'||b.phase==='enemy'){
      const a=b.act;
      if(input?.press)pressAct(w,b);
      dt*=a.tempo?.(a.t)??1;
      if(a.film&&!a.film.done)dt=Math.min(dt,Math.max(0,a.film.hold-a.t));
      else if(a.film&&a.t<a.film.from)a.t=a.film.from;
      a.t+=dt;
      for(const c of a.cues)if(!c.done&&a.t>=c.at){c.done=true;c.fn(w,b);}
      a.pose(w,a.t);
      for(const f of b.fx)if(f.clock===a)f.t=a.t;
      echo(b.ally?.p,dt);echo(w.hero,dt);
      if(a.duo);else if(a.pet){heroIdle(w,b);w.hero.state='move';}else petIdle(b);
      for(const f of b.foes)if(f!==a.foe)idleFoe(w,b,f);
      if(b.phase==='enemy'&&!a.hero){
        const h=w.hero;heroIdle(w,b);
        const react=b.react||(b.brace>0?{state:'guard'}:null);
        h.state=react?react.state:'move';h.t=react?.3-(react.t||0):0;
      }
      resolve(w,b,a);
      if(b.phase==='defeat')return;
      if(a.t>=a.end&&a.strikes.every(s=>s.done)){
        b.act=null;a.fim?.();
        if(!a.hero&&a.strikes.length&&b.guard&&--b.guard.uses<=0)b.guard=null;
        w.hero.echo=null;if(b.ally)b.ally.p.echo=null;
        if(a.hero)endHeroTurn(w,b);else nextFoe(w,b);
      }
      return;
    }
    if(b.phase==='victory'){
      heroIdle(w,b);petIdle(b);
      if(b.t>=(b.orven?3.4:1.6)){b.phase='outro';b.t=0;}
      return;
    }
    if(b.phase==='outro'&&b.zoom<=0)finish(w,b);
  }
  function pressAct(w,b){
    const a=b.act;if(!a)return;
    if(!a.hero)b.brace=.2;
    const r=press(a,a.t);
    if(r?.result==='early'){const h=w.hero;label(w,above(h,48,54),'Cedo!','#9fb6c0');w.events.push({type:'battleEarly'});}
  }

  const active=w=>!!w?.battle;
  const api={SOME,ALLY_HP,BOND,forecast,isBoss,FOES,MOVES,WINDOW,TYPES,LUMES,SKILL_TYPE,ROOT,CORPO,SOBRA,apagaPet,devolvePet,acesos,apagaPoste,acendePoste,trocaPet,tece,puxaFio,fiosDe,esquecido,start,check,step,active,vence,damageFoe,commands,targets,choose,hover,press,locksFor,fromScreen,slotOf,toScreen};
  // Sem IA no mapa: o mini-chefe só dorme. Um golpe de exploração não fere, mas acorda (ataque surpresa).
  for(const id of BOSSES)Cb().registerEnemy?.(id,{spawn(e){e.state='sleep';},update(world,e){e.state='sleep';},hit(world,e){e.provoked=true;return null;}});
  root.AuroraTurnBattle=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
