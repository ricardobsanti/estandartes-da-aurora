(function(root){
'use strict';
const classes=[
 {name:'Espadachim',color:'#8d9fad',hair:'#b58b4b',weapon:'sword',role:'Proteção e combate próximo. Sua guarda é a primeira luz diante da escuridão.',skill:'Corte firme',path:['Cavaleiro','Guardião dos Votos','Bastião da Aurora']},
 {name:'Arqueiro',color:'#658b52',hair:'#d7bf78',weapon:'bow',role:'Precisão, alcance e mobilidade. Nenhuma trilha se perde sob seu olhar.',skill:'Flecha dupla',path:['Caçador','Atirador Rúnico','Sentinela do Horizonte']},
 {name:'Arcanista',color:'#7274ad',hair:'#d3d1bd',weapon:'staff',role:'Magia elemental e dano em área. As palavras antigas ainda guardam poder.',skill:'Pulso arcano',path:['Elementalista','Mestre das Tempestades','Arconte Celeste']},
 {name:'Acólito',color:'#c3b78d',hair:'#826149',weapon:'staff',role:'Cura e proteção. Carregue a esperança de quem já não consegue caminhar.',skill:'Luz devota',path:['Sacerdote','Hierofante','Farol Vivo']},
 {name:'Ladino',color:'#86718e',hair:'#544950',weapon:'sword',role:'Agilidade e golpes oportunos. Até a noite pode servir a um juramento.',skill:'Golpe furtivo',path:['Assassino','Dançarino das Sombras','Espectro do Crepúsculo']},
 {name:'Artífice',color:'#aa7950',hair:'#b87840',weapon:'hammer',role:'Força, engenho e fogo. Reconstrua o que o esquecimento tentou destruir.',skill:'Frasco ígneo',path:['Alquimista','Transmutador','Sábio da Primeira Chama']}
];
function requirement(level){return 40+(level-1)*25}
function gainXP(hero,amount){hero.xp+=amount;let levels=0;while(hero.xp>=requirement(hero.level)){hero.xp-=requirement(hero.level);hero.level++;hero.maxHp+=15;hero.hp=hero.maxHp;levels++}return levels}
function stats(hero){return {attack:10+hero.level*3+(hero.equipped?7:0)+(hero.evolved?9:0),range:[1,2,3].includes(hero.classId)?175:64}}
function validName(name){return /^[\p{L}\p{N} _-]{3,18}$/u.test(name.trim())}
function createHero(name,classId){return {id:Date.now().toString(36),name:name.trim(),classId,level:1,xp:0,maxHp:100,hp:100,mp:60,gold:0,potions:5,quest:0,kills:0,equipped:false,reward:false,evolved:false,x:740,y:780}}
const api={classes,requirement,gainXP,stats,validName,createHero};root.Aurora=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
