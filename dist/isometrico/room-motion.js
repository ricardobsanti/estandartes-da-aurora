/* Animação e reações visuais do Arquivo das Marés, em coordenadas do piso. */
(function (root) {
  'use strict';
  const M = root.AuroraRoomModel, R = root.AuroraRender, T = root.AuroraTuning;
  const A = root.AuroraRoomArt;
  const states = new WeakMap();
  const clamp = n => Math.min(1, Math.max(0, n));
  const tau = Math.PI * 2;
  const puddles = [[114, 264, 11, 7], [145, 288, 9, 6], [77, 293, 8, 5]];
  const wet = (w, x, y) => {
    if (w?.room?.pools && root.AuroraChapter?.wet?.(w, x, y)) return true;
    return w?.room?.id === 'archive' && puddles.some(([px, py, rx, ry]) => ((x - px) / rx) ** 2 + ((y - py) / ry) ** 2 <= 1);
  };
  const ground = (o, x, y, lift = 0) => A.point(o, x, y, M.elevation(x, y) + lift);

  function state(w) {
    let s = states.get(w);
    if (!s || s.room !== w.room) {
      s = { room: w.room, effects: [], steps: 0, actors: new WeakMap(), seen: new WeakSet() };
      states.set(w, s);
    }
    return s;
  }

  function emit(s, kind, x, y, opts = {}) {
    s.effects.push({ kind, x, y, t: 0, life: .32, ...opts });
    if (s.effects.length > 88) s.effects.shift();
  }

  function track(w, s, actor, reduced) {
    const previous = s.actors.get(actor);
    const pose = previous || { x: actor.x, y: actor.y, clock: 0, dir: actor.dir || actor.aimDir || { x: 1, y: 0 } };
    const dx = actor.x - pose.x, dy = actor.y - pose.y, distance = Math.hypot(dx, dy);
    pose.speed = distance < 24 ? distance : 0;
    if (pose.speed > .03) {
      pose.dir = { x: dx / distance, y: dy / distance };
      pose.clock += distance;
    }
    if (actor === w.hero) {
      const roll = actor.state === 'roll';
      const landing = roll && pose.state === 'roll' && pose.t < T.roll.dive && actor.t >= T.roll.dive;
      const walk = actor.state === 'move' || actor.state === 'guard';
      if (walk) s.steps += pose.speed;
      const stepDist = actor.running ? 8 : 11;
      if (!reduced && (landing || roll && pose.state !== 'roll' || walk && s.steps >= stepDist)) {
        const { x: vx, y: vy } = roll ? actor.rollDir : pose.dir;
        const onWater = wet(w, actor.x, actor.y);
        if (onWater) s.wetSteps = 6;
        const dampPrint = !onWater && s.wetSteps > 0;
        if (dampPrint) s.wetSteps--;
        emit(s, onWater ? 'water' : dampPrint ? 'damp' : 'dust', actor.x, actor.y, {
          vx: -vx, vy: -vy,
          life: onWater ? .62 : dampPrint ? 1.15 : actor.running ? .48 : .38,
          strength: roll ? 1.35 : actor.running ? 1.15 : .82,
          running: !!actor.running || roll,
        });
        s.steps = 0;
      }
      const isDash = actor.state === 'attack' && !!actor.attackStep?.dash;
      if (isDash) dashTrail(w, s, actor, reduced);
      else if (!reduced && previous && pose.speed > .05 && (roll && actor.t < T.roll.tuckEnd || actor.running) && (!s.lastGhost || actor.t - s.lastGhost >= (roll ? .03 : .055) || pose.state !== actor.state)) {
        const point = R.heroSprite(actor, w.time);
        emit(s, 'afterimage', actor.x, actor.y, { life: roll ? .2 : .14, sprite: point, lift: actor.lift });
        s.lastGhost = actor.t;
      }
    } else if (!reduced && previous && actor.type === 'eco' && actor.state === 'recover' && pose.state === 'lunge') {
      emit(s, wet(w, actor.x, actor.y) ? 'water' : 'dust', actor.x, actor.y, {
        vx: actor.dir.x, vy: actor.dir.y, strength: 1.15, life: .48
      });
    }
    Object.assign(pose, { x: actor.x, y: actor.y, state: actor.state, t: actor.t });
    s.actors.set(actor, pose);
  }

  // Passo-relâmpago (0.38.2): lampejo ao sumir, e ao reaparecer uma faixa de luz no chão com
  // vultos da Aurora espaçados pelo caminho, que somem do início para o fim.
  function dashTrail(w, s, h, reduced) {
    if (s.dashHits !== h.hits) {
      s.dashHits = h.hits; s.dashDone = false;
      s.dashSprite = R.heroSprite(h, w.time);
      emit(s, 'blink', h.x, h.y, { life: .24 });
    }
    if (s.dashDone || !h.dashFrom || !h.dashTo) return;
    s.dashDone = true;
    const { x: x0, y: y0 } = h.dashFrom, { x: x1, y: y1 } = h.dashTo, dist = Math.hypot(x1 - x0, y1 - y0);
    emit(s, 'blink', x1, y1, { life: .3, arrive: true });
    if (dist < 4) return;
    emit(s, 'streak', x0, y0, { x1, y1, life: reduced ? .3 : .55 });
    if (reduced) return;
    const n = Math.max(3, Math.min(5, Math.round(dist / 24)));
    for (let i = 0; i < n; i++) {
      const k = (i + .5) / n;
      emit(s, 'afterimage', x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, { life: .3 + .4 * k, sprite: s.dashSprite, lift: 0, dash: true, fade: .55 + .45 * k, vulto: true });
    }
  }

  function advance(w, dt, reduced) {
    const s = state(w);
    for (const f of s.effects) f.t += dt;
    s.effects = s.effects.filter(f => f.t < f.life);
    track(w, s, w.hero, reduced);
    for (const e of w.enemies) track(w, s, e, reduced);
    const h = w.hero, step = h.attackStep;
    if (h.state === 'attack' && step && h.t >= step.windup && h.t <= step.windup + step.active && s.swing !== h.hits) {
      s.swing = h.hits;
      const d = h.attackDir, D = root.AuroraDungeon;
      for (let r = 8; r <= step.reach; r += 2) {
        const x = h.x + d.x * r, y = h.y + d.y * r;
        if (!D.blockedLocal(w.room, x, y, 0, false)) continue;
        // Props quebráveis e baús já recebem os efeitos do próprio contato.
        if (D.blockedLocal({ doors: w.room.doors, props: [] }, x, y, 0, false) || D.solidAt(w.room, x, y, 0)) {
          emit(s, 'stone', x, y, { vx: -d.x, vy: -d.y, life: .24, colors: ['#eac89c', '#bac6b6', '#788b89'] });
        }
        break;
      }
    }
    for (const f of w.fx) {
      if (s.seen.has(f)) continue;
      s.seen.add(f);
      if (f.kind === 'shards') {
        const prop = w.room.props.find(p => p.broken && p.x === f.x && p.y === f.y + 6);
        const colors = prop?.kind === 'box' ? ['#9b5e44', '#d7a66c', '#624638'] : ['#ad604f', '#da8b63', '#73444b'];
        emit(s, 'debris', f.x, f.y + 6, { life: .67, vx: f.dx, vy: f.dy, colors });
      }
    }
  }

  function heroPose(w, h, reduced) {
    const pose = state(w).actors.get(h);
    const out = { x: 0, y: 0, lift: Math.round(h.lift), width: 0, height: 0, moving: h.platform ? h.moving : pose ? pose.speed > .025 : h.moving };
    if (h.state === 'attack') {
      const step = h.attackStep || T.combo[h.combo];
      const dir = M.worldToScreen(h.attackDir);
      const windup = clamp(h.t / step.windup);
      const smooth=k=>{k=clamp(k);return k*k*(3-2*k);};
      if (step.dash) {
        const slide=Math.sin(Math.PI*clamp(h.t/step.duration));
        out.x=dir.x*3.5*slide;out.y=dir.y*slide*.6+1.5*slide;
        return out;
      }
      const contact=clamp((h.t-step.windup)/step.active);
      const recovery=smooth((h.t-step.windup-step.active)/Math.max(.01,step.duration-step.windup-step.active));
      const weight=h.t<step.windup ? -(step.heavy?3:2)*smooth(windup) :
        (step.heavy?5:4)*Math.sin(contact*Math.PI/2)*(1-recovery);
      const turn=h.combo===1 ? -1 : 1;
      out.x=dir.x*weight-dir.y*turn*Math.sin(contact*Math.PI)*(1-recovery)*1.4;
      out.y=dir.y*weight*.5-(step.heavy&&h.t<step.windup?2*smooth(windup):0);
      // 0.46: sem achatar/esticar o desenho — o agachamento e o avanço já estão nos quadros do combo.
    } else if(h.state==='skill') {
      const s=T.skills[h.skill],d=M.worldToScreen(h.attackDir);
      const prep=clamp(h.t/s.windup),age=Math.max(0,h.t-s.windup);
      const fade=Math.sin(Math.PI*clamp(age/s.recover));
      if(h.skill==='whirlwind') {
        const turn=root.AuroraCombat.spinProgress(h)*Math.PI*4;
        out.x=-d.x*Math.sin(prep*Math.PI/2)*(h.skillReleased?0:2);
        out.y=h.skillReleased?1.2*fade:prep;
        if(!reduced){out.width=fade*.8;out.height=-fade*1.5;out.x+=Math.cos(turn)*fade;}
      } else {
        const push=h.skillReleased?Math.sin(Math.PI*clamp(age/.3))*3:-prep*2;
        out.x=d.x*push;out.y=d.y*push*.5;
        if(!reduced){out.height=h.skillReleased?-fade:prep;out.width=-out.height*.5;}
      }
    } else if (h.state === 'jump') {
      const k=clamp(h.t/T.jump.duration);
      out.moving = false;
      if(!reduced){
        const tuck=h.air?Math.max(0,1-Math.abs(h.air.vz)/160):Math.sin(Math.PI*k);
        out.width=2.4*tuck;
        out.height=-4*tuck;
        if(h.air)out.x=M.project(h.air.x,h.air.y).x*.021;
      }
    } else if (h.state === 'hurt') {
      const d = M.worldToScreen(h.knock);
      out.x = d.x * 4 * clamp(1 - h.t / T.hero.hurt.knock);
      out.height = -3;
      out.width = 2;
    } else if (h.state === 'guard') {
      const settle = clamp(1 - h.t / .18);
      out.height = -settle * 3.2;
      out.width = settle * 2.4;
    } else if (!reduced && h.landAge<.2 && h.state==='move') {
      const weight=Math.sin(Math.PI*clamp(h.landAge/.2));
      out.height=-4*weight;
      out.width=2.5*weight;
    } else if (!reduced && h.platform && !h.moving && h.state==='move') {
      out.x=M.project(h.platform.vx,h.platform.vy).x*.083;
    } else if (!reduced && pose?.speed > .025 && h.state === 'move') {
      const phase = h.walk / T.hero.walkFrameDistance * Math.PI / 2;
      const bounce = Math.abs(Math.sin(phase));
      const stride = bounce * (h.running ? 2.8 : 1.5);
      out.y = -stride;
      out.height = (h.running ? 1.8 : 1.0) * (bounce - .35);
      out.width = -(h.running ? 1.4 : .75) * (bounce - .35);
      out.x = h.running ? M.worldToScreen(pose.dir).x * 2.4 : 0;
    } else if (!reduced && h.state === 'move') {
      const breath = Math.sin(h.t * 3.6);
      out.height = (1 + breath) * 0.8;
      out.width = (1 - breath) * 0.35;
    }
    return out;
  }

  function pixel(g, x, y, width, height, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), width, height);
  }
  function segment(g, x, y, xx, yy, color, size = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(xx - x), Math.abs(yy - y))));
    for (let i = 0; i <= steps; i++) pixel(g, x + (xx - x) * i / steps, y + (yy - y) * i / steps, size, size, color);
  }
  function shape(g, points, color) {
    g.fillStyle = color;
    g.beginPath();
    points.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](Math.round(x), Math.round(y)));
    g.closePath();
    g.fill();
  }
  function shadow(g, x, y, rx) {
    g.fillStyle = 'rgba(4,13,24,.52)';
    g.beginPath();
    g.ellipse(x, y, rx, rx * .32, 0, 0, tau);
    g.fill();
  }

  function echo(g, e, q, w, reduced) {
    const cfg = T.enemies.eco, pose = state(w).actors.get(e);
    const c = pose?.clock || 0;
    const beat = reduced ? 0 : Math.sin(w.time * 7 + e.id * 2);
    const d = M.worldToScreen(['windup', 'lunge', 'recover'].includes(e.state) ? e.dir : pose?.dir || e.dir);
    const flash = w.time - e.hitAt < .09;
    const death = e.dying < 0 ? 0 : clamp(e.dying / T.death.pale);
    let row = 0, col = reduced ? 0 : Math.floor(c / 6 + w.time * 4 + e.id) % 4;
    let stretch = 0, lift = Math.round(2 + beat * 2), offset = 0;
    switch (e.state) {
      case 'windup':
        row = 1; col = Math.min(3, Math.floor(e.t / cfg.windup * 4));
        lift = 0; stretch = -3; offset = -4 * clamp(e.t / cfg.windup); break;
      case 'lunge':
        row = 1; col = 2; lift = reduced ? 2 : 4 + 4 * Math.sin(clamp(e.t / cfg.lunge) * Math.PI);
        stretch = 3; offset = 3; break;
      case 'recover':
        col = 2; lift = 0; stretch = -3 * (1 - clamp(e.t / cfg.recover)); break;
      case 'stagger':
        col = 0; lift = 2; stretch = -2; offset = -2; break;
    }
    const x = q.x + Math.round(d.x * offset), y = q.y - Math.round(lift);
    const sprite = flash ? R.tinted(R.assets.echo, '#fff1cf') : e.chilled > 0 ? R.tinted(R.assets.echo, '#a5ddea') : R.assets.echo;
    g.save();
    g.globalAlpha = 1 - death;
    shadow(g, q.x, q.y, 10 - lift * .2);
    if (!reduced && !death && (e.state === 'lunge' || e.state === 'chase')) {
      for (let i = 0; i < 5; i++) {
        const trail = 7 + i * 3;
        g.globalAlpha = .65 - i * .1;
        pixel(g, x - d.x * trail, y - 9 - d.y * trail + ((i + Math.floor(c)) % 4), i < 2 ? 2 : 1, 1, '#82b6c4');
      }
      g.globalAlpha = 1;
    }
    g.translate(x, y + Math.round(death * 5));
    if (d.x < -.04) g.scale(-1, 1);
    const h = Math.round(48 + stretch - death * 12), width = Math.round(48 - stretch + death * 4);
    g.drawImage(sprite, col * 48, row * 48, 48, 48, -Math.round(width / 2), 5 - h, width, h);
    g.restore();
  }

  function stone(g, x, y, width, height, facing, bright) {
    const r = Math.round(width / 2), cap = Math.max(2, Math.round(width / 5)), bevel = facing < 0 ? -cap : cap;
    shape(g, [[x-r,y-cap],[x,y-cap*2],[x+r,y-cap],[x+r,y+height],[x,y+height+cap],[x-r,y+height]], '#172734');
    shape(g, [[x-r+1,y-cap],[x,y-cap*2+1],[x+r-1,y-cap],[x+bevel,y+2],[x-r+1,y]], bright ? '#bcbba1' : '#829291');
    shape(g, [[x-r+1,y],[x+bevel,y+2],[x+bevel,y+height+1],[x-r+1,y+height-1]], '#4c6473');
    shape(g, [[x+bevel,y+2],[x+r-1,y-cap],[x+r-1,y+height-1],[x+bevel,y+height+1]], '#304956');
    segment(g, x-r+2, y+height-3, x+bevel-1, y+height-2, '#243c4a');
    pixel(g, x-r+3, y+1, 2, 1, '#a89e79');
  }

  function sentinel(g, e, q, w, reduced) {
    const cfg = root.AuroraCombat.enemyTuning(e), charging = e.state === 'telegraph';
    const power = charging ? clamp(e.t / cfg.telegraph) : 0;
    const recoil = e.state === 'recover' ? clamp(1 - e.t / .20) : 0;
    const aim = e.aim ? M.worldToScreen({ x: e.aim.x - e.x, y: e.aim.y - e.y + 22 }) : { x: 0, y: 1 };
    const facing = aim.x < 0 ? -1 : 1;
    const death = e.dying < 0 ? 0 : clamp(e.dying / T.death.pale);
    const tremor = reduced ? 0 : Math.round(Math.sin(w.time * 5 + e.id));
    const struck = w.time - e.hitAt < .09;
    const raised = e.boss ? 8 : 0;
    const coreY = q.y - 22 - raised - Math.round(power * 3) + Math.round(death * 11) + tremor;
    const x = q.x - Math.round(aim.x * recoil * 5);
    const spread = (e.boss ? 14 : 9) + Math.round(power * 5 + recoil * 3 + death * 7);
    const width = e.boss ? 5 : 0;
    g.save();
    g.globalAlpha = 1 - death;
    shadow(g, q.x, q.y, 13 + width);
    stone(g, q.x, q.y - 4, 22 + width, 3, facing, false);
    stone(g, x, q.y - 12, 14 + width, 6, facing, struck);
    stone(g, x - spread, coreY - 1, 11 + width, 10 + width, -1, struck);
    stone(g, x + spread, coreY - 3, 11 + width, 10 + width, 1, struck);
    stone(g, x, coreY - 11, 18 + width, 5, facing, struck);
    if (e.boss) {
      shape(g, [[x-11,coreY-16],[x-10,coreY-23],[x-5,coreY-18],[x,coreY-26],
        [x+5,coreY-18],[x+10,coreY-23],[x+11,coreY-16],[x,coreY-12]], '#a56c45');
      segment(g, x-8,coreY-16,x,coreY-13,'#e7bc77');
      segment(g, x,coreY-13,x+8,coreY-16,'#c78e57');
    }
    const irisX = x + Math.round(aim.x * 3), irisY = coreY + Math.round(aim.y * 2);
    const radius = (e.boss ? 6 : 4) + Math.round(power * 3);
    shape(g, [[irisX,irisY-radius-2],[irisX+radius+3,irisY],[irisX,irisY+radius+4],[irisX-radius-3,irisY]], '#152c38');
    shape(g, [[irisX,irisY-radius],[irisX+radius,irisY],[irisX,irisY+radius+2],[irisX-radius,irisY]], e.boss ? '#d78bcc' : power > .7 ? '#e5e7aa' : '#58bfb7');
    pixel(g, irisX-1, irisY-2, 3, 6, power > .7 ? '#fff1be' : '#c8f9dc');
    pixel(g, irisX-3, irisY, 7, 1, '#e3f8c9');
    if (charging && !reduced) {
      for (let i = 0; i < 7; i++) {
        const a = i * tau / 7 + w.time * 4;
        const r = 20 - power * 9 + 2 * Math.sin(a * 3);
        pixel(g, irisX + Math.cos(a) * r, irisY + Math.sin(a) * r * .6, 2, 1, i % 2 ? '#97eee0' : '#fff1ba');
      }
    }
    if (e.state === 'recover' && e.t < .16 && !reduced) {
      const k = e.t / .16, r = 4 + 10 * k;
      const launchX = q.x, launchY = q.y - 22 - raised;
      g.globalAlpha = (1 - k) * .7;
      g.strokeStyle = shotColors(e)[1];
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(launchX, launchY, r * .55, r, Math.atan2(aim.y, aim.x), 0, tau);
      g.stroke();
    }
    g.restore();
  }

  // Rastro da espada desenhado no chão. Desde a 0.46 os golpes trazem o próprio rastro em pixel art
  // (combo-fx.png, com as cores da runa); este fica só como reserva caso a folha não carregue.
  function blade(g, w, o, reduced = false) {
    const h = w.hero;
    if (h.state !== 'attack' || R.assets.comboFx) return;
    const step = h.attackStep || T.combo[h.combo];
    const t = h.t - step.windup;
    if (t < 0 || t >= step.active + .085) return;
    const angle = Math.atan2(h.attackDir.y, h.attackDir.x);
    const alpha = 1 - clamp(t / (step.active + .085));
    const prog = clamp((t + .02) / step.active);
    const wide = step.arc * Math.PI / 180;
    const sign = h.face === 'left' ? -1 : 1;
    const thrust = step.name === 'estocada';
    const z = step.heavy ? 18 - prog * 11 : 13;
    const rune = w.gear?.[w.bag?.equipment?.weapon]?.rune;
    const isEmber = rune === true || rune === 'ember';
    const isFrost = rune === 'frost';
    const coreColor = isFrost ? '#e8fbff' : isEmber ? '#ffe9a8' : '#fff3c4';
    const trailColor = isFrost ? '#4ad8ff' : isEmber ? '#ff7328' : '#ec9a53';
    g.save();
    A.floorPath(g, o); g.clip();
    if (thrust) {
      const tip = 10 + step.reach * Math.min(1, prog + .28) * .82;
      const dir = h.attackDir;
      const back = ground(o, h.x + dir.x * 11, h.y + dir.y * 11, z);
      const end = ground(o, h.x + dir.x * tip, h.y + dir.y * tip, z);
      g.globalAlpha = alpha;
      segment(g, back.x, back.y, end.x, end.y, coreColor, 2);
      segment(g, back.x-2, back.y+3, end.x-3, end.y+1, trailColor);
    } else if(step.heavy) {
      let previous=null;
      for(let n=0;n<18;n++) {
        const k=prog-n*.035;if(k<0)break;
        const r=8+step.reach*.8*k;
        const q=ground(o,h.x+h.attackDir.x*r,h.y+h.attackDir.y*r,33-27*k);
        g.globalAlpha=alpha*(1-n/19);
        if(previous)segment(g,previous.x,previous.y,q.x,q.y,trailColor,n<7?3:2);
        pixel(g,q.x,q.y,2,1,coreColor);previous=q;
      }
    } else {
      let previous=null;
      for (let n = 0; n < 24; n++) {
        const along = n / 23, sweep = prog - along * .66;
        if (sweep < -.08) continue;
        const a = angle + sign * (sweep - .48) * wide;
        const r = step.reach * (.87 + Math.sin(along * Math.PI) * .14);
        const q = ground(o, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, z + (step.heavy ? along * 9 : 0));
        g.globalAlpha = alpha * (1 - along * .78);
        if(previous)segment(g,previous.x,previous.y,q.x,q.y,trailColor,2);
        pixel(g, q.x-1, q.y, 2, 2, trailColor);previous=q;
        pixel(g, q.x-1, q.y-1, 3, 1, coreColor);
        if ((step.heavy || isEmber || isFrost) && !reduced && n % 6 === 0) {
          pixel(g, q.x + (n % 2 ? 2 : -2), q.y - 3, 2, 1, coreColor);
        }
      }
    }
    g.restore();
  }

  function ring(g, o, f, radius, color) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = i * tau / 24, x = f.x + Math.cos(a) * radius, y = f.y + Math.sin(a) * radius;
      pts.push([x, y, M.elevation(x, y) + .5]);
    }
    A.line(g, o, pts, color);
  }

  function effects(g, w, o, reduced, pass) {
    g.save();
    if (pass === 'floor') { A.floorPath(g, o); g.clip(); }
    for (const f of state(w).effects) {
      const k = clamp(f.t / f.life);
      if (f.kind === 'afterimage') {
        if (pass !== 'floor' || reduced) continue;
        const q = ground(o, f.x, f.y, f.lift), sp = f.sprite;
        g.save(); g.translate(q.x, q.y); if (sp.flip) g.scale(-1, 1);
        // Vultos do passo-relâmpago: silhueta teal firme que se desfaz em degraus (pixel art, sem desfoque).
        g.globalAlpha = f.vulto ? Math.ceil((1 - k) * 4) / 4 * .8 * f.fade : (f.dash ? .62 : .28) * (1 - k) * (f.fade ?? 1);
        g.drawImage(R.tinted(sp.img, f.vulto ? '#7ff0f0' : f.dash ? '#8ef5f0' : '#6cafb8'), sp.sx, sp.sy, sp.size, sp.size, sp.ox, sp.oy, sp.size, sp.size);
        g.restore();
        continue;
      }
      if (f.kind === 'streak') {
        // Faixa de luz do salto: brilho no chão (floor) e um fio de luz à altura do corpo (air).
        const len = Math.hypot(f.x1 - f.x, f.y1 - f.y), n = Math.max(2, Math.round(len / 2)), tail = k * 1.3 - .3;
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          if (u < tail) continue;
          const x = f.x + (f.x1 - f.x) * u, y = f.y + (f.y1 - f.y) * u, a = (1 - k) * Math.min(1, (u - tail) * 4);
          if (pass === 'floor') {
            const q = ground(o, x, y, .5);
            g.globalAlpha = a * .45; pixel(g, q.x - 1, q.y - 1, 3, 2, '#2aa0b8');
            if (i % 4 === 0) { g.globalAlpha = a * .7; pixel(g, q.x, q.y - 1, 1, 1, '#a6f6f8'); }
          } else if (!reduced) {
            const q = ground(o, x, y, 11 + Math.sin(u * 17 + f.x) * 2);
            g.globalAlpha = a * .9; pixel(g, q.x, q.y, 1, 1, u > .85 ? '#ffffff' : '#c8fdff');
            if (i % 5 === 0) { g.globalAlpha = a * .55; pixel(g, q.x, q.y - 3 - (i % 3), 1, 1, '#7ff0f0'); }
          }
        }
        g.globalAlpha = 1;
        continue;
      }
      if (f.kind === 'blink') {
        if (pass !== 'air') continue;
        // Coluna de luz que se fecha (sumir) ou se abre (reaparecer), com centelhas.
        const q = ground(o, f.x, f.y, 0), open = f.arrive ? 1 - k : k, hgt = Math.round(28 * (1 - open * .6));
        const wdt = Math.max(1, Math.round((f.arrive ? 7 * (1 - k) : 7 * (1 - k * 1.4))));
        g.globalAlpha = (1 - k) * .55; pixel(g, q.x - Math.floor(wdt / 2), q.y - hgt, wdt, hgt, '#7ff0f0');
        g.globalAlpha = (1 - k) * .95; pixel(g, q.x - 1, q.y - hgt - 2, 2, hgt + 2, '#f0ffff');
        if (!reduced) for (let i = 0; i < 10; i++) {
          const a = i * tau / 10 + f.x, r = 3 + k * (f.arrive ? 16 : 11);
          g.globalAlpha = (1 - k) * .9;
          pixel(g, q.x + Math.cos(a) * r, q.y - 12 + Math.sin(a) * r * .75 - (f.arrive ? 0 : k * 6), 1, 1, i % 2 ? '#7ff0f0' : '#f0ffff');
        }
        g.globalAlpha = 1;
        continue;
      }
      if (f.kind === 'damp') {
        if (pass !== 'floor' || reduced) continue;
        const q = ground(o, f.x, f.y, .3);
        g.globalAlpha = .42 * (1 - k);
        pixel(g, q.x - 2, q.y - 1, 4, 2, '#5aa5b5');
        continue;
      }
      if (f.kind === 'water' && pass === 'floor' && !reduced) {
        g.globalAlpha = .82 * (1 - k);
        ring(g, o, f, 3 + k * (f.running ? 18 : 13), '#d4fbf8');
        if (k > .18) {
          g.globalAlpha = .62 * (1 - k);
          ring(g, o, f, 2 + (k - .18) * (f.running ? 15 : 10), '#5ebed1');
        }
      }
      if (f.kind === 'water' ? pass !== 'air' : pass !== (f.kind === 'dust' ? 'floor' : 'air')) continue;
      if (reduced && f.kind !== 'debris') continue;
      const debris = f.kind === 'debris' || f.kind === 'stone', water = f.kind === 'water', dust = f.kind === 'dust';
      const count = reduced ? 4 : debris ? 13 : water ? (f.running ? 11 : 8) : (f.running ? 9 : 6);
      const push = f.strength ?? 1;
      for (let i = 0; i < count; i++) {
        const a = i * 2.4 + f.y, speed = (dust ? 5 + i % 4 * 4.5 : 4 + i % 4 * 5) * (debris ? 1.5 : push);
        const x = f.x + k * (Math.cos(a) * speed + f.vx * (f.running ? 16 : 11));
        const y = f.y + k * (Math.sin(a) * speed + f.vy * (f.running ? 16 : 11));
        const rise = Math.max(0, Math.sin(k * Math.PI * (water ? 1.25 : 1.38)));
        const q = ground(o, x, y, (debris ? 18 : water ? (f.running ? 14 : 10) : (f.running ? 6 : 4)) * rise * (.72 + i % 4 * .14));
        g.globalAlpha = (1 - k * k) * (debris ? .95 : water ? .9 : f.running ? .8 : .66);
        const colors = f.colors || (water ? ['#f0fffd', '#a6f2f0', '#58bdd4'] : ['#d9d2bf', '#aba695', '#768282']);
        const sz = debris && i % 3 === 0 ? 3 : (water && i % 3 === 0) || (dust && f.running && i % 2 === 0 && k < .55) ? 3 : 2;
        pixel(g, q.x, q.y, sz, water && i % 2 === 0 ? 2 : dust && sz === 3 ? 2 : 1, colors[i % colors.length]);
        if (debris && i % 3 === 0) pixel(g, q.x, q.y+1, 2, 1, '#3e3540');
      }
    }
    g.restore();
  }

  function burst(g, o, f, reduced) {
    const styles = {
      impact: [10, .18, '#fff6c7', '#ed9e61', 13],
      block: [10, .25, '#d4f7fb', '#74a9dd', 11],
      parry: [12, .45, '#fff4ca', '#f6b761', 22],
      pop: [8, .25, '#defbf2', '#6bcfc1', 12],
      puff: [16, .45, '#c8f0e8', '#6786a5', 15],
      chestOpen: [18, .55, '#fff1b8', '#f3b15b', 19],
      splash: [12, .5, '#a2e0d5', '#476e81', 15]
    };
    let [z, life, pale, tint, radius] = styles[f.kind];
    if(f.kind==='impact') {
      radius*=f.weight??1;
      if(f.element==='ember'){pale='#fff1b9';tint='#f17539';}
      if(f.element==='frost'){pale='#e8ffff';tint='#71c9ec';}
    }
    const k = clamp(f.t / life);
    if (k >= 1) return;
    const q = ground(o, f.targetX ?? f.x, f.targetY ?? f.y + z * .65, f.targetZ ?? z);
    const direction = f.angle ?? Math.atan2(f.dy || 0, f.dx || 1);
    const d = M.worldToScreen({ x: Math.cos(direction), y: Math.sin(direction) });
    const n = reduced ? 4 : 10;
    g.save();
    g.globalAlpha = 1 - k;
    if (k < .36 && !['puff', 'splash'].includes(f.kind)) {
      pixel(g, q.x-1, q.y-4, 3, 9, pale);
      pixel(g, q.x-4, q.y-1, 9, 3, pale);
      pixel(g, q.x-2, q.y-2, 5, 5, '#fff9dc');
    }
    for (let i = 0; i < n; i++) {
      const a = i * tau / n + f.x;
      const r = (3 + k * radius) * (.57 + (i % 4) * .16);
      const side = f.kind === 'impact' || f.kind === 'splash' ? k * 7 : 0;
      const x = q.x + Math.cos(a) * r + d.x * side, y = q.y + Math.sin(a) * r * .63 + d.y * side - k * (f.kind === 'chestOpen' ? 13 : 2);
      const tail = (1 - k) * (i % 3 + 1);
      segment(g, x - Math.cos(a) * tail, y - Math.sin(a) * tail, x, y, i % 3 ? tint : pale, i % 3 ? 1 : 2);
    }
    g.restore();
  }

  const shotColors = p => {
    if (p.reflected) return ['#fff5cb', '#ffc779', '#ae5c37'];
    if (p.skin === 'spore') return ['#fff2ce', '#efb68f', '#a7547d'];
    if (p.skin === 'glass') {
      const tint = root.AuroraGardensArt.palette(p.bossPhase);
      return [tint.white, tint.light, tint.shadow];
    }
    if (p.bossPhase && root.AuroraVigia) {
      const tint = root.AuroraVigia.palette(p.bossPhase);
      return [tint.white,tint.light,tint.shadow];
    }
    return p.boss ? ['#fff0ef', '#ee9edf', '#775cc5'] : ['#edfff0', '#8cebd8', '#478cac'];
  };

  function shotHeight(age, p) {
    const descent = clamp(1 - (age + (p.reflectedAt ?? 0)) / .25);
    return 8 + (p.bossPhase ? 31 + (p.bossPhase-1)*4 : p.boss ? 22 : 14) * descent ** 2;
  }

  function shotPosition(o,x,y,age,p) {
    const lift=shotHeight(age,p);
    // Compensa o deslocamento lateral da projeção junto ao núcleo.
    const nudge=p.bossPhase?Math.max(0,lift-22)*M.K:0;
    const q=M.project(x,y+lift,M.elevation(x,y+lift)+lift);
    return {x:o.x+q.x+nudge,y:o.y+q.y};
  }
  function shotPoint(o,p,back=0) {
    return shotPosition(o,p.x-p.vx*back,p.y-p.vy*back,p.t-back,p);
  }

  function projectile(g, o, p, reduced) {
    const [white, color, tail] = shotColors(p);
    const q = shotPoint(o, p);
    const prev = shotPoint(o, p, Math.min(.028, p.t));
    const d = p.t > .006 ? { x:q.x-prev.x, y:q.y-prev.y } : M.project(p.vx,p.vy);
    const angle = Math.atan2(d.y, d.x);
    const phase = reduced ? 0 : p.t * 23;
    const length = Math.min(p.t, reduced ? .09 : .30);
    const radius = (p.boss ? 4.7 : 3.8) + Math.sin(phase) * .55;
    g.save();
    for (let band = 0; band < (reduced ? 1 : 2); band++) {
      for (let i = 12; i > 0; i--) {
        const a = i / 12, b = (i - 1) / 12;
        const first = shotPoint(o, p, a * length), next = shotPoint(o, p, b * length);
        const sway = s => reduced ? 0 : Math.sin(phase - s * 7 + band * Math.PI) * (2.4 + 2 * s);
        g.beginPath();
        g.moveTo(first.x - Math.sin(angle)*sway(a), first.y + Math.cos(angle)*sway(a));
        g.lineTo(next.x - Math.sin(angle)*sway(b), next.y + Math.cos(angle)*sway(b));
        g.globalAlpha = (1 - a) ** 1.4 * (band ? .78 : .67);
        g.strokeStyle = band ? color : tail;
        g.lineWidth = 1 + (1 - a) * (band ? 1.5 : 4.8);
        g.lineCap = 'round';
        g.stroke();
      }
    }
    if (!reduced && length > .025) {
      for (let i = 0; i < 5; i++) {
        const k = (p.t * 4.6 + i * .2) % 1;
        const mote = shotPoint(o, p, length * k);
        const spread = Math.sin(i * 8.2 + phase * .35) * (3 + k * 7);
        g.globalAlpha = (1 - k) * .75;
        pixel(g, mote.x-Math.sin(angle)*spread, mote.y+Math.cos(angle)*spread, i % 2 ? 1 : 2, 1, i % 2 ? color : white);
      }
    }
    g.globalAlpha = 1;
    root.AuroraLumen.glow(g, q.x, q.y, radius * 3.4, color, .37);
    g.translate(q.x,q.y);
    g.rotate(angle);
    g.fillStyle = tail;
    g.beginPath();
    g.moveTo(radius * 1.65,0);
    g.quadraticCurveTo(radius * .2,-radius * 1.4,-radius * 1.8,-radius*.26);
    g.quadraticCurveTo(-radius * .4,radius * 1.35,radius * 1.65,0);
    g.fill();
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(.3,0,radius*1.18,radius*.77,0,0,tau);
    g.fill();
    g.fillStyle = white;
    g.beginPath();
    g.ellipse(radius*.39,-.55,radius*.62,radius*(.40+Math.cos(phase)*.07),0,0,tau);
    g.fill();
    g.restore();
  }

  function shotImpact(g, o, f, reduced) {
    const p = f.shot, q = shotPoint(o, p), [white, color, tail] = shotColors(p);
    const k = clamp(f.t / .25), d = M.worldToScreen({ x:p.vx, y:p.vy });
    g.save();
    g.globalAlpha = (1-k)*.85;
    g.lineWidth = 1;
    g.strokeStyle = color;
    g.beginPath();
    g.ellipse(q.x,q.y, 2+9*k,3+13*k,Math.atan2(d.y,d.x),0,tau);
    g.stroke();
    for (let n = 0; n < (reduced ? 4 : 10); n++) {
      const a = n * 2.4, r = 3 + (9+n%3*4) * (1-(1-k)**2);
      const x=q.x+Math.cos(a)*r-d.x*k*5, y=q.y+Math.sin(a)*r*.72+d.y*k*2;
      pixel(g,x,y,n%2?1:2,1,[white,color,tail][n%3]);
    }
    g.restore();
  }

  function scroll(g, o, s, time, reduced) {
    const floor = ground(o, s.x, s.y);
    const k = reduced ? 0 : (time - s.born) * 3.2;
    const q = { x: floor.x, y: floor.y - 9 - Math.round(Math.sin(k) * 2) };
    shadow(g, floor.x, floor.y, 8);
    root.AuroraLumen.glow(g, q.x, q.y, 19, '#e9ba72', .46);
    shape(g, [[q.x-10,q.y],[q.x+3,q.y-8],[q.x+11,q.y-3],[q.x+10,q.y+2],[q.x-3,q.y+9],[q.x-11,q.y+4]], '#372833');
    shape(g, [[q.x-9,q.y],[q.x+3,q.y-7],[q.x+9,q.y-3],[q.x-3,q.y+5]], '#f3dfaa');
    shape(g, [[q.x-9,q.y],[q.x-3,q.y+5],[q.x+9,q.y-2],[q.x+9,q.y+1],[q.x-3,q.y+8],[q.x-9,q.y+3]], '#b58455');
    segment(g,q.x-5,q.y+1,q.x+4,q.y-4,'#96704c');
    pixel(g,q.x-1,q.y,4,3,'#a74d4e');
    pixel(g,q.x,q.y,2,1,'#ec9971');
    if (!reduced) {
      for (let i = 0; i < 4; i++) {
        const a = k + i * tau / 4;
        pixel(g,q.x + Math.cos(a)*13,q.y-3 + Math.sin(a)*5,1,1,'#ffe9aa');
      }
    }
  }

  function foliage(w, x, y, reduced) {
    if (reduced) return 0;
    const pose = state(w).actors.get(w.hero);
    if (!pose) return 0;
    const d = Math.hypot(x - w.hero.x, y - w.hero.y);
    const bend = clamp((27 - d) / 16) * (w.hero.state === 'roll' || w.hero.running ? 4 : 2.5);
    return Math.round(M.worldToScreen(pose.dir).x * bend);
  }

  root.AuroraRoomMotion = { advance, heroPose, echo, sentinel, blade, burst, effects, puddles, foliage, projectile, shotHeight, shotPosition, shotImpact, scroll };
})(window);
