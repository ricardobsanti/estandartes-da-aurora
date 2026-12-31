/* Salão do Regente Vazio (Capítulo V, sala final): pedaços de uma casa guardados no escuro por quem esqueceu que era a dele. A luta com Orven
 * fica em turn-battle.js (b.orven) e lab-regent-moves.js; aqui, o lugar, as luzes e a saída depois que a vela se acende. */
(function(root){
  'use strict';
  const S=root.AuroraLabRooms||require('./lab-room.js'),L=root.AuroraLab||require('./lab-rules.js'),{clamp,COR}=L.kit;
  const FOCO=[410,340],EL=['earth','wind','fire','water'];
  // Uma lembrança de cada guardião: o sino, a roseira, a galhada e o gelo, na ordem dos capítulos.
  const RELIQUIAS=[[168,176],[640,150],[690,548],[150,548]],peca=(k,x,y,w,d,height,e={})=>[k,x,y,{v:0,r:0,footprint:{w,d},height,...e}],toco=(x,y,v)=>['hallLabCotos',x,y,{v,r:0,blockers:[],height:16}];
  S.SALAS.trono={roam:true,fixed:true,wallTop:126,theme:'lab',gx:11,gy:-1,doors:['w'],title:'Salão do Regente Vazio',subtitle:'Uma casa inteira, e ninguém que se lembre dela',
    ambient:'#7c7698',dark:true,breu:true,bounds:{x0:40,y0:72,x1:800,y1:640},doorAt:{w:352},lab:{lugar:'trono'},portal:[410,352],
    props:[...RELIQUIAS.map(([x,y],v)=>['hallLabReliquia',x,y,{v,r:13,height:58}]),
      peca('hallLabTrono',664,340,40,46,96),peca('hallLabLareira',410,96,84,26,84),peca('hallLabMesa',250,470,64,40,30),['hallLabCadeirinha',208,430,{r:7,height:26}],['hallLabCadeirinha',296,512,{v:1,r:9,height:36}],
      peca('hallLabPortaSo',762,250,46,12,86),peca('hallLabRelogioCorda',300,92,18,16,80),['hallLabCasaco',520,104,{r:6,height:60}],
      toco(368,120,0),toco(456,122,1),toco(620,250,2),toco(600,590,0),toco(120,300,1),toco(470,560,2),['pedestal',96,230,{record:'lab-trono'}]],
    miniboss:{focus:FOCO,trigger:128,hero:[-104,20],pet:[-58,52],boss:[88,0],camera:[-14,-4],warn:'',adds:[]},
    lights:[],spawns:[['orven',476,274]]};
  S.REGISTROS=Object.assign(S.REGISTROS||{},{'lab-trono':{id:'lab-trono',title:'Bilhete debaixo do prato',place:'Salão do Regente Vazio',
    text:'Volto antes da neve. Enquanto a vela da janela estiver acesa, é porque estou a caminho. (Embaixo, em letra de criança: eu fiquei acordada.)'}});

  const orven=w=>w.battle?.orven||null,acesa=w=>w.room.velaAt??orven(w)?.acesa??null;
  // Quanto do salão ainda se vê: cai com a coroa, volta com a vela.
  function claridade(w){const O=orven(w),a=acesa(w);if(a!=null)return clamp((w.time-a)/1.8);if(!O||O.parte<3)return O?.parte===2?.55:.8;return .14+.09*O.vela;}
  L.REGRAS.trono={
    luzes(w,out){
      const k=claridade(w),a=acesa(w),f=a==null?0:clamp((w.time-a)/2.4);out.push({x:FOCO[0],y:FOCO[1],z:4,radius:150+90*f,color:f?[190,150,110]:[104,96,150].map(v=>v*(.5+.5*k)),soft:true});
      RELIQUIAS.forEach(([x,y],i)=>out.push({x,y:y+8,z:24,radius:70*(.4+.6*k)+40*f,color:COR[EL[i]],soft:true}));
      out.push({x:640,y:340,z:30,radius:96*k,color:f?[250,206,140]:[110,96,160],soft:true},{x:410,y:112,z:10,radius:f?150*f:0,color:[250,180,110],fire:true},{x:260,y:480,z:10,radius:80*(.5*k+f*.6),color:f?[240,190,130]:[112,104,150],soft:true});
      if(f)for(const [x,y]of[[120,130],[700,140],[720,560],[120,560],[560,540]])out.push({x,y,z:10,radius:130*f,color:[220,176,126],soft:true});
    },
    // Acesa a vela, a saída se abre sozinha: não sobrou nada ali para vencer.
    update(w){const r=w.room;if(r.velaAt===undefined||w.leaving||w.hero.hp<=0)return;if(w.time-(r.velaFim??r.velaAt)>2.6)w.leaving=true;}
  };
  const api={FOCO,RELIQUIAS,EL,claridade,acesa};root.AuroraLabThrone=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
