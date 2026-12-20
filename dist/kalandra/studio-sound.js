/* Original studio sting: crystal assembly, restrained impact and a short musical signature. */
(function(root){
  'use strict';
  function play(audio,{reduced=false}={}){
    const e=audio?.engine;
    if(!e?.live)return {started:false,stop(){}};
    const ctx=e.ctx,mix=e.gainNode(.72);mix.connect(e.buses.sfx);
    const start=ctx.currentTime+.025,notes=[];let stopped=false;
    const tone=(time,options)=>{const node=e.tone(mix,{...options,at:start+time});if(node)notes.push(node);};
    const bell=(time,midi,volume=.035,length=1.7,pan=0)=>e.bell(mix,midi,start+time,volume,pan,length);
    const burst=(time,options)=>e.burst(mix,{...options,at:start+time});
    if(reduced){
      tone(.02,{f:82,end:55,type:'sine',a:.006,d:.5,v:.1});
      [69,76,81].forEach((note,i)=>bell(.08+i*.12,note,.035,1.1));
      bell(.5,93,.013,.7);
    }else{
      burst(.5,{f:380,to:3200,q:.7,a:.9,d:.5,v:.055});
      [88,91,93,95,98,100,103].forEach((note,i)=>bell(.65+i*.17,note,.013,1.1,i%2?.35:-.35));
      tone(1.9,{f:55,end:36,a:.008,d:1.9,v:.17});
      tone(1.9,{f:110,type:'triangle',a:.004,d:.75,v:.045});
      burst(1.9,{f:1000,to:170,q:.6,a:.003,d:.55,v:.09});
      [64,69,76,81].forEach((note,i)=>bell(2.15+i*.13,note,.038,1.8,i%2?.18:-.18));
      for(let i=0;i<9;i++)tone(2.95+i*.075,{f:1250+(i%3)*95,type:'triangle',a:.001,d:.027,v:.009});
      bell(3.3,93,.022,2.0);
      burst(5,{type:'highpass',f:1700,to:650,q:.5,a:.03,d:.38,v:.025});
    }
    function stop(){
      if(stopped)return;stopped=true;
      const now=ctx.currentTime;mix.gain.cancelScheduledValues(now);mix.gain.setValueAtTime(mix.gain.value,now);mix.gain.linearRampToValueAtTime(0,now+.045);
      for(const note of notes)try{note.stop(now+.05);}catch{}
      setTimeout(()=>mix.disconnect(),70);
    }
    return {started:true,stop};
  }
  root.AuroraStudioSound={play};
  if(typeof module!=='undefined')module.exports={play};
})(typeof window==='undefined'?globalThis:window);
