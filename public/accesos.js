// Notas de un cliente: pestañas «Enlaces de interés» y «Usuarios y contraseñas».
(function () {
  const $ = (id) => document.getElementById(id);
  const cid = document.body.dataset.client;
  if (!cid || !$('nSub')) return;
  const API = '/api/redes/' + cid + '/notas';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (t) => { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.append(el); setTimeout(() => el.remove(), 2500); };
  async function api(method, path, body) {
    const r = await fetch(API + path, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'error'); return d;
  }
  const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const EDIT = S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>');
  const TRASH = S('<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/>');
  const COPY = S('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>');
  const EYE = S('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
  const EYEOFF = S('<path d="M3 3l18 18"/><path d="M10.6 6.1A9.7 9.7 0 0112 6c6.5 0 10 6 10 6a17 17 0 01-3.2 3.9M6.5 7.6A16.5 16.5 0 002 12s3.5 6 10 6a9.6 9.6 0 004-.9"/>');
  const OPEN = S('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>');
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

  // Secciones
  const secs = { notas: $('nSecNotes'), enlaces: $('nSecLinks'), accesos: $('nSecAccs') };
  let loaded = {};
  function go(s) {
    if (!secs[s]) s = 'notas';
    Object.entries(secs).forEach(([k, el]) => { el.hidden = k !== s; });
    $('nSub').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.s === s));
    if (location.hash.slice(1) !== s) history.replaceState(null, '', s === 'notas' ? location.pathname + location.search : '#' + s);
    if (s === 'enlaces' && !loaded.l) { loaded.l = 1; loadLinks(); }
    if (s === 'accesos' && !loaded.a) { loaded.a = 1; loadAccs(); }
    if (s !== 'accesos') hideAll();
  }
  $('nSub').addEventListener('click', (e) => { const b = e.target.closest('button[data-s]'); if (b) go(b.dataset.s); });

  // Enlaces
  let links = [], lkEdit = null;
  async function loadLinks() { try { links = (await api('GET', '/enlaces')).links; } catch { toast('No se pudieron cargar los enlaces'); } drawLinks(); }
  function drawLinks() {
    $('lkList').innerHTML = links.length ? links.slice().sort((a, b) => b.at - a.at).map((l) => `<div class="lkrow" data-id="${l.id}"><div class="lkmain"><a class="lkt" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.title || host(l.url))}</a><span class="lku">${esc(host(l.url))}${l.note ? ' · ' + esc(l.note) : ''}</span></div><div class="acbtns"><a class="iconbtn" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" title="Abrir" aria-label="Abrir">${OPEN}</a><button class="iconbtn" type="button" data-a="edit" title="Editar" aria-label="Editar">${EDIT}</button><button class="iconbtn" type="button" data-a="del" title="Borrar" aria-label="Borrar">${TRASH}</button></div></div>`).join('') : '<div class="glass emptybox">Aún no hay enlaces. Añade el primero con «+ Enlace».</div>';
  }
  function openLink(l) {
    lkEdit = l; const f = $('lkForm'); $('lkTitle').textContent = l ? 'Editar enlace' : 'Nuevo enlace';
    f.url.value = l ? l.url : ''; f.title.value = l ? l.title : ''; f.note.value = l ? l.note : ''; $('lkDlg').showModal();
  }
  $('lkAdd').onclick = () => openLink(null);
  $('lkList').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const l = links.find((x) => x.id === b.closest('.lkrow').dataset.id); if (!l) return;
    if (b.dataset.a === 'edit') return openLink(l);
    if (!confirm('¿Borrar este enlace?')) return;
    try { await api('DELETE', '/enlaces/' + l.id); links = links.filter((x) => x !== l); drawLinks(); } catch { toast('No se pudo borrar'); }
  });
  $('lkForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const body = { url: f.url.value, title: f.title.value, note: f.note.value };
    try {
      if (lkEdit) { const r = await api('PUT', '/enlaces/' + lkEdit.id, body); Object.assign(lkEdit, r.link); } else links.push((await api('POST', '/enlaces', body)).link);
      $('lkDlg').close(); drawLinks();
    } catch (er) { toast(er.message === 'url' ? 'La dirección no es válida' : 'No se pudo guardar'); }
  });

  // Accesos
  let accs = [], acEdit = null, shown = {}, timers = {};
  async function loadAccs() {
    try { const d = await api('GET', '/accesos'); accs = d.accounts; if (!d.crypto) $('acInfo').textContent = 'Falta configurar la clave de cifrado en el servidor: aún no se pueden guardar contraseñas.'; } catch { toast('No se pudieron cargar los accesos'); }
    drawAccs();
  }
  function hideAll() { shown = {}; Object.values(timers).forEach(clearTimeout); timers = {}; if (loaded.a) drawAccs(); }
  function drawAccs() {
    $('acList').innerHTML = accs.length ? accs.map((a) => `<div class="acrow" data-id="${a.id}"><div class="acs"><b>${esc(a.service)}</b>${a.url ? `<small>${esc(host(a.url))}</small>` : ''}</div>
<div class="acf"><span class="v" title="Usuario">${a.user ? esc(a.user) : '<i class="muted">sin usuario</i>'}</span>${a.user ? `<button class="iconbtn" type="button" data-a="cu" title="Copiar usuario" aria-label="Copiar usuario">${COPY}</button>` : ''}</div>
<div class="acf"><span class="v" data-pv>${a.hasPass ? (shown[a.id] != null ? esc(shown[a.id]) : '••••••••••') : '<i class="muted">sin contraseña</i>'}</span>${a.hasPass ? `<button class="iconbtn" type="button" data-a="eye" title="${shown[a.id] != null ? 'Ocultar' : 'Mostrar'} contraseña" aria-label="Mostrar u ocultar contraseña">${shown[a.id] != null ? EYEOFF : EYE}</button><button class="iconbtn" type="button" data-a="cp" title="Copiar contraseña" aria-label="Copiar contraseña">${COPY}</button>` : ''}</div>
<div class="acbtns">${a.url ? `<a class="iconbtn" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" title="Abrir" aria-label="Abrir">${OPEN}</a>` : ''}<button class="iconbtn" type="button" data-a="edit" title="Editar" aria-label="Editar">${EDIT}</button><button class="iconbtn" type="button" data-a="del" title="Borrar" aria-label="Borrar">${TRASH}</button></div>
${a.note ? `<div class="acn">${esc(a.note)}</div>` : ''}</div>`).join('') : '<div class="glass emptybox">Aún no hay accesos. Añade el primero con «+ Acceso».</div>';
  }
  const secret = async (id) => (await api('GET', '/accesos/' + id + '/clave')).pass;
  async function copy(text, ok) { try { await navigator.clipboard.writeText(text); toast(ok); } catch { toast('No se pudo copiar'); } }
  function openAcc(a) {
    acEdit = a; const f = $('acForm'); $('acTitle').textContent = a ? 'Editar acceso' : 'Nuevo acceso';
    f.service.value = a ? a.service : ''; f.url.value = a ? a.url : ''; f.user.value = a ? a.user : ''; f.note.value = a ? a.note : '';
    f.pass.value = ''; f.pass.placeholder = a && a.hasPass ? 'Dejar vacío para no cambiarla' : ''; $('acDlg').showModal();
  }
  $('acAdd').onclick = () => openAcc(null);
  $('acList').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = accs.find((x) => x.id === b.closest('.acrow').dataset.id); if (!a) return;
    try {
      if (b.dataset.a === 'edit') return openAcc(a);
      if (b.dataset.a === 'cu') return copy(a.user, 'Usuario copiado');
      if (b.dataset.a === 'cp') return copy(await secret(a.id), 'Contraseña copiada');
      if (b.dataset.a === 'eye') {
        if (shown[a.id] != null) { delete shown[a.id]; clearTimeout(timers[a.id]); } else {
          shown[a.id] = await secret(a.id); timers[a.id] = setTimeout(() => { delete shown[a.id]; drawAccs(); }, 15000);
        }
        return drawAccs();
      }
      if (b.dataset.a === 'del') {
        if (!confirm('¿Borrar este acceso? No se puede deshacer.')) return;
        await api('DELETE', '/accesos/' + a.id); accs = accs.filter((x) => x !== a); drawAccs();
      }
    } catch { toast('No se pudo completar la acción'); }
  });
  $('acForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target; const body = { service: f.service.value, url: f.url.value, user: f.user.value, note: f.note.value };
    if (f.pass.value) body.pass = f.pass.value;
    try {
      if (acEdit) { const r = await api('PUT', '/accesos/' + acEdit.id, body); Object.assign(acEdit, r.account); delete shown[acEdit.id]; } else accs.push((await api('POST', '/accesos', body)).account);
      f.pass.value = ''; $('acDlg').close(); drawAccs();
    } catch (er) { toast(er.message === 'nosecret' ? 'Falta la clave de cifrado en el servidor' : 'No se pudo guardar'); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hideAll(); });

  go(location.hash.slice(1));
})();
