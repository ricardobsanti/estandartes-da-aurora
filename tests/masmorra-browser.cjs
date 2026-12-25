// Teste de navegador da masmorra: carrega, joga uma sala e confere ausência de erros.
// Requer `npm run dev` e Microsoft Edge. Capturas opcionais: SHOTS=<pasta>.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const path = require('node:path');

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const SHOTS = process.env.SHOTS;

(async () => {
  const browser = await chromium.launch({ executablePath: EDGE });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 864 } });
    const errors = []; await page.addInitScript(()=>localStorage.setItem('estandartes-tutorial:v1',JSON.stringify({version:1,enabled:false,done:[]})));
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('http://127.0.0.1:4173/masmorra/');
    await page.waitForFunction(() => !document.getElementById('play').disabled);
    await page.click('#play');
    await page.waitForTimeout(400);
    const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
    await shot('01-entrada');

    const state = () => page.evaluate(() => {
      const w = window.auroraDungeon.world;
      return { hero: { x: w.hero.x, y: w.hero.y, state: w.hero.state, hp: w.hero.hp, combo: w.hero.combo },
        room: { gx: w.room.gx, gy: w.room.gy, doors: Object.keys(w.room.doors), cleared: w.room.cleared, type: w.room.type },
        enemies: w.enemies.map((e) => ({ x: e.x, y: e.y, hp: e.hp, type: e.type })), loot: w.loot.length, doorsOpen: w.doorsOpen };
    });
    const hold = async (key, ms) => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); };

    async function walkTo(x, y, limit = 120) {
      for (let i = 0; i < limit; i++) {
        const s = await state();
        const dx = x - s.hero.x, dy = y - s.hero.y;
        if (Math.hypot(dx, dy) < 10) return true;
        const keys = [];
        if (Math.abs(dx) > 6) keys.push(dx > 0 ? 'd' : 'a');
        if (Math.abs(dy) > 6) keys.push(dy > 0 ? 's' : 'w');
        for (const k of keys) await page.keyboard.down(k);
        await page.waitForTimeout(60);
        for (const k of keys) await page.keyboard.up(k);
      }
      return false;
    }

    // Sai da sala inicial pela primeira porta disponível.
    let s = await state();
    assert.equal(s.room.type, 'start');
    assert.equal(s.enemies.length, 0);
    const dir = s.room.doors[0];
    const target = { n: [240, 40], s: [240, 280], w: [10, 160], e: [470, 160] }[dir];
    const before = `${s.room.gx},${s.room.gy}`;
    for (let i = 0; i < 80; i++) {
      await walkTo(target[0], target[1], 4);
      const now = await state();
      if (`${now.room.gx},${now.room.gy}` !== before) break;
    }
    await page.waitForTimeout(700);
    s = await state();
    assert.notEqual(`${s.room.gx},${s.room.gy}`, before, 'herói deveria trocar de sala pela porta');
    await shot('02-sala-nova');

    // Combate: aproxima do inimigo mais próximo e golpeia até limpar a sala (ou cair).
    if (s.enemies.length) {
      assert.equal(s.doorsOpen, false, 'portas devem trancar com inimigos');
      let shotTaken = false;
      for (let round = 0; round < 90; round++) {
        s = await state();
        if (!s.enemies.length || s.hero.hp <= 0) break;
        const e = s.enemies.reduce((a, b) => (Math.hypot(a.x - s.hero.x, a.y - s.hero.y) < Math.hypot(b.x - s.hero.x, b.y - s.hero.y) ? a : b));
        const dx = e.x - s.hero.x, dy = e.y - s.hero.y;
        if (Math.hypot(dx, dy) > 26) {
          await walkTo(e.x - Math.sign(dx) * 18, e.y, 3);
          continue;
        }
        await hold(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'd' : 'a') : dy > 0 ? 's' : 'w', 20);
        for (let k = 0; k < 3; k++) { await page.keyboard.press('j'); await page.waitForTimeout(110); }
        if (!shotTaken) { await page.waitForTimeout(10); await shot('03-golpe'); shotTaken = true; }
        await page.waitForTimeout(250);
      }
      s = await state();
      await shot('04-depois');
      console.log('Resultado do combate:', JSON.stringify({ hp: s.hero.hp, inimigos: s.enemies.length, aberta: s.doorsOpen, loot: s.loot }));
    }
    // Diário: abre sem pausar o mundo, equipa a Lâmina de Cobre pelo teclado e fecha.
    const t0 = await page.evaluate(() => window.auroraDungeon.world.time);
    await page.keyboard.press('i');
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => document.getElementById('menu').hidden), false, 'diário deveria abrir');
    assert.ok((await page.evaluate(() => window.auroraDungeon.world.time)) < t0 + 0.05, 'o diário pausa o mundo');
    const bladeIndex = await page.evaluate(() => window.auroraDungeon.world.bag.slots.findIndex((s) => s && s.id === 'blade'));
    for (let i = 0; i < bladeIndex; i++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('j');
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => window.auroraDungeon.world.bag.equipment.weapon), 'blade');
    await shot('06-diario');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.getElementById('menu').hidden), true, 'diário deveria fechar');

    // Rolamento
    await page.keyboard.press('Space');
    await page.waitForTimeout(120);
    await shot('05-rolamento');
    assert.deepEqual(errors, [], 'erros no console: ' + errors.join('\n'));
    console.log('masmorra-browser: ok');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
