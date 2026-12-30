(function(root){'use strict';
const items={starter:{name:'Sabre da Vigília',type:'weapon',icon:'sword',rarity:'Comum',attack:14,description:'Uma lâmina leve, feita para golpes curtos e precisos.'},blade:{name:'Lâmina de Cobre',type:'weapon',icon:'sword',rarity:'Incomum',attack:18,description:'Cobre temperado com uma centelha do santuário. +4 de ataque.'},coat:{name:'Casaco do Peregrino',type:'armor',icon:'hero',rarity:'Comum',defense:2,description:'Tecido reforçado para a estrada. Reduz o dano recebido em 2.'},charm:{name:'Selo da Brasa',type:'charm',icon:'magic',rarity:'Incomum',energy:2,description:'Uma pequena luz guardada em cobre. +2 de energia recuperada por segundo.'},tonic:{name:'Tônico da Aurora',type:'use',icon:'potion',rarity:'Comum',description:'Restaura 35 pontos de vida. Tem gosto de manhã fria.'},ore:{name:'Cobre Bruto',type:'material',icon:'ore',rarity:'Material',description:'Metal recuperado entre as pedras antigas. Guarde para os artesãos.'},sap:{name:'Seiva Clara',type:'material',icon:'leaf',rarity:'Material',description:'Seiva de raízes que cresceram perto da chama.'},ember:{name:'Fragmento de Eco',type:'material',icon:'magic',rarity:'Incomum',description:'Memória deixada por um eco dissipado. Prova de sua primeira vigília.'}};
function create(){return{slots:[{id:'blade',qty:1},{id:'coat',qty:1},{id:'charm',qty:1},{id:'tonic',qty:3},{id:'ore',qty:4},{id:'sap',qty:2},...Array(14).fill(null)],equipment:{weapon:'starter',armor:null,charm:null},gold:12}}
function count(b,id){return b.slots.reduce((n,x)=>n+(x?.id===id?x.qty:0),0)}
function add(b,id,qty=1){if(!items[id]||!Number.isInteger(qty)||qty<1)return false;const same=b.slots.find(x=>x?.id===id);if(same&&['material','use'].includes(items[id].type)){same.qty+=qty;return true}const i=b.slots.findIndex(x=>x===null);if(i<0)return false;b.slots[i]={id,qty};return true}
function remove(b,id,qty=1){if(!Number.isInteger(qty)||qty<1)return false;if(count(b,id)<qty)return false;for(let i=0;i<b.slots.length&&qty;i++){const x=b.slots[i];if(x?.id!==id)continue;const n=Math.min(qty,x.qty);x.qty-=n;qty-=n;if(!x.qty)b.slots[i]=null}return true}
function equip(b,index){const x=b.slots[index],def=x&&items[x.id];if(!def||!['weapon','armor','charm'].includes(def.type))return false;const old=b.equipment[def.type];b.equipment[def.type]=x.id;b.slots[index]=old?{id:old,qty:1}:null;return true}
function unequip(b,type){const id=b.equipment[type];if(!id||!add(b,id))return false;b.equipment[type]=null;return true}
function swap(b,a,c){if(!Number.isInteger(a)||!Number.isInteger(c)||a<0||c<0||a>=b.slots.length||c>=b.slots.length)return false;[b.slots[a],b.slots[c]]=[b.slots[c],b.slots[a]];return true}
function stats(b){return{attack:items[b.equipment.weapon]?.attack||10,defense:items[b.equipment.armor]?.defense||0,regen:5+(items[b.equipment.charm]?.energy||0)}}
function sort(b){b.slots.sort((a,c)=>!a&&!c?0:!a?1:!c?-1:items[a.id].type.localeCompare(items[c.id].type)||items[a.id].name.localeCompare(items[c.id].name))}

function recycleValue(id) {
  const item = items[id];
  if (!item || item.quest || id === 'ore' || item.type === 'use') return 0; // itens de missão (ovos) e frascos não se reciclam
  return item.rarity === 'Raro' ? 4 : item.rarity === 'Incomum' ? 2 : 1;
}
function recycle(bag, index) {
  if (!Number.isInteger(index) || index < 0 || index >= bag.slots.length) return 0;
  const slot = bag.slots[index];
  const gain = slot ? recycleValue(slot.id) : 0;
  if (!gain) return 0;
  const candidate = { ...bag, slots: bag.slots.map(item => item ? { ...item } : null) };
  if (--candidate.slots[index].qty === 0) candidate.slots[index] = null;
  if (!add(candidate, 'ore', gain)) return 0;
  bag.slots = candidate.slots;
  return gain;
}
/* Desmanche (0.64): a peça volta a ser material. `rende` vem do catálogo (masmorra/forja.js); sem ele, vale o cobre de sempre. */
function yieldOf(id) {
  const item = items[id];
  if (!item || item.quest || item.type === 'use') return [];
  if (item.rende) return item.rende;
  const ore = recycleValue(id);
  return ore ? [{ id: 'ore', qty: ore }] : [];
}
function dismantle(bag, index) {
  const slot = Number.isInteger(index) && bag.slots[index], list = slot ? yieldOf(slot.id) : [];
  if (!list.length) return null;
  const candidate = { ...bag, slots: bag.slots.map(item => item ? { ...item } : null) };
  if (--candidate.slots[index].qty === 0) candidate.slots[index] = null;
  for (const r of list) if (!add(candidate, r.id, r.qty)) return null;
  bag.slots = candidate.slots;
  return list;
}
const api={yieldOf,dismantle,recycle,recycleValue,items,create,count,add,remove,equip,unequip,swap,stats,sort};root.SanctuaryBag=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
