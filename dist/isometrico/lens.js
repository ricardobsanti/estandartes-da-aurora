/* Lente do jogo (0.50): a última passada de luz sobre a cena pronta, feita na placa de vídeo.
 *  - Brilho: o que é claro e colorido (fogo, cristais, técnicas) vaza luz em volta, em degraus pontilhados;
 *  - Cor: sombras e luzes puxam para as cores de cada ambiente (água fria, estufa verde, forja...);
 *  - Luz viva: reflexos d'água, copa de árvores e feixes que passam devagar, presos ao chão da sala;
 *  - Câmera próxima da batalha: os contornos são redesenhados no dobro da resolução (nada fica quadrado).
 * Sem WebGL o jogo segue igual, só sem esta camada. */
(function(root){
  'use strict';
  // shade/light: cor somada às sombras e às luzes; sat, gain; live: tipo de luz viva (0 nada, 1 água, 2 copa, 3 feixes); amt: força dela; tone: cor dela.
  const LOOKS={
    archive:{shade:[.006,.012,.045],light:[.05,.028,-.02],sat:0.9,gain:0.98,bloom:.8,live:3,amt:0.09,tone:[1,.82,.55]},
    tide:{shade:[-.008,.02,.055],light:[.01,.03,.03],sat:0.88,gain:0.96,bloom:.85,live:1,amt:0.1,tone:[.5,.95,1]},
    hall:{shade:[.004,.006,.034],light:[.055,.035,-.01],sat:0.9,gain:0.99,bloom:.9,live:3,amt:0.09,tone:[.62,.9,1]},
    dark:{shade:[.012,0,.045],light:[.07,.03,-.03],sat:0.95,gain:1,bloom:1,live:0,amt:0,tone:[1,1,1]},
    crypt:{shade:[.02,0,.05],light:[.045,.02,0],sat:0.88,gain:0.98,bloom:.95,live:3,amt:0.06,tone:[.8,.7,1]},
    coral:{shade:[.02,0,.045],light:[.06,.02,0],sat:0.86,gain:0.97,bloom:.85,live:1,amt:0.09,tone:[1,.72,.72]},
    garden:{shade:[0,.018,.03],light:[.05,.045,-.02],sat:.94,gain:.99,bloom:.85,live:2,amt:.1,tone:[1,.95,.62]},
    forest:{shade:[-.005,.015,.04],light:[.055,.045,-.025],sat:.9,gain:.96,bloom:.85,live:2,amt:.12,tone:[1,.93,.6]},
    hamlet:{shade:[-.006,.006,.012],light:[.035,.03,-.012],sat:.96,gain:1,bloom:1,live:3,amt:.1,tone:[.55,.92,.8]},
    snowbound:{shade:[-.004,.004,.022],light:[.05,.03,-.02],sat:.98,gain:1,bloom:1,live:3,amt:.08,tone:[.6,.78,1]},
    camp:{shade:[.008,.004,.014],light:[.06,.03,-.03],sat:.96,gain:1,bloom:1,live:3,amt:.07,tone:[1,.74,.45]},
    kiln:{shade:[.012,.002,.02],light:[.06,.028,-.03],sat:.98,gain:.98,bloom:1,live:3,amt:.1,tone:[1,.62,.36]},
    court:{shade:[.004,.008,.04],light:[.05,.03,-.01],sat:1.12,gain:1.04,bloom:.8,live:2,amt:.12,tone:[1,.9,.66]},
  };
  const THEME={archive:'archive',tide:'tide',vault:'tide',cistern:'tide',deep:'tide',sanctum:'tide',hall:'hall',crypt:'crypt',traps:'crypt',coral:'coral'};
  function lookOf(w){
    const r=w?.room;if(!r)return'court';
    if(r.theme==='kiln'||r.theme==='hamlet'||r.theme==='snowbound')return r.theme;if(r.theme==='slope'||r.theme==='abbey'||r.theme==='peak'||r.theme==='mine'&&!r.dark)return'snowbound';if(r.ilha)return'camp';if(r.forest||r.mata)return'forest';
    if(w.floor?.id==='glasshouse')return'garden';
    if(r.dark)return'dark';
    return THEME[r.theme]||'archive';
  }
  const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const EPX=`
  bool eq(vec3 a,vec3 b){vec3 d=abs(a-b);return d.x+d.y+d.z<.306;}
  `;
  const FS={
    // Dobra a resolução redesenhando diagonais (vizinhos iguais viram curva).
    twice:'precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 px;'+EPX+`
      void main(){vec2 p=v/px,c=(floor(p)+.5)*px,f=step(.5,fract(p));
        vec3 P=texture2D(s,c).rgb,X=texture2D(s,c+vec2((f.x*2.-1.)*px.x,0.)).rgb,Y=texture2D(s,c+vec2(0.,(f.y*2.-1.)*px.y)).rgb;
        vec3 U=texture2D(s,c-vec2((f.x*2.-1.)*px.x,0.)).rgb,W=texture2D(s,c-vec2(0.,(f.y*2.-1.)*px.y)).rgb;
        gl_FragColor=vec4(eq(X,Y)&&!eq(X,W)&&!eq(Y,U)?Y:P,1.);}`,
    bright:`precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 px;
      vec3 b(vec2 o){vec3 c=texture2D(s,v+o*px).rgb;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));
        return c*smoothstep(.70,.96,m)*(.35+.9*(m-n)/max(m,.01));}
      void main(){gl_FragColor=vec4((b(vec2(-1.))+b(vec2(1.,-1.))+b(vec2(-1.,1.))+b(vec2(1.)))*.25,1.);}`,
    blur:`precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 px;
      void main(){vec3 c=texture2D(s,v).rgb*.2;
        c+=(texture2D(s,v+px).rgb+texture2D(s,v-px).rgb)*.17;c+=(texture2D(s,v+px*2.).rgb+texture2D(s,v-px*2.).rgb)*.12;
        c+=(texture2D(s,v+px*3.2).rgb+texture2D(s,v-px*3.2).rgb)*.07;c+=(texture2D(s,v+px*4.6).rgb+texture2D(s,v-px*4.6).rgb)*.04;
        gl_FragColor=vec4(c,1.);}`,
    final:`precision highp float;varying vec2 v;uniform sampler2D s,blo;uniform vec2 size,org;uniform vec4 cam;uniform float near,t,sat,gain,bloom,live,amt,veil;
      uniform vec3 shade,light,tone;`+EPX+`
      float bay(vec2 p){p=mod(floor(p),4.);float x=p.x,y=p.y;
        float a=mod(x,2.)+mod(y,2.)*2.,b=floor(x/2.)+floor(y/2.)*2.;
        float f=a<.5?0.:a<1.5?2.:a<2.5?3.:1.,h=b<.5?0.:b<1.5?2.:b<2.5?3.:1.;return (f*4.+h+.5)/16.;}
      float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
      float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.)),f.x),f.y);}
      void main(){
        vec2 o=vec2(v.x,1.-v.y)*size,d=o-cam.xy;float c=cos(cam.w),n=sin(cam.w);
        vec2 p=vec2(d.x*c+d.y*n,-d.x*n+d.y*c)/cam.z+cam.xy;vec3 col;
        vec2 uv=vec2(p.x,size.y-p.y)/size;
        if(near>.5){vec2 q=1./(size*2.),k=(floor(uv/q)+.5)*q;
          vec3 P=texture2D(s,k).rgb,L=texture2D(s,k-vec2(q.x,0.)).rgb,R=texture2D(s,k+vec2(q.x,0.)).rgb,D=texture2D(s,k-vec2(0.,q.y)).rgb,U=texture2D(s,k+vec2(0.,q.y)).rgb;
          col=(eq(L,U)&&!eq(L,D)&&!eq(U,R)?U:P)+(eq(U,R)&&!eq(U,L)&&!eq(R,D)?R:P)+(eq(D,L)&&!eq(D,R)&&!eq(L,U)?L:P)+(eq(R,D)&&!eq(R,U)&&!eq(D,L)?D:P);col*.=.25;
        }else col=texture2D(s,uv).rgb;
        vec2 g=floor(o);float th=bay(g);
        float lum=dot(col,vec3(.3,.59,.11));
        // Luz viva no chão da sala, em três degraus.
        if(live>.5){
          vec2 w=floor(p-org);float a=0.;
          if(live<1.5){vec2 q=vec2(w.x,w.y*2.)*.045;float e=abs(ns(q+vec2(t*.22,-t*.13))-ns(q*1.13+vec2(-t*.17,t*.19)+7.));a=smoothstep(.13,.0,e);}
          else if(live<2.5){vec2 q=vec2(w.x+w.y*.6,w.y*1.7)*.021;vec2 sw=vec2(sin(t*.7+w.y*.01),cos(t*.53+w.x*.008))*.16;
            a=smoothstep(.52,.70,ns(q+sw)*.65+ns(q*2.3-sw*1.6+3.)*.35);}
          else{float x=(w.x+w.y*.9)*.011;a=smoothstep(.55,.85,ns(vec2(x+t*.022,2.)))*(.7+.3*ns(vec2(x*7.-t*.06,t*.1)));a*=smoothstep(1.05,.2,v.y<.0?0.:1.-v.y);}
          a=floor(a*3.+th)/3.;
          col+=tone*a*amt*smoothstep(.03,.30,lum)*(1.-lum*.75);
        }
        // Gradação: sombras frias, luzes quentes, cor mais viva.
        lum=dot(col,vec3(.3,.59,.11));
        col=mix(vec3(lum),col,sat)*gain;
        col+=shade*(1.-smoothstep(0.,.5,lum))*smoothstep(0.,.06,lum)+light*smoothstep(.35,.95,lum);
        // Brilho em degraus pontilhados.
        vec3 b=texture2D(blo,uv).rgb*bloom;float m=max(b.r,max(b.g,b.b));
        if(m>.004){float z=floor(m*16.+th)/16.;b*=z/m;col=1.-(1.-clamp(col,0.,1.))*(1.-clamp(b,0.,1.));}
        // Bordas fechadas na batalha.
        if(veil>0.){vec2 e=(v-vec2(.5,.53))*vec2(1.84,2.1);float k=smoothstep(.78,1.45,length(e))*.8*veil;col*=1.-floor(k*12.+th)/12.;}
        gl_FragColor=vec4(col,1.);}`.replace('col*.=.25','col*=.25'),
  };
  let gl=null,canvas=null,prog={},tex={},fbo={},dead=false,sizeKey='',cur=null;
  function make(fs){
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
    const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k);}
    return{p,u};
  }
  function texture(w,h,linear){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    const f=linear?gl.LINEAR:gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    return t;
  }
  function target(w,h,linear){const t=texture(w,h,linear),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h};}
  function setup(){
    if(gl||dead)return!!gl;
    try{
      canvas=document.createElement('canvas');
      gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
      if(!gl)throw new Error('sem WebGL');
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;dead=true;});
      for(const k in FS)prog[k]=make(FS[k]);
      const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      gl.disable(gl.BLEND);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    }catch(error){console.info('Lente desligada:',error.message);gl=null;dead=true;}
    return!!gl;
  }
  function resize(w,h){
    const k=w+'x'+h;if(k===sizeKey)return;sizeKey=k;
    canvas.width=w;canvas.height=h;
    for(const f of Object.values(fbo)){gl.deleteTexture(f.t);gl.deleteFramebuffer(f.f);}
    if(tex.src)gl.deleteTexture(tex.src);
    tex.src=texture(0,0,false);
    const q=[Math.ceil(w/3),Math.ceil(h/3)];
    fbo={two:target(w*2,h*2,false),a:target(...q,true),b:target(...q,true)};
  }
  function pass(p,out,source,px){
    gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,out?out.f:null);gl.viewport(0,0,out?out.w:canvas.width,out?out.h:canvas.height);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,source);gl.uniform1i(p.u.s,0);if(px)gl.uniform2f(p.u.px,...px);
  }
  const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  // Troca de ambiente sem pulo: a cor desliza de um para o outro.
  function blend(look,dt){
    const L=LOOKS[look]||LOOKS.archive;
    if(!cur){cur={};for(const k in L)cur[k]=Array.isArray(L[k])?[...L[k]]:L[k];return cur;}
    const k=1-Math.exp(-dt*3.2);
    for(const n in L){
      if(n==='live')continue;
      if(Array.isArray(L[n]))for(let i=0;i<3;i++)cur[n][i]+=(L[n][i]-cur[n][i])*k;
      else if(n!=='amt')cur[n]+=(L[n]-cur[n])*k;
    }
    // O desenho da luz viva só muda depois que a antiga se apaga.
    const same=cur.live===L.live;cur.amt+=((same?L.amt:0)-cur.amt)*(same?k:Math.min(1,k*3));
    if(!same&&cur.amt<.012)cur.live=L.live;
    return cur;
  }
  let last=0;
  /* source: tela do jogo já pintada. opt: {look, time, camera:{x,y,zoom,angle}, origin, bloom}. Devolve a tela com luz ou null. */
  function apply(source,opt={}){
    if(api.off||!setup())return null;
    const w=source.width,h=source.height;resize(w,h);
    const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-last));last=now;
    const L=blend(opt.look||'archive',dt),cam=opt.camera||{},zoom=cam.zoom||1,near=zoom>1.02&&opt.near;
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.src);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    pass(prog.bright,fbo.a,tex.src,[1/w,1/h]);tri();
    const a=fbo.a,b=fbo.b;
    pass(prog.blur,b,a.t,[1/a.w,0]);tri();pass(prog.blur,a,b.t,[0,1/a.h]);tri();
    pass(prog.blur,b,a.t,[2.1/a.w,0]);tri();pass(prog.blur,a,b.t,[0,2.1/a.h]);tri();
    if(near){pass(prog.twice,fbo.two,tex.src,[1/w,1/h]);tri();}
    const p=prog.final,u=p.u,o=opt.origin||{x:0,y:0};
    pass(p,null,near?fbo.two.t:tex.src);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.uniform1i(u.blo,1);
    gl.uniform2f(u.size,w,h);gl.uniform2f(u.org,Math.round(o.x),Math.round(o.y));
    gl.uniform4f(u.cam,cam.x??w/2,cam.y??h/2,zoom,cam.angle||0);
    gl.uniform1f(u.near,near?1:0);gl.uniform1f(u.t,(opt.time||0)%1000);gl.uniform1f(u.sat,L.sat);gl.uniform1f(u.gain,L.gain);
    gl.uniform1f(u.bloom,L.bloom*(opt.bloom??1));gl.uniform1f(u.live,L.live);gl.uniform1f(u.amt,L.amt);
    gl.uniform1f(u.veil,opt.veil||0);
    gl.uniform3f(u.shade,...L.shade);gl.uniform3f(u.light,...L.light);gl.uniform3f(u.tone,...L.tone);
    tri();
    return canvas;
  }
  const api={apply,lookOf,LOOKS,off:/[?&]lente=0/.test(location.search),get ready(){return!!gl;}};
  root.AuroraLens=api;
})(window);
