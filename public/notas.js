// Notas de un cliente: carpetas y fecha, lista a la izquierda, editor a la derecha, guardado automático.
(function () {
  const $ = (id) => document.getElementById(id);
  const cid = document.body.dataset.client;
  if (!cid || !$('notas')) return;
  const API = '/api/redes/' + cid + '/notas';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.append(el); setTimeout(() => el.remove(), 3000); }
  async function api(method, path, body) {
    const r = await fetch(API + path, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'error'); return d;
  }
  const FOLDER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 012-2h4l2 2.5h8a2 2 0 012 2V17a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>';
  const EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
  const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/></svg>';

  let notes = [], folders = [], cur = null, q = '', fsel = '*', timer = null, dirty = false, dragId = null;
  const byId = (id) => notes.find((n) => n.id === id);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fdate = (s) => { const [y, m, d] = s.split('-'); return new Date(+y, +m - 1, +d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: +y === new Date().getFullYear() ? undefined : 'numeric' }); };
  const month = (s) => { const [y, m] = s.split('-'); const t = new Date(+y, +m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1); };
  const label = (n) => n.title || (n.body.trim().split('\n')[0] || '').slice(0, 60) || 'Sin título';
  const sortN = (a, b) => (b.pin - a.pin) || b.date.localeCompare(a.date) || (b.upd - a.upd);
  const visible = () => {
    const t = q.toLowerCase();
    return notes.filter((n) => (fsel === '*' || (n.folder || '') === fsel) && (!t || (n.title + ' ' + n.body).toLowerCase().includes(t))).sort(sortN);
  };

  function renderFolders() {
    const count = (f) => notes.filter((n) => (n.folder || '') === f).length;
    const chip = (id, name, n, extra = '') => `<button type="button" class="nf${fsel === id ? ' on' : ''}" data-f="${id}">${id === '*' ? '' : FOLDER}<span>${esc(name)}</span><em>${n}</em>${extra}</button>`;
    $('nFolders').innerHTML = chip('*', 'Todas', notes.length) + folders.map((f) => chip(f.id, f.name, count(f.id))).join('') + (folders.length ? chip('', 'Sin carpeta', count('')) : '')
      + `<button type="button" class="nf nfnew" id="nFNew">+ Carpeta</button>`
      + (fsel && fsel !== '*' ? `<span class="nfact"><button class="iconbtn" type="button" id="nFRen" title="Cambiar nombre" aria-label="Cambiar nombre de la carpeta">${EDIT}</button><button class="iconbtn" type="button" id="nFDel" title="Borrar carpeta" aria-label="Borrar carpeta">${TRASH}</button></span>` : '');
  }
  function list() {
    renderFolders();
    const rows = visible();
    let last = '';
    $('nItems').innerHTML = rows.map((n) => {
      const mh = n.date.slice(0, 7);
      const head = mh !== last ? `<h4 class="nmon">${esc(month(n.date))}</h4>` : ''; last = mh;
      const fn = fsel === '*' && n.folder ? (folders.find((f) => f.id === n.folder) || {}).name : '';
      return `${head}<button type="button" class="nitem${n.id === cur ? ' on' : ''}" draggable="true" data-id="${n.id}"><span class="nt">${n.pin ? '<i class="npin" aria-label="Fijada"></i>' : ''}<b>${esc(label(n))}</b></span><span class="np">${esc(n.body.replace(/\s+/g, ' ').trim().slice(0, 90))}</span><em>${fdate(n.date)}${fn ? ' · ' + esc(fn) : ''}</em></button>`;
    }).join('') || (notes.length ? '<p class="muted small nnone">No hay notas aquí.</p>' : '');
    $('nEmpty').hidden = notes.length > 0;
  }
  function folderSelect(n) {
    $('nFolder').innerHTML = '<option value="">Sin carpeta</option>' + folders.map((f) => `<option value="${f.id}"${n.folder === f.id ? ' selected' : ''}>${esc(f.name)}</option>`).join('');
  }
  function show(id) {
    flush();
    cur = id; const n = byId(id);
    $('nEd').hidden = !n;
    if (n) { $('nTitle').value = n.title; $('nBody').value = n.body; $('nDate').value = n.date; folderSelect(n); $('nPin').classList.toggle('on', n.pin); $('nState').textContent = ''; }
    list();
    $('notas').classList.toggle('editing', Boolean(n));
  }

  async function flush() {
    clearTimeout(timer);
    if (!dirty || !cur) return;
    const n = byId(cur); if (!n) return;
    dirty = false; $('nState').textContent = 'Guardando…';
    try { const d = await api('PUT', '/' + n.id, { title: n.title, body: n.body }); n.upd = d.note.upd; $('nState').textContent = 'Guardado'; list(); }
    catch { dirty = true; $('nState').textContent = 'No se pudo guardar'; }
  }
  function edit() {
    const n = byId(cur); if (!n) return;
    n.title = $('nTitle').value; n.body = $('nBody').value; n.upd = Date.now(); dirty = true;
    $('nState').textContent = 'Escribiendo…'; list();
    clearTimeout(timer); timer = setTimeout(flush, 900);
  }
  $('nTitle').addEventListener('input', edit);
  $('nBody').addEventListener('input', edit);
  window.addEventListener('beforeunload', () => { if (dirty && cur) { const n = byId(cur); fetch(API + '/' + cur, { method: 'PUT', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: n.title, body: n.body }) }); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  // Fecha y carpeta de la nota abierta
  $('nDate').addEventListener('change', async () => {
    const n = byId(cur); if (!n || !$('nDate').value) return; n.date = $('nDate').value; list();
    try { await api('PUT', '/' + n.id, { date: n.date }); } catch { toast('No se pudo cambiar la fecha.'); }
  });
  $('nFolder').addEventListener('change', async () => {
    const n = byId(cur); if (!n) return; n.folder = $('nFolder').value || null; list();
    try { await api('PUT', '/' + n.id, { folder: n.folder }); } catch { toast('No se pudo mover la nota.'); }
  });
  $('nBack').addEventListener('click', () => show(null));

  $('nItems').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) show(b.dataset.id); });
  $('nQ').addEventListener('input', (e) => { q = e.target.value.trim(); list(); });

  // Carpetas
  $('nFolders').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'nFNew') {
      const name = prompt('Nombre de la carpeta'); if (!name || !name.trim()) return;
      try { const d = await api('POST', '/carpeta', { name }); folders.push(d.folder); fsel = d.folder.id; list(); } catch { toast('No se pudo crear la carpeta.'); }
      return;
    }
    if (b.id === 'nFRen') {
      const f = folders.find((x) => x.id === fsel); if (!f) return;
      const name = prompt('Nuevo nombre', f.name); if (!name || !name.trim() || name.trim() === f.name) return;
      try { const d = await api('PUT', '/carpeta/' + f.id, { name }); f.name = d.folder.name; list(); } catch { toast('No se pudo cambiar el nombre.'); }
      return;
    }
    if (b.id === 'nFDel') {
      const f = folders.find((x) => x.id === fsel); if (!f) return;
      if (!confirm('¿Borrar la carpeta «' + f.name + '»? Sus notas no se borran: pasan a «Sin carpeta».')) return;
      try { await api('DELETE', '/carpeta/' + f.id); folders = folders.filter((x) => x.id !== f.id); notes.forEach((n) => { if (n.folder === f.id) n.folder = null; }); fsel = '*'; list(); if (cur) folderSelect(byId(cur) || {}); } catch { toast('No se pudo borrar la carpeta.'); }
      return;
    }
    if (b.dataset.f !== undefined) { fsel = b.dataset.f; list(); }
  });
  // Arrastrar una nota a una carpeta
  $('nItems').addEventListener('dragstart', (e) => { const b = e.target.closest('[data-id]'); if (!b) return; dragId = b.dataset.id; e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; });
  $('nItems').addEventListener('dragend', () => { dragId = null; document.querySelectorAll('.nf.over').forEach((x) => x.classList.remove('over')); });
  $('nFolders').addEventListener('dragover', (e) => { const b = e.target.closest('.nf[data-f]'); if (!dragId || !b || b.dataset.f === '*') return; e.preventDefault(); document.querySelectorAll('.nf.over').forEach((x) => x.classList.remove('over')); b.classList.add('over'); });
  $('nFolders').addEventListener('dragleave', (e) => { const b = e.target.closest('.nf'); if (b) b.classList.remove('over'); });
  $('nFolders').addEventListener('drop', async (e) => {
    const b = e.target.closest('.nf[data-f]'); if (!dragId || !b || b.dataset.f === '*') return;
    e.preventDefault(); const n = byId(dragId); dragId = null; if (!n) return;
    n.folder = b.dataset.f || null; list(); if (cur === n.id) folderSelect(n);
    try { await api('PUT', '/' + n.id, { folder: n.folder }); toast('Nota movida.'); } catch { toast('No se pudo mover.'); }
  });

  $('nAdd').addEventListener('click', async () => {
    await flush();
    try {
      const d = await api('POST', '', { title: '', body: '', date: today(), folder: fsel !== '*' && fsel ? fsel : null });
      notes.push(d.note); q = ''; $('nQ').value = ''; show(d.note.id); $('nTitle').focus();
    } catch { toast('No se pudo crear la nota.'); }
  });
  $('nPin').addEventListener('click', async () => {
    const n = byId(cur); if (!n) return; n.pin = !n.pin; $('nPin').classList.toggle('on', n.pin); list();
    try { await api('PUT', '/' + n.id, { pin: n.pin }); } catch { toast('No se pudo fijar.'); }
  });
  $('nDel').addEventListener('click', async () => {
    const n = byId(cur); if (!n) return;
    if (!confirm('¿Borrar la nota «' + label(n) + '»? No se puede deshacer.')) return;
    try { await api('DELETE', '/' + n.id); notes = notes.filter((x) => x.id !== n.id); dirty = false; cur = null; const first = visible()[0]; show(first && window.innerWidth > 760 ? first.id : null); toast('Nota borrada.'); }
    catch { toast('No se pudo borrar.'); }
  });

  api('GET', '').then((d) => { notes = d.notes; folders = d.folders || []; const first = visible()[0]; if (first && window.innerWidth > 760) show(first.id); else list(); })
    .catch(() => { $('nEmpty').textContent = 'No se pudieron cargar las notas.'; });
})();
