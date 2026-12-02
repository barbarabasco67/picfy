// Clientes: grupos, buscador, logo y arrastrar y soltar.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const B = 'http://127.0.0.1:8787'; const ok = (c, m) => { if (!c) { console.log('FALLO:', m); process.exit(1); } console.log('PASS', m); };
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1300, height: 950 } })).newPage();
  p.on('pageerror', (e) => { console.log('ERROR JS:', e.message); });
  await p.goto(B + '/registro'); await p.fill('input[name=name]', 'R'); await p.fill('input[name=email]', `c${Date.now()}@t.es`); await p.fill('input[name=password]', 'clave12345'); await p.click('.au-submit'); await p.waitForURL(/galerias|inicio/);
  const ids = {};
  for (const [n, g] of [['Krown', 'Deporte'], ['Open Chess', 'Deporte'], ['Pintxopote', 'Restauración'], ['Lex', 'Legal'], ['Suelto', '']]) {
    await p.goto(B + '/redes'); await p.click('#rdAdd'); await p.fill('#rdForm input[name=name]', n); if (g) await p.fill('#rdForm input[name=group]', g);
    await p.click('#rdForm [type=submit]'); await p.waitForURL(/\/redes\/[0-9a-f]{16}/); ids[n] = p.url().match(/redes\/([0-9a-f]{16})/)[1];
  }
  await p.goto(B + '/redes');
  const secs = await p.locator('.cgrp .cgh span').allTextContents(); ok(JSON.stringify(secs) === JSON.stringify(['Deporte', 'Legal', 'Restauración', 'Sin grupo']), 'secciones por grupo: ' + secs);
  ok(await p.locator('.cgrp[data-g="Deporte"] .ccard').count() === 2, 'Deporte tiene 2 clientes');
  ok(await p.locator('.ccard .cav b').first().textContent() !== '', 'avatar con iniciales si no hay logo');
  // buscador y filtro
  await p.fill('#rdQ', 'pintx'); ok(await p.locator('.ccard:visible').count() === 1, 'buscador'); await p.fill('#rdQ', '');
  await p.click('#rdChips [data-g="Legal"]'); ok(await p.locator('.ccard:visible').count() === 1, 'filtro por grupo'); await p.click('#rdChips [data-g="*"]');
  // logo
  await p.goto(B + '/redes/' + ids.Krown + '?t=ajustes'); await p.setInputFiles('#logoFile', '/tmp/docs_t/logo2.png'); await p.waitForSelector('#logoPrev img'); ok(true, 'subir logo en Ajustes');
  await p.waitForTimeout(400);
  await p.goto(B + '/redes'); ok(await p.locator(`.ccard[data-id="${ids.Krown}"] .cav img`).count() === 1, 'el logo sale en la tarjeta');
  const w = await p.locator(`.ccard[data-id="${ids.Krown}"] .cav img`).evaluate((i) => new Promise((r) => (i.complete ? r(i.naturalWidth) : (i.onload = () => r(i.naturalWidth))))); ok(w === 400, 'el logo se sirve: ' + w);
  await p.goto(B + '/redes/' + ids.Krown); ok(await p.locator('.chead .cav img').count() === 1, 'logo en la cabecera del cliente');
  // arrastrar: reordenar dentro de Deporte (Open Chess antes que Krown)
  await p.goto(B + '/redes');
  const order = async (g) => (await p.locator(`.cgrp[data-g="${g}"] .ccard h2`).allTextContents());
  ok(JSON.stringify(await order('Deporte')) === '["Krown","Open Chess"]', 'orden inicial');
  await p.dragAndDrop(`.ccard[data-id="${ids['Open Chess']}"]`, `.ccard[data-id="${ids.Krown}"]`, { targetPosition: { x: 10, y: 10 } });
  await p.waitForTimeout(800); await p.reload();
  ok(JSON.stringify(await order('Deporte')) === '["Open Chess","Krown"]', 'reordenar arrastrando se guarda: ' + await order('Deporte'));
  // arrastrar a otro grupo (sobre una tarjeta de Legal)
  await p.dragAndDrop(`.ccard[data-id="${ids.Pintxopote}"]`, `.ccard[data-id="${ids.Lex}"]`, { targetPosition: { x: 10, y: 10 } });
  await p.waitForLoadState('load'); await p.waitForTimeout(1200);
  ok(await p.locator('.cgrp[data-g="Legal"] .ccard').count() === 2, 'cambiar de grupo arrastrando');
  ok(await p.locator('.cgrp[data-g="Restauración"]').count() === 0, 'el grupo vacío desaparece');
  // soltar sobre la etiqueta de un grupo
  await p.dragAndDrop(`.ccard[data-id="${ids.Suelto}"]`, '#rdChips [data-g="Deporte"]'); await p.waitForTimeout(1200);
  ok(await p.locator('.cgrp[data-g="Deporte"] .ccard').count() === 3, 'soltar sobre la etiqueta del grupo');
  // quitar logo
  await p.goto(B + '/redes/' + ids.Krown + '?t=ajustes'); await p.click('#logoDel'); await p.waitForTimeout(1500);
  await p.goto(B + '/redes'); ok(await p.locator(`.ccard[data-id="${ids.Krown}"] .cav img`).count() === 0, 'quitar logo');
  // otro usuario no ve el logo
  await p.screenshot({ path: '/tmp/picfy_shots/clientes.png', fullPage: true });
  await b.close();
})();
