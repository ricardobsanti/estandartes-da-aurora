/* Entrada de controle padronizada, com recuperação de reconexão e troca de dispositivo. */
(function (root) {
  'use strict';
  const buttons={a:0,b:1,x:2,y:3,lb:4,rb:5,lt:6,rt:7,view:8,menu:9,ls:10,rs:11,up:12,down:13,left:14,right:15};
  const axes=(x,y,deadzone=.19)=>{
    x=Number.isFinite(x)?x:0;
    y=Number.isFinite(y)?y:0;
    const size=Math.hypot(x,y);
    if(size<=deadzone)return {x:0,y:0};
    const scale=(Math.min(1,size)-deadzone)/((1-deadzone)*size);
    return {x:x*scale,y:y*scale};
  };
  const directions=['up','down','left','right'];
  const arrows={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};
  const neutral={connected:false,stick:{x:0,y:0},mira:{x:0,y:0},move:{x:0,y:0},held:{},tap:{},dpad:null,nav:null};
  const LABELS = {
    xbox: { a:'A', b:'B', x:'X', y:'Y', lb:'LB', rb:'RB', lt:'LT', rt:'RT', ls:'LS', rs:'RS', view:'View', menu:'Menu' },
    ps:   { a:'✕', b:'○', x:'□', y:'△', lb:'L1', rb:'R1', lt:'L2', rt:'R2', ls:'L3', rs:'R3', view:'Share', menu:'Options' },
  };
  const isPlayStation = id => /dualshock|dualsense|playstation|sony|\b054c\b|wireless controller/i.test(id || '');
  const padKind = p => isPlayStation(p?.id) && !/xbox|x[- ]?input/i.test(p?.id || '') ? 'ps' : 'xbox';
  const supported=p=>p.mapping==='standard'||(
    !p.mapping && (/xbox|x[- ]?input/i.test(p.id||'') || isPlayStation(p.id)) && p.buttons.length>=16 && p.axes.length>=4
  );

  function sample(p,previous){
    const held={},tap={};
    for(const [name,i] of Object.entries(buttons)){
      const button=p.buttons[i];
      held[name]=!!(button?.pressed||button?.value>=.55);
      tap[name]=!!(previous&&held[name]&&!previous[name]);
    }
    const stick=axes(p.axes[0],p.axes[1]),mira=axes(p.axes[2],p.axes[3]);
    return {held,tap,stick,mira,pressed:Object.values(tap).some(Boolean),
      moving:Math.hypot(stick.x,stick.y)>.38||directions.some(dir=>held[dir])};
  }
  function create(getPads){
    let device=null,lastDir=null,repeatAt=0,active=false,status='waiting',kind='xbox';
    let history=new Map();
    function forget(index){
      history.delete(index);
      if(device===index){device=null;lastDir=null;active=false;}
    }
    function read(now){
      let pads;
      try {pads=Array.from(getPads()||[]).filter(p=>p&&p.connected!==false);}
      catch {pads=[];}
      const current=new Map();
      for(const p of pads){
        if(!supported(p))continue;
        const last=history.get(p.index);
        const signal=sample(p,last?.id===p.id?last?.held:null);
        current.set(p.index,{...signal,id:p.id,index:p.index});
      }
      history=current;
      const connected=[...current.values()], previous=current.get(device);
      const pick=previous?.pressed?previous:connected.find(s=>s.pressed)||
        (previous?.moving?previous:connected.find(s=>s.moving))||previous||connected[0];
      status=pick?'connected':pads.length?'unsupported':'waiting';
      if(!pick){device=null;lastDir=null;active=false;return neutral;}
      kind=padKind(pick);
      const {held,tap,stick,mira}=pick;
      const changed=pick.index!==device;
      const dpad=directions.find(name=>held[name])||null;
      const dx=Number(held.right)-Number(held.left),dy=Number(held.down)-Number(held.up);
      const diagonal=dx&&dy?Math.SQRT1_2:1;
      const move=dpad?{x:dx*diagonal,y:dy*diagonal}:stick;
      const dir=dpad||(Math.max(Math.abs(stick.x),Math.abs(stick.y))<.38?null:
        Math.abs(stick.x)>Math.abs(stick.y)?(stick.x>0?'right':'left'):(stick.y>0?'down':'up'));
      const changedDir=changed||dir!==lastDir;
      const nav=dir&&(changedDir||now>=repeatAt)&&(!changed||pick.pressed)?dir:null;
      if(changedDir)repeatAt=now+340;
      else if(nav)repeatAt=now+125;
      if(stick.x||stick.y||Object.values(held).some(Boolean))active=true;
      device=pick.index;lastDir=dir;
      return {connected:true,stick,mira,move,held,tap,dpad,nav};
    }
    const label = btn => (LABELS[kind] || LABELS.xbox)[btn] || btn.toUpperCase();
    return {read,forget,label,usePointerOrKeyboard(){active=false;},get active(){return active;},get status(){return status;},get kind(){return kind;}};
  }

  function navigate(scope,input,selector='button, a[href], input[type="range"]'){
    if(!scope||scope.hidden)return;
    const items=[...scope.querySelectorAll(selector)].filter(el=>!el.disabled&&el.getClientRects().length);
    if(!items.length)return;
    const doc=scope.ownerDocument,at=items.indexOf(doc.activeElement);
    if(input.nav){
      const horizontal=input.nav==='left'||input.nav==='right';
      const delta=input.nav==='left'||input.nav==='up'?-1:1;
      const current=items[at];
      if(horizontal&&current?.type==='range'){
        if(delta>0)current.stepUp();else current.stepDown();
        current.dispatchEvent(new Event('input',{bubbles:true}));
      }else items[at<0?(delta>0?0:items.length-1):(at+delta+items.length)%items.length].focus();
    }else if(input.tap.a){
      (items[at]||items[0]).click();
    }
  }

  const api={create,axes,navigate,arrows};
  if(typeof module!=='undefined')module.exports=api;
  else{
    const controller=create(()=>root.navigator.getGamepads?.());
    for(const event of ['keydown','pointerdown'])root.addEventListener(event,controller.usePointerOrKeyboard);
    for(const event of ['gamepadconnected','gamepaddisconnected'])root.addEventListener(event,e=>controller.forget(e.gamepad.index));
    // O navegador só acende :focus-visible quando a última entrada foi uma tecla. Para ele o controle
    // não conta, então, depois de qualquer clique no jogo, o item escolhido com o controle ficava sem
    // destaque nos menus. Enquanto o controle ou o teclado comandam, o foco dado por código aparece.
    let keyed=false;
    root.addEventListener('keydown',()=>{keyed=true;},true);
    root.addEventListener('pointerdown',()=>{keyed=false;},true);
    const focus=root.HTMLElement?.prototype.focus;
    if(focus)root.HTMLElement.prototype.focus=function(options){
      if((controller.active||keyed)&&options?.focusVisible===undefined&&this.localName!=='canvas')options={...options,focusVisible:true};
      return focus.call(this,options);
    };
    root.AuroraGamepad=Object.assign(controller,api);
  }
})(typeof window==='undefined'?globalThis:window);
