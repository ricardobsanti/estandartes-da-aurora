/* Pixel art nativa dos Jardins de Vidro. A âncora de cada sprite fica no chão. */
(function (root) {
  'use strict';
  const { frame, panel, path, dots } = root.AuroraCreatures.pixels;
  const { blit, bounds } = root.AuroraCreatures;
  const { encounter } = root.AuroraGardens;
  const palette = (phase = 1) => encounter.phases[phase - 1] || encounter.phases[0];
  const ink = '#17252e', bark = '#553d40', wood = '#896351';
  const moss = '#456f58', jade = '#57977a', mint = '#92d3a4', pearl = '#eef4c2';
  const wine = '#4b304e', rose = '#c26e9e', petal = '#e59fb2';
  const crown = '#826057', gold = '#d8a269';
  const art = {};

  function thorn(step, pose) {
    return frame(68, 51, c => {
      const stride=[0,3,0,-3][step];
      const crouch=pose==='windup'?4:pose==='lunge'?2:pose==='recover'?5:0;
      const lean=pose==='lunge'?11:pose==='windup'?-3:pose==='recover'?3:0;
      const rise=crouch+(step%2);
      const dark='#26473f', fern='#447855', moss='#739858', lime='#b3cb73';
      const sap=pose==='windup'||pose==='lunge'?'#ffce71':'#c4eb80';
      const root='#5e4940',lip='#392f33',wood='#956747';

      // As raízes mantêm os pés no chão enquanto a carapaça se dobra.
      panel(c,[[35,32],[44,35],[46+stride,42],[49+stride,44],[47+stride,46],[39+stride,45],[33,40]],root,ink);
      path(c,[[38,37],[41+stride,41],[45+stride,44]],wood);
      panel(c,[[19,27],[13,25],[7,26],[3,22],[5,17],[8,21],[16,20],[23,22]],fern,dark);
      path(c,[[5,22],[8,24],[14,22],[19,23]],moss);
      panel(c,[[17,28],[26,26],[33,33],[28,40],[22-stride,43],[19-stride,47],[11-stride,47],[10-stride,44],[17-stride,41]],root,ink);
      panel(c,[[17,34],[25,30],[28,34],[23,40],[17-stride,43],[14-stride,45],[13-stride,44],[17-stride,39]],wood);
      dots(c,[[14-stride,45],[17-stride,45],[45+stride,44],[12,24]],'#d6ae78');
      const armor=(pts,fill,edge=ink)=>panel(c,pts.map(([x,y])=>[x+lean,y+rise]),fill,edge);
      const vein=(pts,fill)=>path(c,pts.map(([x,y])=>[x+lean,y+rise]),fill);
      armor([[9,24],[13,16],[19,15],[20,10],[24,7],[23,16],[29,15],[30,26],[21,33],[14,31]],dark);
      armor([[10,24],[16,18],[20,17],[23,11],[22,21],[27,22],[22,28],[16,30]],fern,null);
      vein([[11,24],[16,22],[20,20],[21,15]],moss);
      armor([[19,15],[23,7],[29,9],[32,2],[35,10],[40,6],[42,15],[45,12],[48,17],[50,24],[46,30],[32,35],[21,27]],dark);
      armor([[20,16],[24,9],[28,12],[32,5],[34,13],[39,9],[40,16],[45,14],[48,19],[44,24],[32,29],[24,26]],fern,null);
      armor([[22,16],[25,11],[28,14],[32,8],[33,15],[39,12],[38,17],[31,20],[27,24],[23,24]],moss,null);
      vein([[24,16],[27,16],[31,12],[32,13]],lime);
      vein([[32,20],[37,18],[42,18],[46,20]],'#89ac6b');
      armor([[32,25],[37,20],[45,19],[50,21],[49,29],[45,34],[38,36],[32,32]],lip);
      armor([[36,25],[40,22],[45,21],[48,23],[46,25],[42,25],[38,29]],wood,null);
      vein([[36,29],[38,29],[43,25],[47,25]],sap);
      c.rect(44+lean,23+rise,3,2,pose==='windup'?'#fff3b9':sap);
      armor([[35,33],[38,29],[41,29],[42,32],[47,27],[50,29],[46,34],[39,37]],root);
      vein([[37,34],[41,34],[46,31]],'#d3b67d');
      dots(c,[[28+lean,20+rise],[26+lean,21+rise],[34+lean,18+rise],[39+lean,16+rise],
        [24+lean,24+rise],[43+lean,19+rise],[46+lean,29+rise],[41+lean,31+rise]],lime);
      if(pose==='windup')vein([[18,25],[24,23],[26,18],[32,16]],sap);
    });
  }

  function spore(step, pose) {
    return frame(53, 51, c => {
      const rise = pose === 'charge' ? 3 : pose === 'recoil' ? -2 : step;
      panel(c, [[22,31],[30,30],[32,37],[37,40],[35,44],[28,42],[25,38],[22,43],[16,44],[13,42],[19,38]], bark, ink);
      panel(c, [[23,27],[29,27],[33,35],[30,40],[20,39],[19,35]], jade, ink);
      path(c, [[23,30],[22,35],[26,37],[29,35]], mint);
      panel(c, [[19,34],[9,31-step],[5,26-step],[11,25-step],[17,28],[23,29]], moss, ink);
      panel(c, [[31,32],[42,24+step],[47,24+step],[44,30+step],[39,34],[31,36]], jade, ink);
      path(c, [[7,27-step],[13,28-step],[19,32]], mint);
      path(c, [[33,34],[40,30],[44,26+step]], mint);
      const cap = (pts, fill, edge = ink) => panel(c, pts.map(([x,y]) => [x,y-rise]), fill, edge);
      cap([[8,24],[9,17],[15,9],[23,5],[31,6],[41,12],[45,20],[44,24],[36,28],[19,29],[12,27]], wine);
      cap([[9,21],[13,13],[22,7],[31,7],[40,13],[43,19],[36,17],[29,21],[19,22]], rose, null);
      cap([[13,16],[17,11],[23,8],[30,8],[34,11],[26,12],[20,16]], petal, null);
      const glow = pose === 'charge' ? '#fff0b5' : '#e2a97a';
      cap([[15,23],[23,19],[30,20],[37,18],[40,23],[36,26],[24,28],[17,26]], '#50364a');
      path(c, [[17,24-rise],[23,22-rise],[29,23-rise],[36,21-rise]], glow);
      c.rect(26, 22 - rise, 5, 4, pose === 'charge' ? '#ffef99' : '#b77b6c');
      c.rect(27, 23 - rise, 3, 2, pose === 'charge' ? '#ffffdd' : '#eabd80');
      dots(c, [[14,17-rise],[19,13-rise],[21,13-rise],[32,12-rise],[38,16-rise],[11,21-rise]], '#ffcfbe');
    });
  }

  function regent(phase, beat, pose) {
    return frame(91, 87, c => {
      const p = palette(phase), rise = pose === 'cast' ? 3 : beat;
      const base = phase === 1 ? moss : phase === 2 ? wine : '#563843';
      const plate = phase === 1 ? jade : phase === 2 ? '#9b5b89' : '#a96258';
      const active = pose === 'cast' || pose === 'shot';
      const lifted = (pts, fill, edge = ink) => panel(c, pts.map(([x,y])=>[x,y-rise]), fill, edge);
      panel(c, [[29,56],[42,54],[48,65],[39,76],[32,77],[27,82],[14,82],[13,79],[25,73]], bark, ink);
      panel(c, [[53,54],[62,57],[65,70],[76,77],[75,82],[63,80],[55,74],[50,65]], '#473743', ink);
      path(c, [[17,79],[26,77],[32,72],[35,62]], wood);
      path(c, [[53,63],[59,70],[69,76],[74,80]], wood);
      lifted([[26,31],[39,19],[54,20],[66,29],[68,50],[59,64],[49,73],[37,68],[24,55]], base);
      lifted([[29,40],[36,28],[50,22],[62,30],[60,43],[52,57],[43,66],[34,61]], wood);
      lifted([[27,35],[21,33],[14,37],[12,45],[18,52],[16,61],[9,65],[14,69],[26,63],[30,49],[34,43]], plate);
      lifted([[59,35],[69,30],[77,35],[81,46],[77,56],[81,63],[76,70],[68,62],[65,50],[59,44]], base);
      lifted([[15,45],[19,37],[26,36],[32,40],[24,45],[23,55],[17,60],[19,48]], jade, null);
      lifted([[68,35],[76,38],[79,45],[76,50],[74,45],[67,42]], plate, null);
      lifted([[34,39],[44,32],[54,35],[58,43],[54,55],[47,60],[38,54]], '#203c42');
      const open = phase === 3 || pose === 'shot' || pose === 'cast';
      const width = open ? 7 : phase + 2;
      lifted([[46,36],[46+width,43],[49+width,50],[46,56],[46-width,50],[46-width,43]], active ? p.light : p.shadow);
      lifted([[46,39],[46+width-2,45],[46,53],[48-width,46]], active ? p.white : p.light, null);
      path(c, [[38,52-rise],[34,59-rise],[39,62-rise]], gold);
      path(c, [[53,52-rise],[57,57-rise],[54,61-rise]], gold);
      lifted([[33,30],[33,18],[38,11],[42,10],[46,6],[51,12],[56,9],[61,17],[60,28],[55,36],[45,38],[38,36]], crown);
      lifted([[35,21],[41,13],[47,11],[53,15],[56,20],[55,24],[48,25],[41,23]], plate, null);
      lifted([[36,26],[44,24],[53,26],[56,32],[51,34],[42,33]], '#322f3a', null);
      c.rect(40,27-rise,3,2,p.light); c.rect(48,28-rise,4,2,p.white);
      for (const side of [-1,1]) {
        const tip = 45 + side * (phase === 1 ? 23 : 30), x = 45 + side * 12, lift = side > 0 ? 3 : 0;
        lifted([[x,21],[x+side*4,13],[tip,6+lift],[tip+side*3,8+lift],[x+side*7,16],[x+side*4,23]], phase === 1 ? jade : plate);
        path(c, [[x,18-rise],[x+side*6,13-rise],[tip,8+lift-rise]], p.light);
        if (phase === 2) lifted([[tip,13+lift],[tip+side*6,10+lift],[tip+side*5,17+lift],[tip,23+lift],[tip-side*4,20+lift]], rose);
        if (phase === 3) lifted([[tip,9+lift],[tip+side*7,4+lift],[tip+side*4,14+lift],[tip,21+lift],[tip-side*3,16+lift]], gold);
      }
      dots(c, [[19,44-rise],[22,47-rise],[17,55-rise],[72,43-rise],[76,45-rise],[65,49-rise],[27,56-rise],[58,53-rise]], p.light);
      if (phase > 1) {
        for (const [x,y] of [[26,29],[66,25],[28,49],[65,52]]) {
          lifted([[x-4,y],[x,y-7],[x+3,y-2],[x+4,y+3],[x,y+5]], phase === 2 ? petal : gold);
          dots(c, [[x,y-3-rise],[x+1,y-2-rise]], p.white);
        }
      }
    });
  }

  function sheet(type) {
    if (art[type]) return art[type];
    if (type === 'espinheiro') return (art[type] = { anchor: [29,46], walk: [0,1,2,3].map(step=>thorn(step)), windup: thorn(0,'windup'), lunge: thorn(2,'lunge'), recover: thorn(0,'recover') });
    if (type === 'esporeira') return (art[type] = { anchor: [26,44], walk: [spore(0),spore(2)], telegraph: spore(0,'charge'), recover: spore(0,'recoil') });
    if (type === 'regente') return (art[type] = { anchor: [45,81], phases: [1,2,3].map(n => ({
      walk: [regent(n,0),regent(n,1)], cast: regent(n,0,'cast'), telegraph: regent(n,2,'shot'), recover: regent(n,-1,'shot'),
    })) });
    return null;
  }

  function enemy(g, e, q, w, reduced) {
    const data = sheet(e.type);
    if (!data) return false;
    const phase = w.bossState?.phase || 1;
    const boss = e.type === 'regente';
    const sprites = boss ? data.phases[phase - 1] : data;
    const pose = boss && w.bossState?.cast ? 'cast' : e.state;
    const i = reduced ? 0 : Math.floor(w.time * (e.state === 'chase' || e.walking ? 9 : 3) + e.id) % sprites.walk.length;
    const img = sprites[pose] || sprites.walk[i];
    const death = e.dying < 0 ? 0 : Math.min(1, e.dying / root.AuroraTuning.death.pale);
    const flip = e.type === 'espinheiro' && root.AuroraRoomModel.worldToScreen(e.dir).x < 0;
    g.save();
    g.globalAlpha *= 1 - death;
    g.fillStyle = 'rgba(5,14,23,.48)';
    g.beginPath(); g.ellipse(q.x, q.y, boss ? 23 : 12, boss ? 8 : 4, 0, 0, Math.PI * 2); g.fill();
    if (pose === 'cast' || pose === 'telegraph') {
      const col = boss ? palette(phase).light : '#f4cb96';
      root.AuroraLumen.glow(g, q.x, q.y - (boss ? 36 : 21), boss ? 28 : 13, col, .32);
    }
    if (!reduced && e.type==='espinheiro' && pose==='lunge') {
      const d=root.AuroraRoomModel.worldToScreen(e.dir);
      for(const [dist,alpha] of [[14,.14],[7,.27]]){
        g.save();g.globalAlpha*=alpha;
        blit(g,img,q.x-d.x*dist,q.y-d.y*dist,...data.anchor,flip);
        g.restore();
      }
    }
    const fx = w.time - e.hitAt < .09 ? 'flash' : e.chilled > 0 ? 'cold' : null;
    blit(g, img, q.x, q.y + 3 * death, ...data.anchor, flip, fx);
    g.restore();
    return true;
  }

  function portrait(g, type, size) {
    const data = sheet(type);
    if (!data) return false;
    const img = data.walk?.[0] || data.phases[1].walk[0];
    const [x,y,w,h] = bounds(img), s = Math.min((size-5)/w,(size-5)/h);
    const dw = Math.round(w*s), dh = Math.round(h*s);
    g.drawImage(img,x,y,w,h,Math.floor((size-dw)/2),Math.floor((size-dh)/2),dw,dh);
    return true;
  }

  root.AuroraGardensArt = { enemy, portrait, palette, sheet };
})(window);
