// Protótipo isométrico: carrega, confere o controle relativo à tela, troca de sala e ausência de erros.
// Requer `npm run dev` e Microsoft Edge.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 864 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('http://127.0.0.1:4173/isometrico/?expedicao=1');
    await page.waitForFunction(() => !document.getElementById('play').disabled);
    await page.click('#play');
    await page.waitForTimeout(500);
    const hero = () => page.evaluate(() => ({ x: window.auroraDungeon.world.hero.x, y: window.auroraDungeon.world.hero.y, face: window.auroraDungeon.world.hero.face }));

    // "Direita" na tela deve andar na diagonal +x −y do mundo e virar o sprite para a direita.
    const a = await hero();
    await page.keyboard.down('d'); await page.waitForTimeout(600); await page.keyboard.up('d');
    const b = await hero();
    // Margem folgada: navegador sem tela pode perder quadros (o passo de tempo é limitado por quadro).
    assert.ok(b.x - a.x > 8 && a.y - b.y > 8, `movimento inesperado: ${b.x - a.x}, ${b.y - a.y}`);
    assert.equal(b.face, 'right');

    // Troca de sala pela simulação e desenho da nova sala sem erros.
    await page.evaluate(() => {
      const w = window.auroraDungeon.world, D = window.AuroraDungeon, C = window.AuroraCombat;
      const d = Object.keys(w.room.doors)[0];
      C.enterRoom(w, D.neighbor(w.floor, w.room, d), d);
    });
    await page.waitForTimeout(600);
    assert.ok(await page.evaluate(() => window.auroraDungeon.world.room.type !== 'start'));
    assert.deepEqual(errors, [], 'erros no console: ' + errors.join('\n'));
    console.log('isometrico-browser: ok');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
