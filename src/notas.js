// Notas por cliente: varias notas con título y texto, que se pueden fijar. Se guardan en R2
// (notes/<cliente>.json), así que no hace falta ninguna migración de la base de datos.
import { randomHex, isHex, json } from './util.js';
import { currentUser } from './auth.js';
import { redesReady } from './redes.js';

const MAX_NOTES = 300;
const key = (cid) => `notes/${cid}.json`;
const clip = (v, n) => String(v == null ? '' : v).slice(0, n);

const reDate = /^\d{4}-\d{2}-\d{2}$/;
const today = () => new Date().toISOString().slice(0, 10);
async function load(env, cid) {
  try {
    const o = await env.PHOTOS.get(key(cid)); const d = o ? JSON.parse(await o.text()) : null;
    return { notes: Array.isArray(d && d.notes) ? d.notes : [], folders: Array.isArray(d && d.folders) ? d.folders : [] };
  } catch { return { notes: [], folders: [] }; }
}
const save = (env, cid, db) => env.PHOTOS.put(key(cid), JSON.stringify(db), { httpMetadata: { contentType: 'application/json' } });
const okFolder = (db, f) => (f && db.folders.some((x) => x.id === f) ? f : null);
const noteDate = (n) => n.date || new Date(n.at || Date.now()).toISOString().slice(0, 10);

export const dropNotas = (env, cid) => Promise.all([key(cid), lkey(cid), akey(cid)].map((k) => env.PHOTOS.delete(k).catch(() => {})));

// Enlaces de interés y accesos (usuarios y contraseñas): ficheros aparte en R2.
// Las contraseñas se guardan cifradas (AES-GCM) con una clave derivada del secreto del servidor.
const lkey = (cid) => `notes/${cid}.links.json`;
const akey = (cid) => `notes/${cid}.acc.json`;
async function loadList(env, k) {
  try { const o = await env.PHOTOS.get(k); const d = o ? JSON.parse(await o.text()) : []; return Array.isArray(d) ? d : []; } catch { return []; }
}
const saveList = (env, k, list) => env.PHOTOS.put(k, JSON.stringify(list), { httpMetadata: { contentType: 'application/json' } });
const b64 = (u8) => { let s = ''; u8.forEach((x) => { s += String.fromCharCode(x); }); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
async function aesKey(env) {
  const secret = env.SESSION_SECRET || env.ADMIN_PASSWORD || '';
  if (!secret) return null;
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('picfy-accesos:' + secret));
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
async function seal(env, text) {
  const k = await aesKey(env); if (!k) return null;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(text)));
  return b64(iv) + '.' + b64(ct);
}
async function unseal(env, v) {
  try {
    const k = await aesKey(env); if (!k || !v) return '';
    const [iv, ct] = v.split('.');
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, k, unb64(ct)));
  } catch { return ''; }
}
const cleanUrl = (u) => {
  const t = clip(u, 500).trim(); if (!t) return '';
  const w = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : 'https://' + t;
  try { const x = new URL(w); return x.protocol === 'http:' || x.protocol === 'https:' ? x.href : ''; } catch { return ''; }
};
const pubAcc = (a) => ({ id: a.id, service: a.service, user: a.user, url: a.url, note: a.note, hasPass: Boolean(a.pass), at: a.at });

export function notasRoutes(app) {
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
  const base = '/api/redes/:cid/notas';

  app.get(base, async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const db = await load(c.env, a.cid);
    return json({ notes: db.notes.map((n) => ({ ...n, date: noteDate(n) })), folders: db.folders });
  });

  app.post(base, async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const b = await c.req.json().catch(() => ({}));
    const db = await load(c.env, a.cid);
    if (db.notes.length >= MAX_NOTES) return json({ error: 'limit' }, 400);
    const now = Date.now();
    const n = { id: randomHex(8), title: clip(b.title, 120).trim(), body: clip(b.body, 20000), pin: Boolean(b.pin), date: reDate.test(String(b.date || '')) ? b.date : today(), folder: okFolder(db, b.folder), at: now, upd: now };
    db.notes.push(n);
    await save(c.env, a.cid, db);
    return json({ note: n });
  });

  // Enlaces de interés
  app.get(base + '/enlaces', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    return json({ links: await loadList(c.env, lkey(a.cid)) });
  });
  app.post(base + '/enlaces', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const b = await c.req.json().catch(() => ({}));
    const url = cleanUrl(b.url); if (!url) return json({ error: 'url' }, 400);
    const list = await loadList(c.env, lkey(a.cid));
    if (list.length >= 300) return json({ error: 'limit' }, 400);
    const l = { id: randomHex(8), title: clip(b.title, 120).trim(), url, note: clip(b.note, 500).trim(), at: Date.now() };
    list.push(l); await saveList(c.env, lkey(a.cid), list);
    return json({ link: l });
  });
  app.put(base + '/enlaces/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const list = await loadList(c.env, lkey(a.cid));
    const l = list.find((x) => x.id === c.req.param('id')); if (!l) return json({ error: 'nf' }, 404);
    const b = await c.req.json().catch(() => ({}));
    if (b.url != null) { const u = cleanUrl(b.url); if (!u) return json({ error: 'url' }, 400); l.url = u; }
    if (b.title != null) l.title = clip(b.title, 120).trim();
    if (b.note != null) l.note = clip(b.note, 500).trim();
    await saveList(c.env, lkey(a.cid), list);
    return json({ link: l });
  });
  app.delete(base + '/enlaces/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const list = await loadList(c.env, lkey(a.cid));
    const rest = list.filter((x) => x.id !== c.req.param('id'));
    if (rest.length === list.length) return json({ error: 'nf' }, 404);
    await saveList(c.env, lkey(a.cid), rest);
    return json({ ok: true });
  });

  // Usuarios y contraseñas (la contraseña solo viaja cuando se pide ver o copiar)
  const noStore = { 'Cache-Control': 'no-store' };
  app.get(base + '/accesos', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const list = await loadList(c.env, akey(a.cid));
    return json({ accounts: list.map(pubAcc), crypto: Boolean(await aesKey(c.env)) }, 200, noStore);
  });
  app.get(base + '/accesos/:id/clave', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const x = (await loadList(c.env, akey(a.cid))).find((y) => y.id === c.req.param('id'));
    if (!x) return json({ error: 'nf' }, 404);
    return json({ pass: await unseal(c.env, x.pass) }, 200, noStore);
  });
  app.post(base + '/accesos', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const b = await c.req.json().catch(() => ({}));
    const list = await loadList(c.env, akey(a.cid));
    if (list.length >= 300) return json({ error: 'limit' }, 400);
    const pass = clip(b.pass, 500);
    const sealed = pass ? await seal(c.env, pass) : '';
    if (pass && !sealed) return json({ error: 'nosecret' }, 503);
    const x = { id: randomHex(8), service: clip(b.service, 120).trim(), user: clip(b.user, 200).trim(), pass: sealed || '', url: cleanUrl(b.url), note: clip(b.note, 500).trim(), at: Date.now() };
    if (!x.service) return json({ error: 'service' }, 400);
    list.push(x); await saveList(c.env, akey(a.cid), list);
    return json({ account: pubAcc(x) }, 200, noStore);
  });
  app.put(base + '/accesos/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const list = await loadList(c.env, akey(a.cid));
    const x = list.find((y) => y.id === c.req.param('id')); if (!x) return json({ error: 'nf' }, 404);
    const b = await c.req.json().catch(() => ({}));
    if (b.service != null) { const s = clip(b.service, 120).trim(); if (!s) return json({ error: 'service' }, 400); x.service = s; }
    if (b.user != null) x.user = clip(b.user, 200).trim();
    if (b.url != null) x.url = cleanUrl(b.url);
    if (b.note != null) x.note = clip(b.note, 500).trim();
    if (b.pass != null) {
      const pass = clip(b.pass, 500);
      if (pass) { const sealed = await seal(c.env, pass); if (!sealed) return json({ error: 'nosecret' }, 503); x.pass = sealed; } else x.pass = '';
    }
    await saveList(c.env, akey(a.cid), list);
    return json({ account: pubAcc(x) }, 200, noStore);
  });
  app.delete(base + '/accesos/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const list = await loadList(c.env, akey(a.cid));
    const rest = list.filter((y) => y.id !== c.req.param('id'));
    if (rest.length === list.length) return json({ error: 'nf' }, 404);
    await saveList(c.env, akey(a.cid), rest);
    return json({ ok: true });
  });

  // Carpetas (un nivel)
  app.post(base + '/carpeta', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const b = await c.req.json().catch(() => ({}));
    const name = clip(b.name, 60).replace(/[\u0000-\u001f]/g, ' ').trim();
    if (!name) return json({ error: 'name' }, 400);
    const db = await load(c.env, a.cid);
    if (db.folders.length >= 60) return json({ error: 'limit' }, 400);
    const f = { id: randomHex(8), name };
    db.folders.push(f);
    await save(c.env, a.cid, db);
    return json({ folder: f });
  });

  app.put(base + '/carpeta/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const db = await load(c.env, a.cid);
    const f = db.folders.find((x) => x.id === c.req.param('id'));
    if (!f) return json({ error: 'nf' }, 404);
    const b = await c.req.json().catch(() => ({}));
    const name = clip(b.name, 60).replace(/[\u0000-\u001f]/g, ' ').trim();
    if (!name) return json({ error: 'name' }, 400);
    f.name = name;
    await save(c.env, a.cid, db);
    return json({ folder: f });
  });

  // Al borrar una carpeta, sus notas se conservan (pasan a «Sin carpeta»)
  app.delete(base + '/carpeta/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const db = await load(c.env, a.cid);
    const id = c.req.param('id');
    if (!db.folders.some((x) => x.id === id)) return json({ error: 'nf' }, 404);
    db.folders = db.folders.filter((x) => x.id !== id);
    db.notes.forEach((n) => { if (n.folder === id) n.folder = null; });
    await save(c.env, a.cid, db);
    return json({ ok: true });
  });

  app.put(base + '/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const db = await load(c.env, a.cid);
    const n = db.notes.find((x) => x.id === c.req.param('id'));
    if (!n) return json({ error: 'nf' }, 404);
    const b = await c.req.json().catch(() => ({}));
    if (b.title != null) n.title = clip(b.title, 120).trim();
    if (b.body != null) n.body = clip(b.body, 20000);
    if (b.pin != null) n.pin = Boolean(b.pin);
    if (b.date != null && reDate.test(String(b.date))) n.date = b.date;
    if ('folder' in b) n.folder = okFolder(db, b.folder);
    if (b.title != null || b.body != null) n.upd = Date.now();
    await save(c.env, a.cid, db);
    return json({ note: { ...n, date: noteDate(n) } });
  });

  app.delete(base + '/:id', async (c) => {
    const a = await ctx(c); if (a.err) return a.err;
    const db = await load(c.env, a.cid);
    const rest = db.notes.filter((x) => x.id !== c.req.param('id'));
    if (rest.length === db.notes.length) return json({ error: 'nf' }, 404);
    db.notes = rest;
    await save(c.env, a.cid, db);
    return json({ ok: true });
  });
}
