// Documentos de un cliente: carpetas, subida, vista previa y descarga.
(function () {
  const $ = (id) => document.getElementById(id);
  const cid = document.body.dataset.client;
  const root = $('docs');
  if (!cid || !root) return;
  const API = '/api/redes/' + cid + '/docs';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MAX = 25 * 1024 * 1024;
  function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.append(el); setTimeout(() => el.remove(), 3200); }
  async function api(method, path, body) {
    const r = await fetch(API + path, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || 'error'), { code: d.error });
    return d;
  }

  const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    folder: S('<path d="M3 7a2 2 0 012-2h4l2 2.5h8a2 2 0 012 2V17a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'),
    file: S('<path d="M7 3h7l5 5v11a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"/><path d="M14 3v5h5"/>'),
    img: S('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/>'),
    pdf: S('<path d="M7 3h7l5 5v11a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"/><path d="M14 3v5h5M8.5 15.5h7M8.5 12.5h4"/>'),
    sheet: S('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/>'),
    media: S('<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>'),
    eye: S('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    down: S('<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4 18v1a1 1 0 001 1h14a1 1 0 001-1v-1"/>'),
    edit: S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    move: S('<path d="M3 7a2 2 0 012-2h4l2 2.5h8a2 2 0 012 2V17a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M9 13h6M13 11l2 2-2 2"/>'),
    trash: S('<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/>'),
    home: S('<path d="M4 11l8-6.5 8 6.5M6 10v9h12v-9"/>'),
  };
  const ext = (n) => (String(n).toLowerCase().match(/\.([a-z0-9]{1,5})$/) || [])[1] || '';
  const kind = (it) => {
    const e = ext(it.name);
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif'].includes(e)) return 'img';
    if (e === 'pdf') return 'pdf';
    if (['txt', 'md', 'csv', 'json', 'log'].includes(e)) return 'text';
    if (['mp3', 'm4a', 'wav'].includes(e)) return 'audio';
    if (['mp4', 'webm', 'mov'].includes(e)) return 'video';
    if (['xls', 'xlsx'].includes(e)) return 'sheet';
    return 'other';
  };
  const iconOf = (it) => it.type === 'folder' ? IC.folder : ({ img: IC.img, pdf: IC.pdf, sheet: IC.sheet, audio: IC.media, video: IC.media }[kind(it)] || IC.file);
  const previewable = (it) => ['img', 'pdf', 'text', 'audio', 'video'].includes(kind(it));
  const size = (n) => n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
  const when = (t) => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: '2-digit' });
  const rawUrl = (it, dl) => `${API}/${it.id}/raw${dl ? '?dl=1' : ''}`;

  let items = [];
  let cur = (location.hash.match(/^#f=([0-9a-f]{16})$/) || [])[1] || null;
  let q = '';

  const byId = (id) => items.find((i) => i.id === id);
  const path = (id) => { const out = []; let c = byId(id); while (c) { out.unshift(c); c = c.parent ? byId(c.parent) : null; } return out; };
  const here = () => items.filter((i) => (i.parent || null) === (cur || null))
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name, 'es', { numeric: true }) : a.type === 'folder' ? -1 : 1));
  const shown = () => q ? items.filter((i) => i.name.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name, 'es')) : here();

  function crumbs() {
    const p = path(cur);
    $('docCrumbs').innerHTML = `<a href="#" data-go="">${IC.home}<span>Documentos</span></a>` + p.map((f, i) => `<i>/</i>${i === p.length - 1 ? `<b>${esc(f.name)}</b>` : `<a href="#f=${f.id}" data-go="${f.id}">${esc(f.name)}</a>`}`).join('');
  }

  function row(it) {
    const sub = it.type === 'folder'
      ? (() => { const n = items.filter((x) => x.parent === it.id).length; return n ? n + (n === 1 ? ' elemento' : ' elementos') : 'Vacía'; })()
      : `${size(it.size)} · ${when(it.at)}`;
    const where = q && it.parent ? `<span class="dwhere">${esc(path(it.parent).map((x) => x.name).join(' / '))}</span>` : '';
    const acts = (it.type === 'file' ? `<button class="iconbtn" data-a="view" title="${previewable(it) ? 'Ver' : 'Sin vista previa: se descarga'}" aria-label="Ver">${IC.eye}</button><a class="iconbtn" data-a="dl" href="${rawUrl(it, true)}" download title="Descargar" aria-label="Descargar">${IC.down}</a>` : '')
      + `<button class="iconbtn" data-a="ren" title="Cambiar nombre" aria-label="Cambiar nombre">${IC.edit}</button><button class="iconbtn" data-a="mov" title="Mover" aria-label="Mover">${IC.move}</button><button class="iconbtn" data-a="del" title="Borrar" aria-label="Borrar">${IC.trash}</button>`;
    return `<div class="docrow ${it.type}" data-id="${it.id}" draggable="true"><button class="dmain" type="button" data-a="open"><span class="dico k-${it.type === 'folder' ? 'folder' : kind(it)}">${iconOf(it)}</span><span class="dtxt"><b>${esc(it.name)}</b><em>${sub}</em>${where}</span></button><span class="dacts">${acts}</span></div>`;
  }

  function render() {
    crumbs();
    const list = shown();
    $('docList').innerHTML = list.length ? list.map(row).join('')
      : `<div class="glass emptybox">${q ? 'No hay nada con ese nombre.' : cur ? 'Esta carpeta está vacía. Sube archivos o arrástralos aquí.' : 'Aún no hay documentos. Crea carpetas (Briefing, Formularios, Contratos…) y sube los archivos del cliente; también puedes arrastrarlos aquí.'}</div>`;
  }

  async function load() {
    try { items = (await api('GET', '')).items; if (cur && !byId(cur)) cur = null; render(); }
    catch (e) { $('docList').innerHTML = `<div class="glass emptybox">No se pudieron cargar los documentos.</div>`; }
  }

  function go(id) { cur = id || null; q = ''; $('docFind').value = ''; history.replaceState(null, '', cur ? '#f=' + cur : location.pathname + location.search); render(); }

  /* Subida (uno a uno, para no pisar la lista) */
  async function upload(files) {
    const list = [...files];
    if (!list.length) return;
    let ok = 0;
    for (const f of list) {
      if (f.size > MAX) { toast(`«${f.name}» pesa más de 25 MB.`); continue; }
      if (!f.size) { toast(`«${f.name}» está vacío.`); continue; }
      toast(`Subiendo ${ok + 1} de ${list.length}…`);
      try {
        const r = await fetch(`${API}/file?name=${encodeURIComponent(f.name)}${cur ? '&parent=' + cur : ''}`, { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: f });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error);
        items.push(d.item); ok++; render();
      } catch (e) { toast(`No se pudo subir «${f.name}».`); }
    }
    if (ok) toast(ok === 1 ? 'Archivo subido.' : ok + ' archivos subidos.');
  }
  $('docUp').addEventListener('click', () => $('docFile').click());
  $('docFile').addEventListener('change', (e) => { upload(e.target.files); e.target.value = ''; });
  const drop = $('docDrop'), over = drop.querySelector('.docover');
  let dd = 0;
  const hasFiles = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  drop.addEventListener('dragenter', (e) => { if (!hasFiles(e)) return; e.preventDefault(); dd++; over.hidden = false; });
  drop.addEventListener('dragleave', (e) => { if (!hasFiles(e)) return; dd = Math.max(0, dd - 1); if (!dd) over.hidden = true; });
  drop.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
  drop.addEventListener('drop', (e) => { if (!hasFiles(e)) return; e.preventDefault(); dd = 0; over.hidden = true; upload(e.dataTransfer.files); });

  /* Carpeta nueva */
  $('docNewF').addEventListener('click', async () => {
    const name = prompt('Nombre de la carpeta');
    if (!name || !name.trim()) return;
    try { const d = await api('POST', '/folder', { name, parent: cur }); items.push(d.item); render(); }
    catch (e) { toast(e.code === 'depth' ? 'Demasiados niveles de carpetas.' : 'No se pudo crear la carpeta.'); }
  });
  $('docFind').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); render(); });

  /* Acciones de cada fila */
  async function rename(it) {
    const name = prompt('Nuevo nombre', it.name);
    if (!name || !name.trim() || name.trim() === it.name) return;
    try { const d = await api('PUT', '/' + it.id, { name }); Object.assign(it, d.item); render(); } catch { toast('No se pudo cambiar el nombre.'); }
  }
  async function remove(it) {
    const n = it.type === 'folder' ? [...descend(it.id)].length - 1 : 0;
    const msg = it.type === 'folder' ? `¿Borrar la carpeta «${it.name}»${n ? ' y los ' + n + ' elementos que contiene' : ''}? No se puede deshacer.` : `¿Borrar «${it.name}»? No se puede deshacer.`;
    if (!confirm(msg)) return;
    try { await api('DELETE', '/' + it.id); await load(); toast('Borrado.'); } catch { toast('No se pudo borrar.'); }
  }
  function descend(id) { const out = new Set([id]); let g = true; while (g) { g = false; for (const i of items) if (i.parent && out.has(i.parent) && !out.has(i.id)) { out.add(i.id); g = true; } } return out; }

  async function moveTo(it, parent) {
    try { const d = await api('PUT', '/' + it.id, { parent }); Object.assign(it, d.item); render(); toast('Movido.'); }
    catch (e) { toast(e.code === 'cycle' ? 'No se puede mover una carpeta dentro de sí misma.' : e.code === 'depth' ? 'Demasiados niveles de carpetas.' : 'No se pudo mover.'); }
  }
  const moveDlg = $('docMove');
  function openMove(it) {
    const bad = it.type === 'folder' ? descend(it.id) : new Set();
    const folders = items.filter((i) => i.type === 'folder' && !bad.has(i.id));
    const lvl = (f) => path(f.id).length - 1;
    const tree = (parent) => folders.filter((f) => (f.parent || null) === parent).sort((a, b) => a.name.localeCompare(b.name, 'es')).map((f) => `<button type="button" class="dtree" data-to="${f.id}" style="--l:${lvl(f)}"${(it.parent || null) === f.id ? ' disabled' : ''}>${IC.folder}<span>${esc(f.name)}</span></button>${tree(f.id)}`).join('');
    $('docTree').innerHTML = `<button type="button" class="dtree" data-to="" style="--l:0"${!it.parent ? ' disabled' : ''}>${IC.home}<span>Documentos (inicio)</span></button>` + tree(null);
    moveDlg._it = it;
    moveDlg.showModal();
  }
  $('docTree').addEventListener('click', (e) => { const b = e.target.closest('[data-to]'); if (!b) return; const it = moveDlg._it; moveDlg.close(); moveTo(it, b.dataset.to || null); });
  moveDlg.addEventListener('click', (e) => { if (e.target === moveDlg || e.target.closest('[data-close]')) moveDlg.close(); });

  $('docList').addEventListener('click', (e) => {
    const rowEl = e.target.closest('.docrow'); if (!rowEl) return;
    const it = byId(rowEl.dataset.id); if (!it) return;
    const a = e.target.closest('[data-a]'); if (!a) return;
    const act = a.dataset.a;
    if (act === 'dl') return;
    if (act === 'open') return it.type === 'folder' ? go(it.id) : openPrev(it);
    if (act === 'view') return openPrev(it);
    if (act === 'ren') return rename(it);
    if (act === 'mov') return openMove(it);
    if (act === 'del') return remove(it);
  });
  $('docCrumbs').addEventListener('click', (e) => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); go(a.dataset.go); });

  /* Arrastrar un elemento a una carpeta (o a una miga de pan) para moverlo */
  let dragId = null;
  $('docList').addEventListener('dragstart', (e) => { const r = e.target.closest('.docrow'); if (!r) return; dragId = r.dataset.id; e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; r.classList.add('drag'); });
  $('docList').addEventListener('dragend', (e) => { dragId = null; document.querySelectorAll('.drag,.dover').forEach((x) => x.classList.remove('drag', 'dover')); });
  $('docList').addEventListener('dragover', (e) => { const r = e.target.closest('.docrow.folder'); if (!dragId || !r || r.dataset.id === dragId) return; e.preventDefault(); document.querySelectorAll('.dover').forEach((x) => x.classList.remove('dover')); r.classList.add('dover'); });
  $('docList').addEventListener('drop', (e) => { const r = e.target.closest('.docrow.folder'); if (!dragId || !r || r.dataset.id === dragId) return; e.preventDefault(); e.stopPropagation(); const it = byId(dragId); dragId = null; r.classList.remove('dover'); if (it) moveTo(it, r.dataset.id); });
  $('docCrumbs').addEventListener('dragover', (e) => { if (dragId && e.target.closest('[data-go]')) e.preventDefault(); });
  $('docCrumbs').addEventListener('drop', (e) => { const a = e.target.closest('[data-go]'); if (!dragId || !a) return; e.preventDefault(); const it = byId(dragId); dragId = null; if (it) moveTo(it, a.dataset.go || null); });

  /* Vista previa */
  const dlg = $('docPrev'), body = $('dpBody');
  let pv = null;
  const siblings = () => shown().filter((i) => i.type === 'file');
  async function openPrev(it) {
    pv = it;
    $('dpName').textContent = it.name;
    $('dpDl').href = rawUrl(it, true);
    $('dpDl').setAttribute('download', it.name);
    const sib = siblings(); const i = sib.findIndex((x) => x.id === it.id);
    $('dpPrev').hidden = i <= 0; $('dpNext').hidden = i < 0 || i >= sib.length - 1;
    const u = rawUrl(it), k = kind(it);
    body.innerHTML = '';
    if (!dlg.open) dlg.showModal();
    if (k === 'img') body.innerHTML = `<img src="${u}" alt="${esc(it.name)}">`;
    else if (k === 'pdf') body.innerHTML = `<iframe src="${u}" title="${esc(it.name)}"></iframe>`;
    else if (k === 'audio') body.innerHTML = `<audio src="${u}" controls autoplay></audio>`;
    else if (k === 'video') body.innerHTML = `<video src="${u}" controls playsinline></video>`;
    else if (k === 'text') {
      body.innerHTML = '<p class="muted">Cargando…</p>';
      try {
        const r = await fetch(u); let t = await r.text();
        if (pv !== it) return;
        const cut = t.length > 200000; if (cut) t = t.slice(0, 200000);
        body.innerHTML = `<pre>${esc(t)}</pre>${cut ? '<p class="muted small">Solo se muestra el principio; descarga el archivo para verlo entero.</p>' : ''}`;
      } catch { body.innerHTML = '<p class="muted">No se pudo cargar.</p>'; }
    } else body.innerHTML = `<div class="dpnone">${IC.file}<p>Este tipo de archivo no tiene vista previa.</p><a class="btn primary" href="${rawUrl(it, true)}" download="${esc(it.name)}">Descargar</a></div>`;
  }
  function step(d) { const sib = siblings(); const i = sib.findIndex((x) => x.id === (pv && pv.id)); const n = sib[i + d]; if (n) openPrev(n); }
  $('dpPrev').addEventListener('click', () => step(-1));
  $('dpNext').addEventListener('click', () => step(1));
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  dlg.addEventListener('close', () => { body.innerHTML = ''; pv = null; });
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });

  window.addEventListener('hashchange', () => { const m = (location.hash.match(/^#f=([0-9a-f]{16})$/) || [])[1] || null; if (m !== cur) { cur = m; if (cur && !byId(cur)) cur = null; render(); } });
  load();
})();
