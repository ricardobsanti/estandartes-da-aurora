/* Arte do Quarto sem Fundo (lab-bedroom.js): azul de giz, madeira clara e estrelas douradas de papel. O quarto se partiu em quatro pedaços; o
 * papel de parede se desmancha antes de chegar ao chão e os brinquedos boiam devagar no escuro. */
(function(root){
  'use strict';
  const Lab=root.AuroraLabArt,A=root.AuroraLabBedroom,S=root.AuroraLabRooms,Hall=root.AuroraHall,Art=root.AuroraTurnBattleArt,M=root.AuroraRoomModel,Cia=root.AuroraCompanionArt,K=Lab.kit,{Mec,EP}=K,{cubo,ripa,LATAO}=root.AuroraLabArenaArt,{clamp,ramp,ease,css,tela,glow,mundo,elipse,torno,peca,smooth,sinal,P,R,F,TAU,h,dot,D,EL,FUNDO,FERRO,GELO,TERRA}=K;
  const GIZ=ramp('0c111c 1c2638 32415a 4e6280 7488a8 a8b8d0'),TABUA=ramp('17131a 33291f 54463a 7c6a58 a8927a d0bca0'.replace('33291f ','342a2c ')),LUA=ramp('4a4a5c 8088a0 b4bccc dce0ec f8f8ff'),ROSA=ramp('1e1220 3c2438 643c54 905c70 bc8890 e4bcb8'),OURO=ramp('2c1e18 5c4024 947034 c8a04c f0d080 fff4c4'),SOMBRA=ramp('030308 0b0a18 191630 322a58 6050a0 b8a4f0'),PO=ramp('14141e 2a2c3a 484c5e 6c7084 989cac ccccd4');
  const tom=(r,v)=>r[clamp(F(v),0,5)],px=(z,x,y,c)=>{z.fillStyle=css(c);z.fillRect(x,y,1,1);},lab=()=>{const w=mundo();return w?.room?.lab?.lugar==='quarto'?w.room.lab:null;};

  /* ---------- Chão ---------- */
  // Assoalho partido: cada tábua acaba onde quis quebrar.
  const dentroDe=(x,y)=>{let m=-99,n=-1;A.ILHAS.forEach(([a,b,c,d],i)=>{const k=F(y/13),q=F(x/20),e=5*(h(k,i,3)-.35),f=5*(h(q,i,4)-.35),v=Math.min(a<=40?99:x-a-e+3,c>=800?99:c-e+4-x,b<=72?99:y-b-f+3,d-f+4-y);if(v>m){m=v;n=i;}});return[m,n];};
  const estrela=(x,y,r)=>{const a=Math.atan2(y,x)+Math.PI/2,d=Math.hypot(x,y),k=Math.abs(((a/TAU*5)%1+1)%1-.5)*2;return d<r*(.42+.58*k);};
  function tapetinho(x,y,e){ // tapete redondo de crochê da ilha do sul e a passadeira de estrelas da cama
    const d=Math.hypot(x-430,y-536);if(d<38){const k=F(d/6);return d%6<1?ROSA[0]:tom([ROSA,GIZ,TABUA][k%3],2.2+Math.sin(Math.atan2(y-536,x-430)*(6+k*5))*.7+e*.5);}
    if(x>344&&x<440&&y>116&&y<158){const b=Math.min(x-344,440-x,y-116,158-y);if(b<1.4)return GIZ[0];if(b<4)return OURO[2];const u=((x-344)%24)-12,v=((y-116)%21)-10.5;return estrela(u,v,6)?OURO[3]:tom(GIZ,1.7+(smooth(x,y,9,3)-.5)*1.5+((F(x)+F(y))&1)*.4+e*.5);}
    return null;}
  function tone(x,y,e){
    const [m,n]=dentroDe(x,y);
    if(m>0){const c=tapetinho(x,y,e);if(c&&m>3)return c;const k=F(y/13),f=y-k*13,s=F((x+h(k,n)*90)/74),jj=(x+h(k,n)*90)-s*74;if(f<1||jj<1)return TABUA[0];if(m<2)return TABUA[4];const risco=smooth(x*.35,y*3.2,7,k+n*9);if(h(s,k,n)>.93&&m<30)return FUNDO[F(e*3)];
      return tom(TABUA,1+h(s,k,5)*1.2+(risco-.5)*1.7+e*.6+(f<2.4?.6:0)+(smooth(x,y,40,3)-.5)*1);}
    for(let z=1;z<44;z+=1.5){const [q,i]=dentroDe(x-1.5*z,y-1.5*z);if(q>0){const X=x-1.5*z,Y=y-1.5*z,frente=dentroDe(X+4,Y)[0]>0,k=1-z/44,t=F(frente?X/16:Y/13);if(z<3)return TABUA[3];if(z<9)return tom(TABUA,(frente?2.2:1.4)+h(t,i)*.8);if(z<12)return TABUA[0];const cai=10+30*h(t,i,frente?1:2)**1.6;if(z>cai)continue;const viga=(((frente?X:Y)%16)+16)%16;return viga<5?tom(TABUA,k*2.6+(viga<1.5?.8:0)):z<18+8*h(F(x/3),7)?tom(GIZ,k*2+e):FUNDO[1];}}
    return FUNDO[clamp(F(smooth(x,y,86,6)*2.3+e*.8),0,3)];
  }
  function floor(g,o,room){for(let i=0;i<90;i++){const q0=A.ILHAS[i%4],x=q0[0]+12+h(i,71)*(q0[2]-q0[0]-24),y=q0[1]+12+h(i,72)*(q0[3]-q0[1]-24),q=P(o,x,y),k=h(i,73);if(A.NOS.some(([a,b])=>Math.hypot(a-x,b-y)<30))continue;
      if(k<.35){const c=['#c8a04c','#905c70','#7488a8'][i%3];for(let v=0;v<8;v++)dot(g,q.x+v-4,q.y+Math.sin(v*.9+i)*1.4,c,2,1);} // giz de cera
      else if(k<.6){for(let j=-3;j<=3;j++)for(let u=-6;u<=6;u++)dot(g,q.x+u+j,q.y+j+(u>>1)*.4,css(Math.abs(u)>5||Math.abs(j)>2?LUA[1]:((u*3+j*5+i)%7===0?GIZ[3]:LUA[2])));} // folha desenhada
      else if(k<.8){elipse(g,q.x,q.y,2.4,2,css(k<.7?ROSA[3]:GIZ[4]));dot(g,q.x-1,q.y-1,'#ffffff');}
      else for(let v=0;v<5;v++)dot(g,q.x+(h(i,v)-.5)*16,q.y+(h(i,v+9)-.5)*7,css(TABUA[4]),2,1);}}

  /* ---------- Paredes ---------- */
  const ilhaPerto=(u,s0)=>{const q=(s0===7?M.BASE.x0:M.BASE.y0)+u*1.5;return A.ILHAS.some(([a,b,c,d])=>s0===7?b<=72&&q>a-8&&q<c+8:a<=40&&q>b-8&&q<d+8);};
  function muro({u,v,m,d,i,longe,s0,T}){
    const tem=ilhaPerto(u,s0),rasga=tem?-1:26+(smooth(u,3,34,s0)-.2)*62+(smooth(u,9,7,s0)-.5)*20;if(v<rasga){return v>rasga-3?LUA[1]:v>rasga-9&&h(F(u/9),s0)>.5?GIZ[1]:FUNDO[smooth(u,v,20,3)>.55?1:0];} // o papel acaba no nada
    if(v>T-5)return TABUA[v>T-2?2:4];if(v>T-8)return GIZ[0];
    if(tem&&v<20){if(v>17)return TABUA[4];if(v<2)return TABUA[1];const a=u%18;return a<1.2?TABUA[0]:a<2.6?TABUA[4]:tom(TABUA,2+(smooth(u*2,v*.5,6,s0)-.5)*1.6);}
    if(longe&&i%3===0&&d<34&&v>34&&v<T-10){const w=30,b=v-36,H=T-50;if(d>w||b<1||b>H)return TABUA[m<0||b>H?4:2];if(d>w-3||b<4||b>H-3)return TABUA[3];if(Math.abs(m)<1.3||Math.abs(b-H*.52)<1.3)return TABUA[m<0?4:3];const L=Math.hypot(m-9,b-H*.68);if(L<11)return LUA[clamp(F(3.4-(smooth(m+60,b,5,2)>.62?1:0)+(m-9<0?.5:-.5)),1,4)];return h(F(m),F(b),3)>.985?LUA[3]:tom(GIZ,.9+(1-L/70)*1.6+(smooth(u,v,16,2)-.5));} // janela com a lua
    if(longe&&i%3===1){for(const [a,b,w,H,k]of[[-22,62,13,10,0],[8,74,11,13,1],[24,50,10,8,2]]){const x=m-a,y=v-b;if(Math.abs(x)<w&&Math.abs(y)<H){if(Math.abs(x)>w-1||Math.abs(y)>H-1)return LUA[1];if(y>H-3&&Math.abs(x)<1.2)return ROSA[4];
        if(k===0){if(Math.abs(y+4)<1)return GIZ[3];if(Math.hypot(x+5,y-2)<2.4||Math.hypot(x-4,y)<1.8||Math.abs(x+5)<1&&y<0&&y>-5||Math.abs(x-4)<.9&&y<-1&&y>-5)return ROSA[3];} // dois bonecos de mãos dadas
        if(k===1){if(Math.hypot(x,y-4)<3.4)return OURO[3];if(Math.abs(x)<1.4&&y<0&&y>-9)return GIZ[3];}if(k===2&&Math.abs(y-Math.sin(x*.9)*2)<1)return GIZ[4];return LUA[2];}}}
    const e=((u&1)*2+(v&1)*3)%4/4,x=((u+(F(v/22)&1)*13)%26)-13,y=(v%22)-11;if(estrela(x,-y,h(F(u/26),F(v/22),s0)>.4?4:2.4))return h(F(u/26),F(v/22),s0+1)>.7?OURO[1]:OURO[2];
    const bolor=smooth(u,v,26,s0+4);return tom(GIZ,1.35+(u%26<13?.35:0)+(bolor-.5)*1.3+e*.5-(v>T*.8?.5:0));
  }

  /* ---------- Passagens ---------- */
  // Fita com espessura ao longo de uma linha: cor(s, t) devolve a cor de cima (ou nada, onde há vão) e lado(k) a da borda que desce.
  const prontas=new Map(),O0={x:0,y:0};
  function fita(chave,L,larg,cor,alt,lado){
    let q=prontas.get(chave);if(q)return q;const seg=[],ac=[0];for(let i=1;i<L.length;i++){const l=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);seg.push([...L[i-1],...L[i],l]);ac.push(ac[i-1]+l);}
    const em=(x,y)=>{let b=null;seg.forEach(([a,c,e,f,l],i)=>{const u=clamp(((x-a)*(e-a)+(y-c)*(f-c))/(l*l)),dx=x-a-u*(e-a),dy=y-c-u*(f-c),d=Math.hypot(dx,dy);if(!b||d<b.d)b={d,s:ac[i]+u*l,t:Math.sign((e-a)*dy-(f-c)*dx)*d};});return b.d<=larg&&b.s>0&&b.s<ac.at(-1)?cor(b.s,b.t,ac.at(-1),x,y):null;};
    const C=L.map(([x,y])=>P(O0,x,y)),x0=R(Math.min(...C.map(c=>c.x)))-34,y0=R(Math.min(...C.map(c=>c.y)))-26,c=tela(R(Math.max(...C.map(c=>c.x)))-x0+34,R(Math.max(...C.map(c=>c.y)))-y0+30+alt),z=c.getContext('2d');
    for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){const sx=i+x0+.5,sy=j+y0+.5,x=(sx+2*sy)*.75,y=(2*sy-sx)*.75,k=em(x,y);if(k){px(z,i,j,k);continue;}for(let v=1;v<=alt;v++){const w=em(x-1.5*v,y-1.5*v);if(w){const l=lado(v,w,i,j);if(l)px(z,i,j,l);break;}}}
    q={c,x0,y0,L,total:ac.at(-1)};prontas.set(chave,q);return q;}
  const paradas=(s,n,total)=>{const l=total/n,i=F(s/l);return[i,s-(i+.5)*l];};
  const FEITIO={
    tapete:L=>fita('tapete'+L[0],L,17,(s,t,T,x,y)=>{const b=Math.min(17-Math.abs(t),s,T-s);if(s<6||s>T-6)return F(t/1.6)&1?OURO[3]:null;if(b<1.2)return ROSA[0];if(b<3.4)return OURO[(F(s/4)&1)+2];const u=((s-6)%26)-13;return estrela(u,t,6.5)?OURO[4]:Math.abs(Math.abs(u)+Math.abs(t)*1.2-13)<1.2?OURO[2]:tom(ROSA,2+(smooth(x,y,8,3)-.5)*1.6+((F(x)+F(y))&1)*.5);},3,v=>v>2?ROSA[0]:ROSA[1]),
    armario:L=>fita('armario'+L[0],[L[0],L[L.length-1]],18,(s,t,T,x,y)=>{const b=Math.min(18-Math.abs(t),s,T-s);if(b<1)return TABUA[0];if(b<4)return tom(TABUA,3.7+(smooth(s*.4,t*3,5,2)-.5));if(Math.abs(t)<.9)return TABUA[0];const u=(s-4)%((T-8)/3),a=Math.abs(Math.abs(t)-7.5),q=Math.min(u,(T-8)/3-u);if(q<5||a>5)return tom(TABUA,2.7+(smooth(s*.4,t*3,6,4)-.5)*1.6);if(q<6||a>4.2)return TABUA[t<0?1:4];if(Math.abs(Math.abs(t)-3)<1.2&&Math.abs(s-T*.5)<5)return LATAO[4];return estrela(q-14,Math.abs(t)-7.5,4)?OURO[3]:tom(GIZ,2.4+(smooth(x,y,7,3)-.5)*1.4);},13,(v,w,i)=>v===1?TABUA[4]:v>11?TABUA[0]:tom(TABUA,1.7+(smooth(i*.6,v*2,6,2)-.5)*1.8)),
    degraus:L=>fita('degraus'+L[0],L,17,(s,t,T,x,y)=>{const [i,u]=paradas(s,6,T),l=T/12,r=l-1.6-h(i,4)*1.6,a=Math.abs(u)/r,b=Math.abs(t)/(15.5-h(i,5)*3),d=Math.max(a,b,(a+b)*.62);if(d>1)return null;return d>.93?TERRA[5]:tom(TERRA,2.1+h(i,6)*.9+(smooth(x,y,9,i)-.5)*1.9);},22,(v,w,i,j)=>v>10+h(F(i/4),3)*12?null:tom(TERRA,2.6-v*.13+(h(i>>1,j>>1)-.5))),
    gelo:L=>fita('gelo'+L[0],L,18,(s,t,T,x,y)=>{if(Math.abs(t)>15+(smooth(s,t>0?9:2,9,6)-.5)*7)return null;const r=Math.abs(Math.sin(x*.09+Math.sin(y*.07)*2)+Math.sin(y*.11-x*.04)*.9);return r<.05?GELO[5]:r<.13?GELO[1]:Math.abs(t)>13?GELO[4]:tom(GELO,1.5+smooth(x,y,18,4)*2.4);},24,(v,w,i)=>v<3?GELO[4]:v<5+19*h(F(i/3),8)**2?tom(GELO,3.4-v*.12+(i%3?0:1)):null),
    luas:L=>fita('luas'+L[0],L,17,(s,t,T,x,y)=>{const [i,u]=paradas(s,5,T),d=Math.hypot(u,t);if(d>14.6)return null;if(d>13.2)return OURO[2];if(d>12)return OURO[4];const c=Math.hypot(u-3,t+3)<5||Math.hypot(u+5,t-5)<3;return c?OURO[3]:tom(OURO,4.2+(smooth(x,y,8,i)-.5)*1.5);},5,v=>v>4?OURO[0]:OURO[1]),
    estrelas:L=>fita('estrelas'+L[0],L,18,(s,t,T,x,y)=>{const [i,u]=paradas(s,5,T),a=.6*i,X=u*Math.cos(a)-t*Math.sin(a),Y=u*Math.sin(a)+t*Math.cos(a);if(!estrela(X,Y,19))return null;return estrela(X,Y,15.6)?tom(i%2?GIZ:OURO,3+(smooth(x,y*3,6,i)-.5)*1.4):(i%2?GIZ:OURO)[5];},5,v=>v>4?GIZ[0]:TABUA[1])};
  const RAIZ=[];
  function passagem(g,o,c,i,t,w){
    if(!c.tipo){const r=RAIZ[i];if(r){Object.assign(r,{estado:'semente',k:0});K.raiz(g,o,r,t,w);}return;}const L=A.TRAVESSIAS[i].L,z=P(o,0,0);if(c.tipo==='raiz'){const r=RAIZ[i]||(RAIZ[i]={id:A.TRAVESSIAS[i].id,L});Object.assign(r,{estado:c.queima?'queima':'viva',k:c.k,quente:c.quente||0});K.raiz(g,o,r,t,w);return;}
    const q=FEITIO[c.tipo](L),k=ease(clamp(c.k)),dura=A.TIPOS[c.tipo].dura,treme=dura&&c.t<2.6?R(Math.sin(t*44)*(1+(2.6-c.t)*.4)):0,fim=dura?clamp(c.t/.5):1;let dy=0;
    if(c.tipo==='armario')dy=-46*(1-k)*(1-k);else if(c.tipo==='estrelas'||c.tipo==='luas')dy=-60*(1-k)+Math.sin(t*1.7+i)*1.4;else if(c.tipo==='tapete')dy=Math.sin(t*2.2)*1.6+16*(1-k);else dy=34*(1-k);
    const X=z.x+q.x0+treme,Y=z.y+q.y0+R(dy);
    if(c.tipo==='estrelas'||c.tipo==='luas')for(let n=0;n<5;n++){const s=(n+.5)/5,a=L.length-1,u=s*a,j=Math.min(a-1,F(u)),f=u-j,p=P(o,L[j][0]+(L[j+1][0]-L[j][0])*f,L[j][1]+(L[j+1][1]-L[j][1])*f);g.globalAlpha=.55*fim;for(let v=8;v<150;v+=2)dot(g,p.x+Math.sin(t*1.3+n+v*.02)*(v*.02),p.y+dy-v,css(v%8?LUA[1]:LUA[3]),1,1);g.globalAlpha=1;if(c.tipo==='luas')glow(g,p.x,p.y+dy,30,'#ffcf78',.36*k*fim);}
    const DES={gelo:['gelo','agua'],degraus:['terra','terra'],luas:['ouro','ouro'],estrelas:['ouro','ouro']}[c.tipo];
    if(DES&&k<1&&fim>=1)Mec.desfaz(g,q.c,X,Y,1-k,DES[0]);else if(DES&&fim<1)Mec.desfaz(g,q.c,X,Y+R((1-fim)**2*14),1-fim,DES[1]);else{g.globalAlpha=Math.min(1,k*1.4)*fim;g.drawImage(q.c,X,Y);g.globalAlpha=1;}
    const no=u=>{const s=clamp(u)*(L.length-1),j=Math.min(L.length-2,F(s)),f=s-j;return P(o,L[j][0]+(L[j+1][0]-L[j][0])*f,L[j][1]+(L[j+1][1]-L[j][1])*f);};
    const v=w.time-c.at;if(v<1.5)for(let n=0;n<8;n++){const p=no((n+.5)/8),u=v/1.1-h(n)*.3,e=n%2?1:-1,x=p.x+e*(10+6*h(n,2)),y=p.y+e*4;if(c.tipo==='gelo'){if(n%2)Mec.em(g,'brota'+(n>>1)%2,Math.min(.42,Math.min(u,1-u)*1.3),x,y-2,{flip:e<0});}else if(c.tipo==='luas'||c.tipo==='estrelas')Mec.em(g,'faisca',u,x,y-8-v*14,{pal:'ouro'});else Mec.em(g,'leque'+n%2,u*1.5-.3,x,y+5,{pal:{tapete:'cinza',armario:'cinza',degraus:'terra'}[c.tipo],flip:e<0,alpha:.9});}
    if(dura&&c.t<2.6)for(let n=0;n<4;n++){const u=t*1.7+n/4,e=F(u),p=no(h(n,e)),x=p.x+(h(n,e,2)-.5)*20,pal=c.tipo==='gelo'?'agua':c.tipo==='degraus'?'terra':'ouro';Mec.em(g,pal==='agua'?'respingo':pal==='ouro'?'faisca':'leque'+e%2,u-e,x,p.y+6,{pal,flip:n%2>0});}
  }

  /* ---------- Gaiola e nós ---------- */
  const CENTRO=o=>{const p=P(o,...A.GAIOLA);return{x:p.x,y:p.y-34};};
  function corda(g,a,b,n,t,w,feito){ // três fios de sombra torcidos; soltos, recuam até a gaiola
    const v=w.time-n.at,k=n.preso?clamp(v/.7):1-ease(clamp(v/.5));if(k<=0||feito&&v>1)return;const T=EL[n.el],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);
    for(let f=0;f<3;f++)for(let i=0;i<l*k;i+=2){const u=i/l,s=Math.sin(u*Math.PI)*(10*Math.sin(u*9-t*2+f*2.1)),X=a.x+dx*u-dy/l*s,Y=a.y+dy*u+dx/l*s+Math.sin(u*Math.PI)*16,c=((i/2+f*5-F(t*18))%46+46)%46;dot(g,X-2,Y-2,css(SOMBRA[0]),5,5);dot(g,X-1,Y-1,c<3?T[4]:css(SOMBRA[f===1?3:2]),3,3);if(f===1&&i%6===0)dot(g,X-1,Y-1,css(SOMBRA[4]),1);}}
  function gaiola(g,o,w,t){
    const N=w.room.lab,c=CENTRO(o),sai=N.feito?clamp((w.time-N.feitoAt)/1.1):0,vem=N.preso?ease(clamp((w.time-N.raptoAt)/.8)):0,T=EL[N.refem],id=w.equipe?.[N.refem];if(!N.preso&&!N.feito||sai>=1)return;const r=33*(N.preso?.4+.6*vem:1)*(1+sai*.9),aperto=clamp(1-(w.time-N.apertou)/.6),y=c.y+Math.sin(t*1.2)*3;
    glow(g,c.x,y,64,T[3],(.3+.08*Math.sin(t*2.4))*(1-sai));g.globalAlpha=(1-sai)*.9;for(let j=-r;j<=r;j+=2){const l=Math.sqrt(r*r-j*j);for(let i=-l;i<=l;i+=2){const q=Math.hypot(i,j)/r,n=smooth(i+60+t*7,j+60-t*9,11,3);if(q<.62&&n>.35)continue;dot(g,c.x+i,y+j,css(SOMBRA[q>.93?3:clamp(F(n*3),0,2)]),2,2);}}g.globalAlpha=1;
    if(id&&Cia?.ready&&!sai){g.save();g.globalAlpha=vem*.95;Cia.draw(g,{id,state:'idle',t:0,face:Math.sin(t*.7)>0?1:-1,z:0},c.x+Math.sin(t*9)*aperto*3,y+15,t);g.restore();}
    for(let i=0;i<7;i++){const a=i/7*TAU+t*.35;for(let v=-1;v<=1;v+=.05){const X=c.x+Math.cos(a)*r*Math.sqrt(1-v*v),Z=Math.sin(a);if(Z<-.1)continue;g.globalAlpha=(1-sai)*(.5+.5*Z);dot(g,X-1,y+v*r,css(SOMBRA[F(v*20+t*6)%5===0?4:2]),3,3);}}g.globalAlpha=1; // grades só na frente
    if(sai){for(const [a,b,i]of[[-18,0,0],[16,6,1],[0,-14,0]])Mec.em(g,'estilhaco'+i,sai*1.15-Math.abs(a)*.004,c.x+a,y+b+14,{pal:'noite'});Mec.onda(g,c.x,y,84*(1-(1-sai)**2),sai,{pal:EP[N.refem],larg:18,sq:.8});for(let i=0;i<5;i++)Mec.em(g,'vapor'+i%3,sai*1.2-i*.05,c.x+(i-2)*14,y+26,{pal:'noite',flip:i%2>0});}}
  // Cada nó é um punho de sombra fechado sobre as tábuas, com a brasa do elemento dele entre os dedos.
  D.hallLabNo=(g,q,p,t)=>{const w=mundo(),N=lab(),n=N?.nos[p.i];if(!n)return;const T=EL[n.el],v=w.time-n.at,k=!N.preso&&!N.feito?0:n.preso?ease(clamp((n.at<0?w.time-N.raptoAt:v)/.5)):1-ease(clamp(v/.4)),x=R(q.x),y=R(q.y);
    for(let i=0;i<26;i++){const a=i/26*TAU,r=17+h(i,p.i)*6;dot(g,x+Math.cos(a)*r-1,y+Math.sin(a)*r*.5,css(SOMBRA[1+(i&1)]),4,2);}if(k<=.02){const r=n.preso?0:.5;glow(g,x,y-2,18,T[3],r*(.3+.1*Math.sin(t*3)));return;}
    const ap=clamp(1-(w.time-N.apertou)/.5)*Math.sin(t*60)*1.5,bate=.5+.5*Math.sin(t*3+p.i);elipse(g,x+ap,y,17*k,8*k,css(SOMBRA[0]));
    for(const s of[-1,1])for(let f=0;f<3;f++){const bx=x+ap+s*(6+f*4.6),al=(18-f*3)*k;for(let v2=0;v2<al;v2++){const u=v2/al,X=bx+s*Math.sin(u*2.6)*4-s*u*u*(9+f*3),l=3.2*(1-u*.5);dot(g,X-l,y+3-f*2.2-v2,css(SOMBRA[0]),R(l*2)+1,1);dot(g,X-l+1,y+3-f*2.2-v2,css(SOMBRA[u>.75?4:s<0?3:2]),R(l*2)-1,1);}}
    glow(g,x+ap,y-10,22,T[3],(.4+.2*bate)*k);elipse(g,x+ap,y-9,8.5*k,8*k,css(SOMBRA[1]));elipse(g,x+ap,y-9,7*k,6.6*k,T[1]);if(k>.8)sinal(g,x+ap,y-9,n.el,T[5]);};

  /* ---------- Mobília ---------- */
  const cama=peca('qcama',150,120,72,84,(z,x,y)=>{elipse(z,x,y+10,56,26,'rgba(4,5,12,.5)');cubo(z,x,y+6,25,11,9,TABUA,ripa(5,3));cubo(z,x,y-3,24,10,9,LUA.concat([LUA[4]]),(f,u,v)=>f===2?(smooth(u*2,v*2,9,4)-.5)*1.2-.6:-.8); // colchão
    for(let b=-10;b<=10;b+=.5)for(let a=-6;a<=24;a+=.5){const X=x+a-b,Y=y+(a+b)/2-13,u=((a+30)%9)-4.5,v=((b+30)%9)-4.5;dot(z,X,Y,css(estrela(u,v,3.6)?OURO[4]:tom(GIZ,3+(smooth(a*3,b*3,9,4)-.5)*2-(a<-4.5?-1.4:0))));}
    for(let a=-6;a<=24;a+=.5)for(let v=0;v<9;v++)dot(z,x+a-10,y+(a+10)/2-12+v,css(tom(GIZ,2.2+Math.sin(a*.8)*.6-(v>7?1:0))));for(let b=-10;b<=10;b+=.5)for(let v=0;v<9;v++)dot(z,x+24-b,y+(24+b)/2-12+v,css(tom(GIZ,1.4+Math.sin(b*.8)*.5)));
    for(let j=-5;j<=5;j++)for(let i=-10;i<=10;i++)if((i/10)**2+(j/5.5)**2<1)dot(z,x-15+i,y-23+j+i*.18,css(LUA[clamp(F(3.7-j*.24-i*.05),1,4)])); // travesseiro
    for(let b=-12;b<=12;b+=.5){const al=30-Math.abs(b)*.5+(Math.abs(b)>10?6:0);for(let v=0;v<al;v++)dot(z,x-25-b,y+(-25+b)/2+4-v,css(Math.abs(b)>10||v>al-3?TABUA[4]:(R(b)+20)%4<1.5?TABUA[1]:TABUA[3]));}for(const b of[-12,12])for(let j=0;j<5;j++)dot(z,x-27-b,y+(-25+b)/2-30-j,css(OURO[j>2?5:3]),4,1);});D.hallLabCama=(g,q)=>cama(g,q);
  const comoda=peca('qcomoda',90,90,46,70,(z,x,y)=>{elipse(z,x,y+4,34,15,'rgba(4,5,12,.5)');cubo(z,x,y,19,8,26,TABUA,(f,u,v)=>f===0?(v%9<1||u<1.5||u>36?-1.8:Math.abs(u-19)<2&&Math.abs(v%9-5)<1.4?2.4:(smooth(u*.5,v*3,6,2)-.5)*1.6):(smooth(u,v*2,6,3)-.5)*1.4);
    cubo(z,x-6,y-30,4,3,6,ROSA);for(let k=0;k<13;k++){dot(z,x+9,y-24-k,css(OURO[k>9?4:2]),2,1);}torno(z,x+10,y-32,8,k=>6-2.6*k,GIZ,{s:3});for(let i=0;i<9;i++)dot(z,x-10+i,y-39-Math.sin(i/8*Math.PI)*6,css(LATAO[4]),1,2);});D.hallLabComoda=(g,q)=>comoda(g,q); // caixinha de música com a alça levantada
  const bau=peca('qbau',84,80,42,56,(z,x,y)=>{elipse(z,x,y+5,32,15,'rgba(4,5,12,.5)');cubo(z,x,y,9,14,17,ROSA,(f,u,v)=>f<2&&(v<2||v>14||u%9<1)?1.4:(smooth(u*2,v,6,4)-.5)*1.3);for(let i=0;i<9;i++){const a=i*1.3,X=x+Math.cos(a)*11,Y=y-18+Math.sin(a)*5,p=[OURO,GIZ,TABUA,ROSA][i%4];for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++)if(Math.hypot(j,k)<4.4)dot(z,X+k,Y+j,css(tom(p,3.6-(j+k)*.3)));}
    for(let v=0;v<16;v++)for(let u=-14;u<=14;u++)dot(z,x-9-u,y-17+(u-9)/2-v*.92,css(Math.abs(u)>12||v>13||v<2?OURO[2]:tom(ROSA,2.6+(smooth(u+30,v,6,2)-.5)*1.4)));});D.hallLabBauzao=(g,q)=>bau(g,q);
  const bonecas=peca('qbonecas',90,120,44,96,(z,x,y)=>{elipse(z,x,y+4,34,16,'rgba(4,5,12,.5)');cubo(z,x,y,8,17,44,LUA.concat([LUA[4]]).map(c=>c.map(v=>v*.72)),(f,u,v)=>{if(f===1){const a=u%12,b=v%15;if(a>3&&a<10&&b>4&&b<12)return u>12&&u<24&&v>30?9:-3;return v%15<1?-1.4:0;}return v%4<1?-.8:0;});for(let k=0;k<20;k++){const B=18-k*.86;for(let b=-B;b<=B;b+=.5){dot(z,x+9-b-k*.35,y+(9+b)/2-44-k,css(tom(ROSA,(F(k/3)&1?3:2.4)+(F((b+F(k/3)*2+40)/4)&1?.6:0))));}for(let a=-9;a<=9;a+=.5)if(k<19)dot(z,x+a-B-k*.35+(k*.35),y+(a+B)/2-44-k*.6,css(tom(ROSA,3.4+(k%3<1?-1:0))));}for(let v=0;v<12;v++)dot(z,x-3,y-60-v,css(ROSA[v>9?5:2]),5,1);});D.hallLabBonecas=(g,q,p,t)=>{bonecas(g,q);glow(g,q.x+4,q.y-26,16,'#ffc870',.24+.05*Math.sin(t*5));};
  const armario=peca('qarmario',90,130,44,108,(z,x,y)=>{elipse(z,x,y+4,34,15,'rgba(4,5,12,.5)');cubo(z,x,y,14,10,78,TABUA,(f,u,v)=>{if(v<4||v>74)return 1.3;if(f===0){const a=u%14,b=(v-6)%34;if(a<1)return -2.4;if(a>3&&a<12&&b>3&&b<30)return a<4||b<4||b>29?1.6:-1.5;if(Math.abs(u-15)<1.5&&Math.abs(v-38)<3)return 2.6;}return (smooth(u*2,v*.4,6,f)-.5)*1.6;});for(let i=0;i<30;i++)dot(z,x-16+i,y-94+R(i*.5)-Math.sin(i/29*Math.PI)*6,css(TABUA[4]),1,5);});
  D.hallLabArmario=(g,q,p,t)=>{const c=lab()?.trav[1],foi=c?.tipo==='armario';if(foi&&c.k>.5){elipse(g,q.x,q.y+2,22,9,css(TABUA[1]));for(let i=0;i<5;i++)dot(g,q.x-12+i*6,q.y-1+(i&1)*3,css(TABUA[3]),4,1);return;}armario(g,q);const x=q.x+12,y=q.y-70;for(let i=0;i<54;i++)dot(g,x+i*.4,y-i*1.5,css(i%4<2?LUA[2]:TABUA[4]),2,2);for(let i=-3;i<=3;i++)dot(g,x-16+i*5,y+8-i*2.4+Math.abs(i),css(LUA[2]),5,2);}; // o cordão que o segura sobe até sumir
  Object.assign(Hall.COVER,{hallLabArmario:[24,94],hallLabBonecas:[24,66]});
  const cavalinho=peca('qcavalinho',70,66,34,52,(z,x,y)=>{elipse(z,x,y+2,24,8,'rgba(4,5,12,.5)');for(let i=-22;i<=22;i++)for(const s of[0,7])dot(z,x+i-(s?4:0),y+2-s-(i/22)**2*-7*-1+ (i/22)**2*0-Math.round((i/22)**2*7),css(TABUA[s?2:4]),1,3);for(const [a,s]of[[-10,0],[9,0],[-13,1],[6,1]])for(let v=0;v<15;v++)dot(z,x+a+(a<0?-v*0:0),y-3-v-s*4,css(TABUA[s?2:3]),4,1);
    for(let j=-7;j<=7;j++)for(let i=-14;i<=14;i++)if((i/14)**2+(j/7.4)**2<1)dot(z,x-1+i,y-23+j,css(tom(LUA.concat([LUA[4]]),3-j*.22-i*.03+((i*5+j*7)%11===0?-2:0))));for(let k=0;k<17;k++)dot(z,x+8+k*.5,y-26-k,css(LUA[k%4?3:2]),8-k*.12,1);for(let j=0;j<8;j++)dot(z,x+15,y-46+j,css(tom(LUA,3.2-j*.2)),12-j*.8,1);dot(z,x+19,y-43,css(SOMBRA[0]),2,2);for(let k=0;k<20;k++)dot(z,x+6+k*.42-3,y-26-k*1.05,css(ROSA[k%3?3:4]),4,2);for(let k=0;k<14;k++)dot(z,x-15-k*.4,y-26+k,css(ROSA[k%3?3:4]),3,1);for(let i=-6;i<=6;i++)dot(z,x+i-1,y-31+Math.abs(i)*.2,css(OURO[Math.abs(i)<5?3:2]),1,8);});D.hallLabCavalinho=(g,q)=>cavalinho(g,q);
  const blocos=peca('qblocos',50,44,25,32,(z,x,y)=>{elipse(z,x,y+2,19,8,'rgba(4,5,12,.5)');for(const [a,b,p]of[[-9,1,ROSA],[8,2,OURO],[0,-10,GIZ]])cubo(z,x+a,y+b,5,5,9,p,(f,u,v)=>f===2?.4:u<1||u>9||v<1||v>7?1.4:u>3&&u<7&&v>2&&v<6&&(u+v)%3?2:0);});D.hallLabBlocos=(g,q)=>blocos(g,q);
  const abajur=peca('qabajur',40,56,20,46,(z,x,y)=>{elipse(z,x,y+1,10,4,'rgba(4,5,12,.5)');torno(z,x,y,4,()=>7,TABUA,{s:2});for(let v=4;v<18;v++)dot(z,x-1,y-v,css(OURO[v%5?3:4]),3,1);for(let v=0;v<17;v++){const l=12-v*.36;for(let i=-R(l);i<=l;i++)dot(z,x+i,y-16-v+R(Math.sqrt(Math.max(0,1-(i/l)**2))*3),css(estrela(((i+30)%9)-4.5,(v%9)-4.5,3)?'#fff4c4':['#8a6248','#c08c58','#e8bc78','#f4d8a0'][clamp(F(2.8-Math.abs(i)/l*2+(v<2||v>15?-1:0)),0,3)]));}});D.hallLabAbajur=(g,q,p,t)=>{abajur(g,q);glow(g,q.x,q.y-24,40,'#ffc878',.3+.03*Math.sin(t*3+p.x));};

  /* ---------- Bicho de Debaixo ---------- */
  // Feito de poeira e do que se perdeu atrás da cama. A mão pende de um braço comprido; o corpo só aparece quando o fogo o espanta.
  function mao(g,x,y,s,abre,t){for(let j=-7;j<=6;j++)for(let i=-8;i<=8;i++){const d=Math.hypot(i/8.4,j/7);if(d<1+(h(i+9,j+9)-.5)*.3)dot(g,x+i,y-7+j,css(d>.86?PO[0]:tom(PO,3.2-j*.18-i*s*.05+(h(i>>1,j>>1,2)-.5)*1.4)));}for(let f=0;f<4;f++){const a=(s>0?0:Math.PI)+(f-1.5)*(.34+.34*abre)*(s>0?1:-1);for(let k=0;k<10;k++){const X=x+Math.cos(a)*(6+k)+0,Y=y-6+Math.sin(a)*(5+k)*.8+k*k*.05;dot(g,X-2,Y-2,css(PO[0]),5,5);dot(g,X-1,Y-1,css(k>7?LUA[3]:PO[k>4?4:3]),3,3);}}}
  function olhos(g,x,y,t,e,grande=1){const p=Math.sin(t*1.3+e.id)>.96?0:1,dx=clamp((e.dir?.x||0)*2-(e.dir?.y||0)*1,-2,2);for(const s of[-1,1]){elipse(g,x+s*8*grande**.5,y,5*grande,p?5*grande:1,'#e8cf8e');if(p){elipse(g,x+s*8*grande**.5+dx*grande,y+.6,2.4*grande,2.8*grande,css(SOMBRA[0]));dot(g,x+s*8+dx-2,y-2,'#ffffff');}}glow(g,x,y,24*grande,'#f0c878',.22);}
  function corpo(g,x,y,e,t){for(let j=-22;j<=9;j++){const l=19*Math.sqrt(Math.max(0,1-((j+7)/16.5)**2));for(let i=-R(l)-2;i<=l+2;i++){const f=l+Math.sin(i*1.7+j*1.3+t*5)*2;if(Math.abs(i)>f)continue;dot(g,x+i,y-6+j,css(Math.abs(i)>f-1.6?PO[1]:tom(PO,3-j*.07-i*.04+(h((i+40)>>1,(j+40)>>1,3)-.5)*1.7)));}}for(const [a,b,c]of[[-11,-2,'#c8a04c'],[9,0,'#bc8890'],[3,-22,'#7488a8'],[-4,2,'#f0d080']]){elipse(g,x+a,y+b-4,2.6,2.6,css(PO[0]));elipse(g,x+a,y+b-4,2,2,c);dot(g,x+a-1,y+b-5,'#fff');}for(let v=0;v<11;v++)dot(g,x+12+v*.4,y-20+v,v%4<2?css(ROSA[4]):css(LUA[3]),5,1);dot(g,x+16,y-10,css(ROSA[4]),8,4);olhos(g,x,y-16,t,e,1.1);for(let i=-4;i<=4;i++)dot(g,x+i,y-7+Math.abs(Math.sin(i*1.4+t*9))*1.6,css(SOMBRA[0]),1,2);}
  Art.register('debaixo',{rosto:g=>{g.save();g.beginPath();g.rect(0,0,24,24);g.clip();corpo(g,12,30,{id:0,dir:{x:0,y:0}},.4);g.restore();},head:[0,-24],draw(g,e,q,w,reduced){
    const t=reduced?0:w.time,c=A.TOCAS[e.toca],d=P({x:0,y:0},c.x-e.x,c.y-e.y),bx=R(q.x+d.x),by=R(q.y+d.y),x=R(q.x),y=R(q.y),k=e.dying>=0?clamp(e.dying/.6):0,s=M.worldToScreen(e.dir||{x:1,y:0}).x<0?-1:1;
    if(k){for(let i=0;i<7;i++){const a=i/7*TAU,r=8+k*26;Mec.em(g,i%2?'leque'+(i>>1)%2:'vapor'+(i>>1)%3,k*1.1-h(i)*.1,x+Math.cos(a)*r,y-2+Math.sin(a)*r*.5,{pal:'cinza',flip:Math.cos(a)<0});}Mec.brilhos(g,x,y,t*2,4,60,40,{pal:'ouro',al:1-k});return;}
    if(e.state==='expulso'){elipse(g,x,y+3,20,8,'rgba(4,5,12,.5)');corpo(g,x,y,e,t);for(let i=0;i<4;i++)dot(g,x-14+i*9+Math.sin(t*6+i)*2,y-34-(t*20+i*7)%14,'#fff0c0',2);return;}
    elipse(g,bx,by-3,17,7,css(SOMBRA[0]));olhos(g,bx,by-3,t,e,e.state==='mira'?1.05:.62);
    if(e.state==='escondido')return;const l=Math.hypot(d.x,d.y),n=Math.max(2,F(l/3));for(let i=0;i<=n;i++){const u=i/n,o=Math.sin(u*Math.PI)*Math.sin(u*6+t*7)*(e.state==='recolhe'?5:2),X=bx+(x-bx)*u-d.y/(l||1)*o,Y=by-4+(y-by)*u+d.x/(l||1)*o*.5,r=6.4-u*1.6+Math.sin(i*1.9)*.8;dot(g,X-r,Y-r*.8,css(PO[0]),R(r*2),R(r*1.7));dot(g,X-r+1,Y-r*.8+1,css(PO[i%5===2?4:i%2?3:2]),R(r*2)-2,R(r*1.7)-2);if(i%5===2)dot(g,X-1,Y-r*.5,css(PO[5]),2,1);} // braço
    if(e.state==='mira')for(let i=0;i<3;i++){const p=P({x:0,y:0},e.dir.x*(16+i*14),e.dir.y*(16+i*14));g.globalAlpha=.3*clamp(e.t/.4);dot(g,bx+p.x-3,by+p.y-1,css(PO[4]),6,2);}g.globalAlpha=1;
    mao(g,x,y,s,e.state==='estica'?1:e.state==='puxa'?0:.4,t);if(e.preso2>0)for(let i=0;i<6;i++)dot(g,x-9+i*3,y-3+(i&1)*2,css(TERRA[3+i%2]),4,4);if(w.time-(e.hitAt??-9)<.07)glow(g,x,y-8,24,'#ffffff',.5);}});

  /* ---------- Vida ---------- */
  const BOIA=[[250,130,GIZ],[170,560,ROSA],[590,560,OURO],[600,120,TABUA],[300,330,ROSA],[560,350,GIZ],[250,520,TABUA],[740,540,GIZ],[590,300,OURO]];
  function floorLive(g,w,o,t){
    const N=w.room.lab;
    for(const [i,[x,y,p]]of BOIA.entries()){const q=P(o,x+Math.sin(t*.13+i)*14,y+Math.cos(t*.11+i*2)*12,-26-i%3*14+Math.sin(t*.5+i)*4),a=t*.16+i;g.globalAlpha=.72;
      if(i%3===0){const c=Math.cos(a),s=Math.sin(a);for(let u=-7;u<=7;u++)for(let v=-7;v<=7;v++){const b=Math.max(Math.abs(u),Math.abs(v));dot(g,q.x+u*c-v*s,q.y+(u*s+v*c)*.8,css(b>6?p[0]:b>4?p[4]:(u+v)%4?p[2]:p[5]),2);}} // cubo de letras visto de um lado só
      else if(i%3===1){for(let u=-11;u<=11;u++)for(let v=0;v<8;v++)dot(g,q.x+u,q.y+v-Math.abs(Math.sin(u*.28+a*4))*2.4+Math.abs(u)*.18,css(v>6?p[1]:v<1?LUA[3]:Math.abs(u)<1?GIZ[1]:LUA[(u*3+v)%5?2:1]));} // livro aberto
      else for(let u=0;u<TAU;u+=.16)for(let r=5;r<8;r++)dot(g,q.x+Math.cos(u+a)*r,q.y+Math.sin(u+a)*r*.9,css(p[2+(r-5)]),2);g.globalAlpha=1;}
    const c=CENTRO(o);if(N.preso)for(const n of N.nos){const q=P(o,n.x,n.y);corda(g,{x:c.x,y:c.y+6},{x:q.x,y:q.y-8},n,t,w,N.feito);}
    for(const [i,p]of N.trav.entries())passagem(g,o,p,i,t,w);
    // O que espera nas beiras: a semente e o rolo de tapete, o cordão, a bica, as lanternas.
    for(const [i,L]of A.TRAVESSIAS.map(c=>c.L).entries())if(!N.trav[i].tipo)for(const e of[L[0],L[L.length-1]]){const q=P(o,...e),f=.5+.5*Math.sin(t*1.8+i);
      if(i===0){elipse(g,q.x-7,q.y,6,3,css(TERRA[1]));elipse(g,q.x-7,q.y-3,4.5,4,'#3c6e54');dot(g,q.x-9,q.y-5,'#b4e4b0',2,1);dot(g,q.x-7,q.y-10,'#6cb088',1,4);dot(g,q.x-6,q.y-11,'#6cb088',3,1);for(let u=0;u<11;u++)for(let v=0;v<6;v++)dot(g,q.x+4+u,q.y-5+v+R(u*.4),css(v<1||v>4?ROSA[1]:u%4<1?OURO[3]:ROSA[3]));}
      if(i===1){for(let k=0;k<9;k++)dot(g,q.x-9+k*2,q.y-1-(k&1),css(TERRA[2+k%4]),4,3);for(let k=0;k<12;k++)dot(g,q.x+3+Math.cos(k)*4,q.y-4+Math.sin(k)*2,css(LUA[k%3?2:3]),2,1);}
      if(i===2){elipse(g,q.x,q.y,9,4,css(GIZ[1]));elipse(g,q.x,q.y,7,3,'#3a7c98');dot(g,q.x-3,q.y-1,'#b8ecf4',4,1);const u=(t*.9+i)%1;dot(g,q.x+5,q.y+u*26,'#8cd0e4',1,3);for(let k=0;k<4;k++)dot(g,q.x-13+k*2,q.y+3,css(TERRA[3+k%2]),3,2);}
      if(i===3){for(let v=0;v<22;v++)dot(g,q.x,q.y-v,css(OURO[v%5?2:3]));for(const [a,b]of[[0,-24],[-7,-17],[7,-15]]){elipse(g,q.x+a,q.y+b,4,4.4,css(OURO[1]));elipse(g,q.x+a,q.y+b,3,3.4,a?css(GIZ[3]):css(OURO[2]));}dot(g,q.x+6,q.y-17,css(LUA[3]),2);}
      glow(g,q.x,q.y-5,15,['#8cf0b0','#d8b888','#8cd8f0','#ffd890'][i],.14+.1*f);}
  }
  const fxA=Lab.fxExtra||(Lab.fxExtra={});
  fxA.petRapto={dura:1,draw(g,w,o,f,k){const T=EL[f.el],a=P(o,f.x,f.y,26),c=CENTRO(o),u=ease(clamp(k*1.15));for(let j=0;j<6;j++)Mec.fita(g,v=>{const r=(4+j*2.2)*(1-v*.5),n=v*13+j*1.05;return[a.x+(c.x-a.x)*v+Math.sin(n)*r,a.y+(c.y-a.y)*v-Math.sin(v*Math.PI)*46+Math.cos(n)*r];},clamp((k-j*.012)*1.05),{larg:j%2?5:7.5,pal:j%3===2?'roxo':'noite',comp:.6,passos:56});for(let i=0;i<3;i++)Mec.em(g,'vapor'+i,k*1.5-i*.1,a.x+(i-1)*9,a.y+26,{pal:'noite'});const X=a.x+(c.x-a.x)*u,Y=a.y+(c.y-a.y)*u-Math.sin(u*Math.PI)*46;glow(g,X,Y,26,T[4],.7*(1-k*.4));dot(g,X-3,Y-3,T[5],6);}};
  fxA.petSolto={dura:1.4,draw(g,w,o,f,k){const T=EL[f.el],c=CENTRO(o),b=P(o,w.hero.x,w.hero.y,26),u=ease(clamp((k-.25)/.6)),X=c.x+(b.x-c.x)*u,Y=c.y+(b.y-c.y)*u-Math.sin(u*Math.PI)*60;if(k<.35)glow(g,c.x,c.y,120*k/.35,T[4],.7*(1-k/.35));if(k<.45)Mec.onda(g,c.x,c.y,96*(1-(1-k/.45)**2),k/.45,{pal:EP[f.el],larg:18,sq:.8});const no=v=>[c.x+(b.x-c.x)*v,c.y+(b.y-c.y)*v-Math.sin(v*Math.PI)*60];for(let j=0;j<3;j++)Mec.fita(g,v=>{const q=no(v);return[q[0]+Math.sin(v*16+j*2.1)*6*(1-v),q[1]+Math.cos(v*16+j*2.1)*5*(1-v)];},clamp((k-.18-j*.03)/.78),{larg:j?3:6,pal:EP[f.el],comp:.45,passos:50});if(k>.2&&k<.95)Mec.ciclo(g,'faisca',w.time,14,X,Y,{pal:EP[f.el]});if(k>.86)Mec.onda(g,b.x,b.y+22,34*(k-.86)/.14,(k-.86)/.15,{pal:EP[f.el]});if(k>.2&&k<.95)glow(g,X,Y,24,T[4],.7);}};
  function live(g,w,o,view,t){gaiola(g,o,w,t);const N=w.room.lab;for(const c of N.trav)c;for(const e of w.enemies)if(e.type==='debaixo'&&e.dying<0&&(e.state==='escondido'||e.state==='mira')){const c=A.TOCAS[e.toca],q=P(o,c.x,c.y);olhos(g,R(q.x),R(q.y)-3,t,e,e.state==='mira'?1.05:.62);}
    for(let i=0;i<26;i++){const u=(t*(.03+.02*h(i,2))+h(i))%1,q=P(o,60+h(i,3)*720,90+h(i,4)*490,-30+u*120);g.globalAlpha=Math.sin(u*Math.PI)*.5;const p=Math.sin(t*1.6+i)>.4;dot(g,q.x+Math.sin(t*.5+i)*7,q.y,css(i%3?LUA[3]:OURO[4]),1);if(p&&i%3===0){dot(g,q.x+Math.sin(t*.5+i)*7-1,q.y,css(OURO[4]),3,1);dot(g,q.x+Math.sin(t*.5+i)*7,q.y-1,css(OURO[4]),1,3);}}g.globalAlpha=1;}
  Lab.registra('quarto',{pal:GIZ,alto:128,vao:88,tone,floor,muro,floorLive,live,fora:(x,y)=>dentroDe(x,y)[0]<1});
  root.AuroraLabBedroomArt={corpo,FEITIO};
})(window);
