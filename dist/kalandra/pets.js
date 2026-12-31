/* Companheiros da Aurora (0.52): dois por elemento. Só dados, usados pelo save (campaign.js), pela
 * Ninho (home.js), pela batalha por turnos (turn-battle.js) e pela exploração (companion.js).
 *  - row: linha na folha assets/companheiros.png; of: contração com o artigo do nome;
 *  - strike: golpe do turno. reach diz o alvo e o movimento ('melee' vai até o inimigo, 'range' ataca de
 *    longe, 'all' acerta todos); power é a fração do ataque da Aurora em cada impacto; type é a trava que
 *    quebra ('any': a primeira trava inteira);
 *  - aid: apoio à Aurora. Depois de usado, volta em AID_REST turnos do companheiro;
 *  - JOINTS: golpe conjunto com a Aurora, um por elemento, quando o Laço enche;
 *  - light: cores da fada que acompanha a Aurora fora das batalhas (halo, corpo, asas, miolo). */
(function(root){
  'use strict';
  const ELEMENTS={
    fire:{name:'Fogo',icon:'flame',text:'Brasa que queima e aquece.',tones:['#6e2030','#b83a2c','#ee6b2c','#ffa53c','#ffdf7e','#fffbe0']},
    water:{name:'Água',icon:'drop',text:'Gelo e maré, no ritmo certo.',tones:['#17304f','#2f6a9c','#4fa6cf','#8fdcf0','#d2f7ff','#ffffff']},
    wind:{name:'Vento',icon:'wind',text:'Rapidez para agir primeiro.',tones:['#17403f','#2f7a6c','#56b898','#9be8c0','#dcffe6','#ffffff']},
    earth:{name:'Terra',icon:'leaf',text:'Força e proteção de pedra.',tones:['#33241f','#6a4a30','#9a7443','#cfa962','#c6dd7a','#fbf6cf']},
  };
  const AID_REST=3;
  const PETS={
    emberling:{row:0,light:['#b83a2c','#ff9a3c','#ffd27a','#fffbe0'],element:'fire',pet:'Fagulha',of:'da Fagulha',kind:'Salamandra de brasa',text:'Pequena, teimosa e sempre morna. Dorme dentro de lareiras.',
      strike:{name:'Cuspe de Brasa',text:'Brasa num inimigo',reach:'range',type:'brasa',power:[.72]},
      aid:{id:'warmth',name:'Calor do Lar',text:'Recupera 28% da vida da Aurora'}},
    fuligem:{row:1,light:['#7a2440','#e0564a','#c9a0b0','#ffe3c4'],element:'fire',pet:'Fuligem',of:'do Fuligem',kind:'Corvo de carvão',text:'Guarda uma brasa acesa em cada pena e desconfia de estranhos.',
      strike:{name:'Revoada de Cinzas',text:'Brasa em todos os inimigos',reach:'all',type:'brasa',power:[.42]},
      aid:{id:'veil',name:'Véu de Fuligem',text:'O próximo ataque inimigo causa metade do dano'}},
    nivea:{row:2,light:['#2f6a9c','#8fdcf0','#e4fbff','#ffffff'],element:'water',pet:'Nívea',of:'da Nívea',kind:'Raposa de gelo',text:'Anda sem deixar pegadas e congela o que morde.',
      strike:{name:'Mordida Gélida',text:'Gelo num inimigo: atrasa a vez dele',reach:'melee',type:'gelo',power:[.5],chill:true},
      aid:{id:'shield',name:'Escudo de Geada',text:'Um escudo que absorve 24 de dano'}},
    espira:{row:3,light:['#2a6f7c','#5fc9bd','#f0b8d8','#fdf4e4'],element:'water',pet:'Espira',of:'do Espira',kind:'Náutilo das marés',text:'Carrega na concha o som de um mar que ninguém mais ouve.',
      strike:{name:'Jato de Maré',text:'Dois jatos de gelo num inimigo',reach:'range',type:'gelo',power:[.36,.36]},
      aid:{id:'tide',name:'Maré Mansa',text:'Recupera 12% da vida agora e nos 2 turnos seguintes'}},
    brisa:{row:4,light:['#2f7a6c','#7be0b4','#dcffe6','#ffffff'],element:'wind',pet:'Brisa',of:'da Brisa',kind:'Arraia dos ventos',text:'Nada no ar como se fosse água e nunca pousa por completo.',
      strike:{name:'Rasante Cortante',text:'Dois cortes num inimigo',reach:'melee',type:'corte',power:[.32,.36]},
      aid:{id:'tailwind',name:'Vento a Favor',text:'A Aurora age de novo antes dos inimigos'}},
    rajada:{row:5,light:['#7a6a3a','#e8dca0','#bff2da','#ffffff'],element:'wind',pet:'Rajada',of:'da Rajada',kind:'Lebre galhada',text:'Corre à frente da própria sombra. O cachecol foi presente.',
      strike:{name:'Coice Galhado',text:'Um corte forte num inimigo',reach:'melee',type:'corte',power:[.68]},
      aid:{id:'lumes',name:'Faro de Luz',text:'Encontra 2 lumes para a Aurora'}},
    seixo:{row:6,light:['#6a4a30','#e0aa58','#f4e2b4','#fffbe6'],element:'earth',pet:'Seixo',of:'do Seixo',kind:'Tatu de pedra',text:'Parece uma pedra. Quando a pedra rola, é tarde demais.',
      strike:{name:'Rolagem',text:'Impacto que quebra qualquer trava',reach:'melee',type:'any',power:[.66]},
      aid:{id:'shell',name:'Carapaça',text:'Os 2 próximos ataques causam 35% menos dano'}},
    musgo:{row:7,light:['#3f6a2c','#a6d95c','#ffb48a','#fbffd8'],element:'earth',pet:'Musgo',of:'do Musgo',kind:'Sapo cogumelo',text:'Paciente. Um jardim inteiro cresce nas costas dele.',
      strike:{name:'Semente de Pedra',text:'Quebra qualquer trava e rende energia',reach:'range',type:'any',power:[.5],energy:8},
      aid:{id:'spores',name:'Esporos Mansos',text:'Recupera 14% da vida e 25 de energia'}},
  };
  for(const [id,p] of Object.entries(PETS))p.id=id;
  const JOINTS={
    fire:{name:'Ciclone de Brasa',text:'brasa em todos, três vezes'},
    water:{name:'Maré Glacial',text:'gelo em todos e atrasa a vez deles'},
    wind:{name:'Dança do Vendaval',text:'cinco cortes num inimigo',one:true},
    earth:{name:'Abalo da Montanha',text:'pedras em todos e enfraquece o próximo ataque'},
  };
  /* Roda dos elementos (0.64): água apaga o fogo, fogo devora o vento, vento desgasta a terra, terra bebe a água.
   * A arma da Aurora toma o elemento do companheiro da expedição; o golpe forte fere FORTE vezes, o fraco FRACO.
   * `ressoa` (Miolo de Gema, talismãs afinados) aumenta só a vantagem. */
  const VENCE={water:'fire',fire:'wind',wind:'earth',earth:'water'},FORTE=1.35,FRACO=.75;
  const DE=Object.fromEntries(Object.entries({
    fire:'mariposa fagulha flamula estrela fornalha escudeiro',
    water:'cascudo ninho larva sapoRibeiro moreia caracol sineiro nevoa apagavelas cervalAntigo',
    wind:'eco esporeira vespaAmbar cincerro coruja novico ceifeira urutau boneco lebre sincelo carneiro guardia acendedor', // neve e geada andam com o vento do norte: a brasa as derrete
    earth:'sentinela vigia espinheiro caramujo loboMusgo javaliCasca tocoVivo ourico louvaOrquidea guardiaoPonte calado fiandeira badalo ermitao cavaleiro regente aranha monge mariposaoca carregador',
  }).flatMap(([e,l])=>l.split(' ').map(t=>[t,e])));
  const foeElement=type=>DE[type]||null;
  const perde=e=>Object.keys(VENCE).find(k=>VENCE[k]===e)||null;
  function matchup(golpe,type,ressoa=0){const alvo=foeElement(type);if(!golpe||!alvo)return 1;return VENCE[golpe]===alvo?FORTE+ressoa:VENCE[alvo]===golpe?FRACO:1;}
  const has=id=>typeof id==='string'&&Object.hasOwn(PETS,id);
  const api={VENCE,FORTE,FRACO,foeElement,perde,matchup,ELEMENTS,PETS,JOINTS,AID_REST,has,ofElement:e=>Object.values(PETS).filter(p=>p.element===e)};
  root.AuroraPets=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
