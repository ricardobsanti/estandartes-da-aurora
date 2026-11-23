// Grava quadros do herói em sequência (caminhada, combo, rolamento) a partir do jogo real.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const p = await b.newPage({ viewport: { width: 960, height: 576 } });
  await p.goto('http://127.0.0.1:4173/masmorra/');
  await p.waitForFunction(() => !document.getElementById('play').disabled);
  await p.click('#play');
  await p.waitForTimeout(800);
  const frames = [];
  const grab = async () => {
    const h = await p.evaluate(() => { const w = auroraDungeon.world, v = auroraDungeon.view; return { x: w.hero.x + (v.w - 480) / 2, y: w.hero.y + (v.h - 288) / 2, s: 960 / v.w, st: w.hero.state + (w.hero.state === 'attack' ? w.hero.combo : '') + ' ' + w.hero.t.toFixed(2) }; });
    frames.push({ buf: await p.screenshot({ clip: { x: Math.max(0, h.x * h.s - 90), y: Math.max(0, h.y * h.s - 110), width: 180, height: 140 } }), st: h.st });
  };
  await p.keyboard.down('d'); for (let i = 0; i < 6; i++) await grab(); await p.keyboard.up('d');
  await p.keyboard.press('j'); for (let i = 0; i < 5; i++) await grab();
  await p.keyboard.press('j'); for (let i = 0; i < 5; i++) await grab();
  await p.keyboard.press('j'); for (let i = 0; i < 9; i++) await grab();
  await p.keyboard.down('a'); await p.keyboard.press('Space'); for (let i = 0; i < 8; i++) await grab(); await p.keyboard.up('a');
  fs.mkdirSync(out, { recursive: true });
  frames.forEach((f, i) => fs.writeFileSync(out + '/' + String(i).padStart(2, '0') + '.png', f.buf));
  console.log(frames.map((f) => f.st).join(' | '));
  await b.close();
})();
