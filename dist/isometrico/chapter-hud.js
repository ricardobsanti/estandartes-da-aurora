/* HUD do capítulo, na camada nítida: cartão de sala, apresentação do chefe e minimapa. */
(function (root) {
  'use strict';
  const D = root.AuroraDungeon;
  const ease = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
  const FONT = 'Pixelify, monospace';

  function outline(g, text, x, y, fill, width = 4) {
    g.lineJoin = 'round'; g.lineWidth = width; g.strokeStyle = '#050810';
    g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y);
  }

  function banner(g, w, hud) {
    const b = w.roomBanner;
    if (!b) return;
    const room = b.room, boss = room.boss && !room.cleared, hold = boss ? 3.2 : room.seenTwice ? 1.4 : 2.6;
    const encounter = w.floor.encounter;
    const headline = boss ? (encounter?.title || 'Vigia do Selo').toUpperCase() : room.title;
    const caption = boss ? encounter?.caption || 'Guardião do Selo das Marés' : w.floor.label.split(' · ').reverse().join(' · ');
    const accent = boss ? encounter?.phases[1].light || '#c99bff' : '#f2cf88';
    const t = b.t;
    if (t > hold + .7) { if (!room.seenTwice) room.seenTwice = true; w.roomBanner = null; return; }
    const a = t < .35 ? ease(t / .35) : t > hold ? 1 - ease((t - hold) / .7) : 1;
    const cx = hud.w / 2, cy = hud.h * (boss ? .3 : .24), u = Math.min(hud.w / 960, hud.h / 540);
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
    // Faixa de fundo suave, sem caixa: só um degradê horizontal.
    const band = g.createLinearGradient(cx - 420 * u, 0, cx + 420 * u, 0);
    band.addColorStop(0, 'rgba(5,8,16,0)'); band.addColorStop(.5, boss ? 'rgba(30,8,40,.62)' : 'rgba(5,8,16,.55)'); band.addColorStop(1, 'rgba(5,8,16,0)');
    g.fillStyle = band; g.fillRect(cx - 420 * u, cy - 58 * u, 840 * u, 124 * u);
    const slide = (1 - ease(t / .5)) * 24 * u;
    g.font = `${Math.round(13 * u)}px ${FONT}`;
    outline(g, caption.toUpperCase(), cx, cy - 34 * u, accent, 3 * u);
    let fontSize = Math.round((boss ? 52 : 40) * u);
    g.font = `${fontSize}px ${FONT}`;
    const maxWidth = hud.w * .86;
    if (g.measureText(headline).width > maxWidth) {
      fontSize = Math.floor(fontSize * maxWidth / g.measureText(headline).width);
      g.font = `${fontSize}px ${FONT}`;
    }
    outline(g, headline, cx + slide, cy + 4 * u, boss ? '#ffe6ff' : '#fff3d6', 6 * u);
    const lw = Math.min(300 * u, g.measureText(headline).width * .7) * ease(t / .6);
    const grad = g.createLinearGradient(cx - lw, 0, cx + lw, 0);
    grad.addColorStop(0, 'rgba(242,207,136,0)'); grad.addColorStop(.5, accent); grad.addColorStop(1, 'rgba(242,207,136,0)');
    g.fillStyle = grad; g.fillRect(cx - lw, cy + 30 * u, lw * 2, 2 * u);
    g.fillRect(cx - 3 * u, cy + 27 * u, 6 * u, 6 * u);
    if (room.subtitle && !boss) { g.font = `${Math.round(15 * u)}px ${FONT}`; outline(g, room.subtitle, cx, cy + 48 * u, '#c7dcdf', 3 * u); }
    g.restore();
  }

  function minimap(g, w, hud) {
    const floor = w.floor;
    if (!floor?.chapter) return;
    const rooms = [...floor.rooms.values()].filter(r=>!r.secret || r.discovered);
    const known = rooms.filter(r => r.visited || Object.keys(r.doors).some(d => D.neighbor(floor, r, d)?.visited));
    const u = Math.max(.75, Math.min(hud.w / 960, hud.h / 540)), cell = 22 * u, gap = 8 * u;
    const xs = rooms.map(r => r.gx), ys = rooms.map(r => r.gy), minX = Math.min(...xs), minY = Math.min(...ys), maxX = Math.max(...xs);
    const touch = document.body.classList.contains('touch');
    const ox = hud.w - (maxX - minX + 1) * (cell + gap) - 18 * u, oy = (touch ? 70 : 64) * u;
    const at = r => ({ x: ox + (r.gx - minX) * (cell + gap), y: oy + (r.gy - minY) * (cell + gap) });
    g.save();
    // Halo escuro atrás do mapa, sem moldura.
    const cx = ox + ((maxX - minX + 1) * (cell + gap)) / 2, cy = oy + 1.5 * (cell + gap);
    const halo = g.createRadialGradient(cx, cy, 10, cx, cy, 110 * u);
    halo.addColorStop(0, 'rgba(5,8,16,.55)'); halo.addColorStop(1, 'rgba(5,8,16,0)');
    g.fillStyle = halo; g.fillRect(cx - 120 * u, cy - 110 * u, 240 * u, 220 * u);
    g.lineWidth = 3 * u; g.strokeStyle = '#6d5a42';
    for (const r of known) if (r.visited) for (const d of Object.keys(r.doors)) {
      const [dx, dy] = D.STEP[d], p = at(r);
      g.beginPath(); g.moveTo(p.x + cell / 2, p.y + cell / 2); g.lineTo(p.x + cell / 2 + dx * (cell / 2 + gap), p.y + cell / 2 + dy * (cell / 2 + gap)); g.stroke();
    }
    const pulse = .6 + .4 * Math.sin(performance.now() / 260);
    for (const r of known) {
      const p = at(r), here = r === w.room;
      g.fillStyle = here ? `rgba(242,160,74,${.75 + .25 * pulse})` : r.visited ? (r.cleared ? '#6f8a86' : '#8a5c4a') : 'rgba(111,138,134,.28)';
      g.fillRect(p.x, p.y, cell, cell);
      g.strokeStyle = '#050810'; g.lineWidth = 2 * u; g.strokeRect(p.x, p.y, cell, cell);
      if (r.boss && !r.cleared && !here) {
        g.save();
        g.strokeStyle = `rgba(231,184,255,${0.35 + 0.45 * pulse})`;
        g.lineWidth = 2 * u;
        g.strokeRect(p.x - 2 * u, p.y - 2 * u, cell + 4 * u, cell + 4 * u);
        g.restore();
      }
      if (here) { g.strokeStyle = '#fff3d6'; g.lineWidth = 1.5 * u; g.strokeRect(p.x - 3 * u, p.y - 3 * u, cell + 6 * u, cell + 6 * u); }
      g.font = `${Math.round(12 * u)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const icon = r.boss ? '♛' : r.secret ? '✧' : ['vault', 'dew'].includes(r.theme) ? '◆' : r.sealed && r.visited ? '✦' : '';
      if (icon && (r.visited || r.boss)) outline(g, icon, p.x + cell / 2, p.y + cell / 2 + 1, r.boss ? '#e7b8ff' : '#f2cf88', 3 * u);
    }
    // Contador colado ao mapa: centralizado sob as salas já conhecidas, não na borda da tela.
    const seen = known.length ? known : [w.room], pts = seen.map(at);
    const left = Math.min(...pts.map(p => p.x)), right = Math.max(...pts.map(p => p.x)) + cell;
    const bottom = Math.max(...pts.map(p => p.y)) + cell;
    const cleared = rooms.filter(r => r.cleared).length;
    g.font = `${Math.round(11 * u)}px ${FONT}`; g.textBaseline = 'top';
    const text = `${cleared}/${rooms.length} salas`, half = g.measureText(text).width / 2 + 4 * u;
    const tx = Math.min(hud.w - 10 * u - half, Math.max((left + right) / 2, left + half - cell / 2));
    g.textAlign = 'center';
    outline(g, text, tx, bottom + 7 * u, '#c7dcdf', 2.5 * u);
    g.restore();
  }

  function draw(g, w, hud) {
    if (!w?.floor?.chapter) return;
    minimap(g, w, hud);
    banner(g, w, hud);
  }

  root.AuroraChapterHud = { draw };
})(window);
