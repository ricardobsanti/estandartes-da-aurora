/* Composições por capítulo, dentro do orçamento autoral de cada sala. */
(function(root){
 'use strict';
 const D=root.AuroraDungeon||require('../masmorra/dungeon.js'),C=root.AuroraCombat||require('../masmorra/combat.js');
 const profiles={
  eco:[3,'melee'],sentinela:[3.4,'ranged'],cascudo:[4.7,'heavy'],mariposa:[2.5,'fly'],ninho:[6,'summon'],larva:[1.4,'melee'],
  espinheiro:[3.4,'melee'],caramujo:[3.2,'melee'],escudeiro:[3.8,'melee'],esporeira:[3.6,'ranged'],
  loboMusgo:[3.4,'melee'],javaliCasca:[5.8,'heavy'],sapoRibeiro:[3.6,'ranged'],vespaAmbar:[3,'fly'],tocoVivo:[4.6,'ranged'],louvaOrquidea:[4.8,'melee'],ourico:[3.2,'melee'],fagulha:[3.1,'melee'],cincerro:[3.3,'melee'],boneco:[4.6,'ranged'],apagavelas:[4.4,'ranged'],lebre:[3.8,'melee'],calado:[4.8,'melee'],sincelo:[4.2,'melee'],fiandeira:[4.6,'ranged'],novico:[4.8,'ranged'],coruja:[4.6,'fly'],badalo:[4.4,'melee'],flamula:[4.6,'fly'],estrela:[4.8,'melee'],nevoa:[5,'melee']
 };
 const rosters={archive:['eco','sentinela','cascudo','mariposa','ninho','larva'],glasshouse:['espinheiro','esporeira','mariposa','caramujo','escudeiro'],forest:['loboMusgo','javaliCasca','sapoRibeiro','vespaAmbar','tocoVivo','louvaOrquidea','ourico']};
 const counts=types=>types.reduce((out,type)=>(out[type]=(out[type]||0)+1,out),{}),key=types=>[...types].sort().join('|');
 const score=types=>types.reduce((sum,type)=>sum+(profiles[type]?.[0]||0),0),hp=types=>types.reduce((sum,type)=>sum+C.enemyTuning({type}).hp,0);
 function prepare(w){
  for(const room of w.floor.rooms.values()){
   if(room.encounterPlan)continue;const original=room.spawns.map(s=>s.type),n=original.length;
   if(!n||room.boss||room.miniboss||room.forest?.miniboss){room.encounterPlan={protected:true,original:[...original],chosen:[...original]};continue;}
   const originalCount=counts(original),budget=score(original),baseHp=hp(original),baseRoles=counts(original.map(type=>profiles[type][1]));
   const random=D.rng((w.floor.seed>>>0)^Array.from(room.id).reduce((v,c)=>(Math.imul(v,31)+c.charCodeAt(0))>>>0,991));
   // Nests belong to the Coral encounter; the lantern and light puzzles keep at least two moths.
   const pool=rosters[w.floor.id].filter(type=>type!=='ninho'||originalCount.ninho),minimum=room.id==='lantern'||room.light?{mariposa:2}:{};
   if(originalCount.ninho)minimum.ninho=originalCount.ninho;
   const maxRange=Math.max(baseRoles.ranged||0,Math.min(2,Math.ceil(n/2))),maxFly=Math.max(baseRoles.fly||0,Math.floor(n/3)),valid=[];
   function visit(types,start){
    const value=score(types);if(value>budget*1.12+1e-8)return;
    if(types.length===n){
     if(value<budget*.88-1e-8)return;const totalHp=hp(types),ct=counts(types),roles=counts(types.map(type=>profiles[type][1]));
     if(totalHp<baseHp*.78||totalHp>baseHp*1.22||Object.entries(minimum).some(([type,min])=>(ct[type]||0)<min))return;
     if((roles.ranged||0)>maxRange||(roles.fly||0)>maxFly||(roles.heavy||0)>Math.max(2,baseRoles.heavy||0))return;
     if(Object.entries(ct).some(([type,count])=>count>Math.max(2,originalCount[type]||0)))return;
     valid.push([...types]);return;
    }
    for(let i=start;i<pool.length;i++)visit([...types,pool[i]],i);
   }
   visit([],0);const alternatives=valid.filter(types=>key(types)!==key(original)),choices=alternatives.length?alternatives:valid;
   const chosen=choices.length?[...choices[Math.floor(random()*choices.length)]]:[...original],remaining=[...chosen];
   const fixed=new Map();room.spawns.forEach((spawn,i)=>{if(spawn.type==='ninho'){fixed.set(i,'ninho');remaining.splice(remaining.indexOf('ninho'),1);}});
   for(let i=remaining.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[remaining[i],remaining[j]]=[remaining[j],remaining[i]];}
   room.spawns.forEach((spawn,i)=>{spawn.type=fixed.get(i)||remaining.shift();});
   room.encounterPlan={original:[...original],chosen:room.spawns.map(s=>s.type),budget,score:score(chosen),baseHp,hp:hp(chosen),maxRange,maxFly,choices:choices.length};
  }
 }
 const api={prepare,profiles,rosters,score,hp};root.AuroraExpeditionEncounters=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
