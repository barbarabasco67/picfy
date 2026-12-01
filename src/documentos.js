// Documentos por cliente: carpetas y archivos (briefings, formularios, contratos…) con vista previa y descarga.
// Los archivos viven en R2 (docs/<cliente>/f/<id>) y la lista de carpetas y archivos en docs/<cliente>/index.json,
// así que no hace falta ninguna migración de la base de datos.
import { randomHex, isHex, json } from './util.js';
import { currentUser } from './auth.js';
import { redesReady } from './redes.js';

const MAX_FILE = 25 * 1024 * 1024;
const MAX_ITEMS = 1000;
const MAX_DEPTH = 8;

// Tipos que el navegador puede enseñar sin riesgo; el resto se sirve siempre como descarga.
const TYPES = {
  pdf: 'application/pdf',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif',
  txt: 'text/plain', md: 'text/plain', csv: 'text/plain', json: 'text/plain', log: 'text/plain',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav',
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  zip: 'application/zip',
};
const INLINE = (m) => m === 'application/pdf' || /^(image\/(png|jpeg|gif|webp|avif)|audio\/|video\/|text\/plain)/.test(m);
const extOf = (n) => (String(n).toLowerCase().match(/\.([a-z0-9]{1,5})$/) || [])[1] || '';
const mimeOf = (name) => TYPES[extOf(name)] || 'application/octet-stream';

const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\/\\]/g, ' ').trim().slice(0, n);
const idxKey = (cid) => `docs/${cid}/index.json`;
const fileKey = (cid, id) => `docs/${cid}/f/${id}`;

async function load(env, cid) {
  try {
    const o = await env.PHOTOS.get(idxKey(cid));
    const d = o ? JSON.parse(await o.text()) : null;
    return Array.isArray(d && d.items) ? d.items : [];
  } catch { return []; }
}
const save = (env, cid, items) => env.PHOTOS.put(idxKey(cid), JSON.stringify({ items }), { httpMetadata: { contentType: 'application/json' } });

const depth = (items, id) => { let n = 0; let cur = items.find((i) => i.id === id); while (cur && cur.parent) { n++; cur = items.find((i) => i.id === cur.parent); if (n > 20) break; } return n; };
const descendants = (items, id) => {
  const out = new Set([id]);
  let grew = true;
  while (grew) { grew = false; for (const i of items) if (i.parent && out.has(i.parent) && !out.has(i.id)) { out.add(i.id); grew = true; } }
  return out;
};

// Al borrar un cliente se borran también sus documentos.
export async function dropDocs(env, cid) {
  try {
    const items = await load(env, cid);
    for (const i of items) if (i.type === 'file') await env.PHOTOS.delete(fileKey(cid, i.id)).catch(() => {});
    await env.PHOTOS.delete(idxKey(cid)).catch(() => {});
  } catch { /* sin documentos */ }
}

export function documentosRoutes(app) {
  async function ctx(c) {
    const user = await currentUser(c);
    if (!user) return { err: json({ error: 'auth' }, 401) };
    if (!(await redesReady(c.env.DB))) return { err: json({ error: 'setup' }, 503) };
    const cid = c.req.param('cid');
    if (!isHex(cid, 16)) return { err: json({ error: 'nf' }, 404) };
    const cl = await c.env.DB.prepare('SELECT id FROM social_clients WHERE id = ? AND owner_id = ?').bind(cid, user.id).first();
    if (!cl) return { err: json({ error: 'nf' }, 404) };
    return { cid };
  }
  const base = '/api/redes/:cid/docs';
  const validParent = (items, p) => !p || items.some((i) => i.id === p && i.type === 'folder');

  app.get(base, async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    return json({ items: await load(c.env, a.cid) });
  });

  app.post(base + '/folder', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const b = await c.req.json().catch(() => ({}));
    const name = clip(b.name, 80);
    if (!name) return json({ error: 'name' }, 400);
    const items = await load(c.env, a.cid);
    const parent = b.parent && isHex(String(b.parent), 16) ? String(b.parent) : null;
    if (!validParent(items, parent)) return json({ error: 'nf' }, 404);
    if (items.length >= MAX_ITEMS) return json({ error: 'limit' }, 400);
    if (parent && depth(items, parent) + 1 >= MAX_DEPTH) return json({ error: 'depth' }, 400);
    const it = { id: randomHex(8), type: 'folder', name, parent, at: Date.now() };
    items.push(it);
    await save(c.env, a.cid, items);
    return json({ item: it });
  });

  app.post(base + '/file', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const url = new URL(c.req.url);
    const name = clip(decodeURIComponent(url.searchParams.get('name') || ''), 120);
    const parentQ = url.searchParams.get('parent');
    const parent = parentQ && isHex(parentQ, 16) ? parentQ : null;
    if (!name) return json({ error: 'name' }, 400);
    const items = await load(c.env, a.cid);
    if (!validParent(items, parent)) return json({ error: 'nf' }, 404);
    if (items.length >= MAX_ITEMS) return json({ error: 'limit' }, 400);
    const buf = await c.req.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > MAX_FILE) return json({ error: 'size' }, 413);
    const id = randomHex(8);
    await c.env.PHOTOS.put(fileKey(a.cid, id), buf, { httpMetadata: { contentType: 'application/octet-stream' } });
    const it = { id, type: 'file', name, parent, size: buf.byteLength, mime: mimeOf(name), at: Date.now() };
    items.push(it);
    await save(c.env, a.cid, items);
    return json({ item: it });
  });

  app.put(base + '/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const id = c.req.param('id');
    const items = await load(c.env, a.cid);
    const it = items.find((i) => i.id === id);
    if (!it) return json({ error: 'nf' }, 404);
    const b = await c.req.json().catch(() => ({}));
    if (b.name != null) {
      const name = clip(b.name, it.type === 'folder' ? 80 : 120);
      if (!name) return json({ error: 'name' }, 400);
      it.name = name;
      if (it.type === 'file') it.mime = mimeOf(name);
    }
    if ('parent' in b) {
      const parent = b.parent && isHex(String(b.parent), 16) ? String(b.parent) : null;
      if (!validParent(items, parent)) return json({ error: 'nf' }, 404);
      if (parent && it.type === 'folder') {
        const sub = descendants(items, it.id);
        if (sub.has(parent)) return json({ error: 'cycle' }, 400);
        if (depth(items, parent) + 1 >= MAX_DEPTH) return json({ error: 'depth' }, 400);
      }
      it.parent = parent;
    }
    await save(c.env, a.cid, items);
    return json({ item: it });
  });

  app.delete(base + '/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const id = c.req.param('id');
    const items = await load(c.env, a.cid);
    if (!items.some((i) => i.id === id)) return json({ error: 'nf' }, 404);
    const gone = descendants(items, id);
    for (const i of items) if (gone.has(i.id) && i.type === 'file') await c.env.PHOTOS.delete(fileKey(a.cid, i.id)).catch(() => {});
    await save(c.env, a.cid, items.filter((i) => !gone.has(i.id)));
    return json({ ok: true, removed: gone.size });
  });

  // Vista previa (inline) o descarga (?dl=1)
  app.get(base + '/:id/raw', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const id = c.req.param('id');
    const it = (await load(c.env, a.cid)).find((i) => i.id === id && i.type === 'file');
    if (!it) return json({ error: 'nf' }, 404);
    const o = await c.env.PHOTOS.get(fileKey(a.cid, id));
    if (!o) return json({ error: 'nf' }, 404);
    const dl = c.req.query('dl') === '1';
    const mime = mimeOf(it.name);
    const inline = !dl && INLINE(mime);
    const fname = it.name.replace(/[^\w.\- ()áéíóúüñÁÉÍÓÚÜÑ]/g, '_');
    const h = new Headers({
      'content-type': inline ? (mime === 'text/plain' ? 'text/plain; charset=utf-8' : mime) : 'application/octet-stream',
      'content-disposition': `${inline ? 'inline' : 'attachment'}; filename="${fname}"; filename*=UTF-8''${encodeURIComponent(it.name)}`,
      'content-length': String(o.size),
      'cache-control': 'private, max-age=300',
      'x-content-type-options': 'nosniff',
    });
    return new Response(o.body, { headers: h });
  });
}
