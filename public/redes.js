// Redes sociales: lista de clientes y alta de uno nuevo.
(function () {
  const dlg = document.getElementById('rdDlg'), form = document.getElementById('rdForm');
  if (!dlg || !form) return;
  // Buscador y filtro por grupo
  const q = document.getElementById('rdQ'), chips = document.getElementById('rdChips'), none = document.getElementById('rdNone');
  let grp = '*';
  function filter() {
    const t = q ? q.value.trim().toLowerCase() : '';
    let n = 0;
    document.querySelectorAll('#rdList .ccard').forEach((c) => {
      const sec = c.closest('.cgrp');
      const okG = grp === '*' || !sec || sec.dataset.g === grp;
      const show = okG && (!t || c.dataset.q.includes(t));
      c.hidden = !show; if (show) n++;
    });
    document.querySelectorAll('#rdList .cgrp').forEach((s) => { s.hidden = !s.querySelector('.ccard:not([hidden])'); });
    if (none) none.hidden = n > 0;
  }
  /* Arrastrar y soltar: ordenar y cambiar de grupo */
  const list = document.getElementById('rdList');
  let drag = null, saving = false;
  const toast = (t) => { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.append(el); setTimeout(() => el.remove(), 3000); };
  const groupOf = (card) => { const s = card.closest('.cgrp'); return s ? s.dataset.g : ''; };
  async function persist(reload) {
    const items = [...list.querySelectorAll('.ccard')].map((c) => ({ id: c.dataset.id, group: groupOf(c) }));
    try {
      const r = await fetch('/api/redes/reorder', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }) });
      if (!r.ok) throw new Error();
      if (reload) location.reload(); else toast('Orden guardado.');
    } catch { toast('No se pudo guardar el orden.'); location.reload(); }
  }
  const clear = () => document.querySelectorAll('.dbefore,.dafter,.dgover').forEach((x) => x.classList.remove('dbefore', 'dafter', 'dgover'));
  if (list) {
    list.addEventListener('dragstart', (e) => { const c = e.target.closest('.ccard'); if (!c) return; drag = c; e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => c.classList.add('dragging'), 0); });
    list.addEventListener('dragend', () => { if (drag) drag.classList.remove('dragging'); drag = null; clear(); });
    list.addEventListener('dragover', (e) => {
      if (!drag) return;
      const c = e.target.closest('.ccard'), s = e.target.closest('.cgrp');
      if (!c && !s) return;
      e.preventDefault(); clear();
      if (c && c !== drag) { const r = c.getBoundingClientRect(); const after = (e.clientX - r.left) > r.width / 2 && (e.clientY - r.top) > r.height * 0.25 || (e.clientY - r.top) > r.height * 0.75; c.classList.add(after ? 'dafter' : 'dbefore'); c._after = after; }
      else if (s && !c) s.classList.add('dgover');
    });
    list.addEventListener('drop', (e) => {
      if (!drag) return;
      const c = e.target.closest('.ccard'), s = e.target.closest('.cgrp');
      if (!c && !s) return;
      e.preventDefault();
      const from = groupOf(drag);
      if (c && c !== drag) c.parentNode.insertBefore(drag, c._after ? c.nextSibling : c);
      else if (!c && s) s.querySelector('.ccards').append(drag);
      const changed = from !== groupOf(drag);
      drag.classList.remove('dragging'); drag = null; clear();
      persist(changed);
    });
  }
  if (chips) {
    chips.addEventListener('dragover', (e) => { const b = e.target.closest('[data-g]'); if (!drag || !b || b.dataset.g === '*') return; e.preventDefault(); clear(); b.classList.add('dgover'); });
    chips.addEventListener('dragleave', (e) => { const b = e.target.closest('[data-g]'); if (b) b.classList.remove('dgover'); });
    chips.addEventListener('drop', (e) => {
      const b = e.target.closest('[data-g]'); if (!drag || !b || b.dataset.g === '*') return;
      e.preventDefault();
      const g = b.dataset.g, sec = [...list.querySelectorAll('.cgrp')].find((x) => x.dataset.g === g);
      if (sec) sec.querySelector('.ccards').append(drag);
      const items = [...list.querySelectorAll('.ccard')].map((c) => ({ id: c.dataset.id, group: c === drag ? g : groupOf(c) }));
      drag = null; clear();
      fetch('/api/redes/reorder', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }) }).then(() => location.reload()).catch(() => toast('No se pudo mover.'));
    });
  }
  if (q) q.addEventListener('input', filter);
  if (chips) chips.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (!b) return; grp = b.dataset.g; chips.querySelectorAll('.chipf').forEach((x) => x.classList.toggle('on', x === b)); filter(); });
  window.PicfyClientForm = window.PicfyClientForm || {
    bind(f) {
      f.querySelectorAll('[data-sw]').forEach((b) => b.addEventListener('click', () => {
        f.color.value = b.dataset.sw; f.querySelectorAll('[data-sw]').forEach((x) => x.classList.toggle('on', x === b));
      }));
      f.color.addEventListener('input', () => f.querySelectorAll('[data-sw]').forEach((x) => x.classList.remove('on')));
    },
    read(f) {
      const networks = {};
      f.querySelectorAll('[data-net]').forEach((i) => { (networks[i.dataset.net] = networks[i.dataset.net] || {})[i.dataset.f] = i.value; });
      return { name: f.name.value, group: f.group ? f.group.value : '', color: f.color.value, font: (f.querySelector('[name=font]:checked') || {}).value || 'sans', networks, notes: f.notes.value };
    },
  };
  PicfyClientForm.bind(form);
  document.getElementById('rdAdd').addEventListener('click', () => { dlg.showModal(); form.name.focus(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const r = await fetch('/api/redes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(PicfyClientForm.read(form)) });
      const d = await r.json(); if (!r.ok) throw new Error();
      location.href = '/redes/' + d.id;
    } catch { btn.disabled = false; alert('No se pudo crear el cliente.'); }
  });
})();
