// Documentos por cliente: carpetas, subida, vista previa, mover, descargar y borrar.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const B = 'http://127.0.0.1:8787'; const ok = (c, m) => { if (!c) { console.log('FALLO:', m); process.exit(1); } console.log('PASS', m); };
const F = '/tmp/docs_t/';
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1300, height: 950 }, acceptDownloads: true })).newPage();
  p.on('pageerror', (e) => { console.log('ERROR JS:', e.message); });
  await p.goto(B + '/registro'); await p.fill('input[name=name]', 'R'); await p.fill('input[name=email]', `d${Date.now()}@t.es`); await p.fill('input[name=password]', 'clave12345'); await p.click('.au-submit'); await p.waitForURL(/galerias|inicio/);
  await p.goto(B + '/redes'); await p.click('#rdAdd'); await p.fill('#rdForm input[name=name]', 'Krown'); await p.click('#rdForm [type=submit]'); await p.waitForURL(/\/redes\/[0-9a-f]{16}/);
  const cid = p.url().match(/redes\/([0-9a-f]{16})/)[1];
  ok(await p.locator('.ctabs a:has-text("Documentos")').count() === 1, 'pestaña Documentos en el cliente');
  await p.goto(B + '/redes/' + cid + '?t=documentos'); await p.waitForSelector('#docList');
  ok(await p.locator('#docList .emptybox').count() === 1, 'vacío al principio');
  p.once('dialog', (d) => d.accept('Briefing')); await p.click('#docNewF'); await p.waitForSelector('.docrow.folder:has-text("Briefing")'); ok(true, 'crear carpeta');
  p.once('dialog', (d) => d.accept('Formularios')); await p.click('#docNewF'); await p.waitForSelector('.docrow.folder:has-text("Formularios")');
  await p.click('.docrow.folder:has-text("Briefing") [data-a=open]'); await p.waitForSelector('#docCrumbs b:has-text("Briefing")'); ok(true, 'entrar en la carpeta (miga de pan)');
  p.once('dialog', (d) => d.accept('2026')); await p.click('#docNewF'); await p.waitForSelector('.docrow.folder:has-text("2026")'); ok(true, 'subcarpeta');
  await p.setInputFiles('#docFile', [F + 'briefing.txt', F + 'logo.png', F + 'formulario.pdf', F + 'tarifas.xlsx']);
  await p.waitForSelector('.docrow.file:has-text("tarifas.xlsx")'); ok(await p.locator('.docrow.file').count() === 4, '4 archivos subidos');
  // vista previa
  await p.click('.docrow:has-text("briefing.txt") [data-a=open]'); await p.waitForSelector('#docPrev[open] pre:has-text("Objetivo")'); ok(true, 'vista previa de texto');
  await p.click('#dpNext'); await p.waitForSelector('#docPrev iframe'); ok(true, 'vista previa de PDF (siguiente)');
  await p.click('#dpNext'); await p.waitForSelector('#docPrev img'); const nw = await p.locator('#docPrev img').evaluate((i) => new Promise((r) => (i.complete ? r(i.naturalWidth) : (i.onload = () => r(i.naturalWidth))))); ok(nw === 600, 'vista previa de imagen');
  await p.click('#dpNext'); await p.waitForSelector('#docPrev .dpnone'); ok(true, 'xlsx: sin vista previa, con botón de descarga');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#docPrev #dpDl')]); ok(dl.suggestedFilename() === 'tarifas.xlsx', 'descarga con su nombre: ' + dl.suggestedFilename());
  await p.keyboard.press('Escape');
  // cabeceras de seguridad
  const id = await p.locator('.docrow:has-text("formulario.pdf")').getAttribute('data-id');
  const h = await p.evaluate(async (u) => { const r = await fetch(u); return [r.headers.get('content-type'), r.headers.get('content-disposition')]; }, `/api/redes/${cid}/docs/${id}/raw`);
  ok(h[0] === 'application/pdf' && /^inline/.test(h[1]), 'pdf en línea: ' + h.join(' | '));
  const h2 = await p.evaluate(async (u) => { const r = await fetch(u); return [r.headers.get('content-type'), r.headers.get('content-disposition')]; }, `/api/redes/${cid}/docs/${id}/raw?dl=1`);
  ok(/^attachment/.test(h2[1]), 'con ?dl=1 se descarga');
  // renombrar
  p.once('dialog', (d) => d.accept('formulario-alta.pdf')); await p.click('.docrow:has-text("formulario.pdf") [data-a=ren]'); await p.waitForSelector('.docrow:has-text("formulario-alta.pdf")'); ok(true, 'renombrar');
  // mover a otra carpeta
  await p.click('.docrow:has-text("formulario-alta.pdf") [data-a=mov]'); await p.waitForSelector('#docMove[open]');
  await p.click('#docTree .dtree:has-text("Formularios")'); await p.waitForTimeout(600);
  ok(await p.locator('.docrow:has-text("formulario-alta.pdf")').count() === 0, 'sale de la carpeta al moverla');
  await p.click('#docCrumbs [data-go=""]'); await p.click('.docrow.folder:has-text("Formularios") [data-a=open]'); await p.waitForSelector('.docrow:has-text("formulario-alta.pdf")'); ok(true, 'aparece en la carpeta destino');
  // buscar
  await p.click('#docCrumbs [data-go=""]'); await p.fill('#docFind', 'logo'); await p.waitForSelector('.docrow:has-text("logo.png")'); ok(await p.locator('.docrow').count() === 1, 'buscar en todas las carpetas'); await p.fill('#docFind', '');
  // recargar conserva todo
  await p.reload(); await p.waitForSelector('.docrow.folder:has-text("Briefing")'); ok(true, 'los datos se guardan');
  // no se puede mover una carpeta dentro de sí misma
  const bid = await p.locator('.docrow.folder:has-text("Briefing")').getAttribute('data-id');
  const cyc = await p.evaluate(async (a) => { const [cid, bid] = a; const items = (await (await fetch(`/api/redes/${cid}/docs`)).json()).items; const sub = items.find((i) => i.name === '2026'); const r = await fetch(`/api/redes/${cid}/docs/${bid}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ parent: sub.id }) }); return r.status; }, [cid, bid]);
  ok(cyc === 400, 'no se mueve una carpeta dentro de sí misma');
  // borrar carpeta con contenido
  p.once('dialog', (d) => d.accept()); await p.click('.docrow.folder:has-text("Briefing") [data-a=del]');   await p.waitForTimeout(500); ok(await p.locator('.docrow.folder:has-text("Briefing")').count() === 0, 'borrar carpeta con su contenido');
  // otro usuario no ve los documentos
  const ctx2 = await b.newContext(); const q = await ctx2.newPage();
  const s = await q.evaluate(async (u) => (await fetch(u)).status, B + '/api/redes/' + cid + '/docs').catch(() => 0); await q.goto(B + '/'); const s2 = await q.evaluate(async (u) => (await fetch(u)).status, B + '/api/redes/' + cid + '/docs'); ok(s2 === 401, 'sin sesión no se accede: ' + s2);
  await p.screenshot({ path: '/tmp/picfy_shots/docs.png' });
  await b.close();
})();
