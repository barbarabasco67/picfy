// Quiz familiar: se juega en una sola pantalla (móvil, tablet o tele). Todo se guarda en el propio navegador.
(function () {
  const PREG = window.QUIZ_PREGUNTAS || [];
  const COLORS = ['#c8283c', '#1f7a55', '#c9962b', '#2d6aa8', '#8e3b8f', '#d9702a', '#1f9fb3', '#6b7280', '#b8456b', '#4f8a2e'];
  const MAXP = 30;
  const KEY = 'picfy_quiz_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { check: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), play: S('<path d="M8 5l11 7-11 7z"/>'), eye: S('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), plus: S('<path d="M12 5v14M5 12h14"/>'), bulb: S('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>'), star: S('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'), flag: S('<path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/>'), gift: S('<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M12 9v11M3 9h18M12 9C9 9 6.800 7.500 7.500 6 9 4 12 7 12 9zM12 9c3 0 5.200-1.500 4.500-3C15 4 12 7 12 9z"/>'), bell: S('<path d="M6 17v-6a6 6 0 0112 0v6l2 2H4z"/><path d="M10 21h4"/>'), tree: S('<path d="M12 3l4 6h-2.500l3.500 5h-3l3 5H7l3-5H7l3.500-5H8z"/><path d="M12 19v2"/>'), crown: S('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'), redo: S('<path d="M20 11a8 8 0 10-2.3 6M20 4v7h-7"/>') };

  let st = load() || { stage: 'inicio', players: [], i: 0, scores: {}, shown: false, picks: [] };
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} }
  const uid = () => Math.random().toString(36).slice(2, 8);
  const initial = (n) => (n.trim()[0] || '?');
  const av = (p, cls = '') => `<span class="av ${cls}" style="--c:${p.c}">${esc(initial(p.n))}</span>`;
  const total = () => PREG.length;
  let bumped = [];

  function board(highlight = []) {
    const lead = Math.max(0, ...st.players.map((p) => st.scores[p.id] || 0));
    return `<div class="board" aria-label="Marcador">${st.players.map((p) => {
      const pts = st.scores[p.id] || 0;
      return `<div class="bp${pts && pts === lead ? ' lead' : ''}${highlight.includes(p.id) ? ' bump' : ''}">${av(p, 'sm')}<div><span class="nm">${esc(p.n)}</span><span class="pt">${pts}<small>${pts === 1 ? 'punto' : 'puntos'}</small></span></div></div>`;
    }).join('')}</div>`;
  }

  function inicio() {
    $('qReset').hidden = true;
    $('screen').innerHTML = `<section class="hero fade start"><h1>¿Cuánto nos <span>conocemos</span>?</h1><div class="orn"><i></i>${I.star}<i></i></div></section>
<section class="card players-card fade"><h2>¿Quién juega?</h2>
<form class="addrow" id="addF" autocomplete="off"><input id="pName" maxlength="20" placeholder="Nombre del participante" aria-label="Nombre del participante"><button class="btn" type="submit">${I.plus}<span>Añadir</span></button></form>
<div class="plist" id="pList"></div>
<div class="startrow"><span class="muted" id="pCount"></span><button class="btn" id="go" type="button">${I.play} Empezar el quiz</button></div></section>`;
    const draw = () => {
      $('pList').innerHTML = st.players.length ? st.players.map((p) => `<span class="pchip">${av(p)}<span>${esc(p.n)}</span><button type="button" data-rm="${p.id}" aria-label="Quitar a ${esc(p.n)}">×</button></span>`).join('') : '<span class="pnone">Todavía no hay nadie. Escribe un nombre y pulsa «Añadir».</span>';
      $('pCount').textContent = st.players.length + (st.players.length === 1 ? ' participante' : ' participantes');
      $('go').disabled = st.players.length < 1 || !total();
    };
    draw();
    $('addF').onsubmit = (e) => {
      e.preventDefault(); const n = $('pName').value.trim(); if (!n || st.players.length >= MAXP) return;
      st.players.push({ id: uid(), n, c: COLORS[st.players.length % COLORS.length] }); $('pName').value = ''; save(); draw(); $('pName').focus();
    };
    $('pList').onclick = (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; st.players = st.players.filter((p) => p.id !== b.dataset.rm); st.players.forEach((p, k) => { p.c = COLORS[k % COLORS.length]; }); save(); draw(); };
    $('go').onclick = () => { st.stage = 'juego'; st.i = 0; st.scores = {}; st.players.forEach((p) => { st.scores[p.id] = 0; }); st.shown = false; st.picks = []; save(); render(); };
  }

  function juego() {
    $('qReset').hidden = false;
    const q = PREG[st.i]; const L = 'ABCD';
    const pct = Math.round((st.i / total()) * 100);
    const opts = q.o.map((t, k) => `<button type="button" class="opt${st.shown ? (k === q.c ? ' right' : ' dim') : ''}" data-k="${k}"${st.shown ? ' disabled' : ''}><span class="lt">${L[k]}</span><span>${esc(t)}</span><span class="tick">${I.check}</span></button>`).join('');
    let lower = '';
    if (st.shown) lower = `<section class="card who fade"><h3>¿Quién ha acertado?</h3>
<div class="wgrid">${st.players.map((p) => `<button class="wp${st.picks.includes(p.id) ? ' on' : ''}" type="button" data-p="${p.id}" aria-pressed="${st.picks.includes(p.id)}">${av(p, 'sm')}<span class="nm">${esc(p.n)}</span><span class="plus">+1</span><span class="ck">${I.check}</span></button>`).join('')}</div>
<div class="whofoot"><button class="link" id="none" type="button">Nadie ha acertado</button><button class="btn" id="next" type="button">${st.i + 1 >= total() ? 'Ver el resultado final' : 'Sumar puntos y seguir'}</button></div></section>`;
    $('screen').innerHTML = `${board(bumped)}<div class="prog"><span>Pregunta ${st.i + 1} de ${total()}</span><div class="bar"><i style="width:${pct}%"></i></div></div>
<section class="card qcard fade"><h2>${esc(q.q)}</h2></section><div class="opts">${opts}</div>${lower}`;
    bumped = [];
    if (!st.shown) {
      document.querySelector('.opts').onclick = (e) => {
        const b = e.target.closest('.opt'); if (!b) return;
        if (+b.dataset.k !== q.c) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
        st.shown = true; save(); render(); setTimeout(() => $('screen').querySelector('.who').scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
      };
      return;
    }
    document.querySelector('.wgrid').onclick = (e) => {
      const b = e.target.closest('[data-p]'); if (!b) return; const id = b.dataset.p;
      st.picks = st.picks.includes(id) ? st.picks.filter((x) => x !== id) : st.picks.concat(id); save(); b.classList.toggle('on'); b.setAttribute('aria-pressed', st.picks.includes(id));
    };
    const advance = () => {
      const prev = Object.assign({}, st.scores);
      const got = st.picks.length;
      st.picks.forEach((id) => { st.scores[id] = (st.scores[id] || 0) + 1; });
      st.picks = []; st.shown = false; st.i += 1; st.prev = prev;
      st.stage = got ? 'tablero' : (st.i >= total() ? 'final' : 'juego');
      save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('next').onclick = advance;
    $('none').onclick = () => { st.picks = []; advance(); };
  }

  // Peón de juego con degradado, cuello, base y la inicial del participante
  const mix = (hex, t) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(v + (t < 0 ? v : 255 - v) * t * (t < 0 ? -1 : 1) * (t < 0 ? -1 : 1) * (t < 0 ? 1 : 1)); const r = n >> 16, g = (n >> 8) & 255, bl = n & 255; const m = (v) => Math.max(0, Math.min(255, t < 0 ? Math.round(v * (1 + t)) : Math.round(v + (255 - v) * t))); return '#' + [r, g, bl].map((v) => m(v).toString(16).padStart(2, '0')).join(''); };
  function pawn(p, w) {
    const id = 'pg' + p.id, hi = mix(p.c, .45), lo = mix(p.c, -.28);
    return `<svg viewBox="0 0 28 40" width="${w}" height="${w * 40 / 28}" aria-hidden="true"><defs><linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="${lo}"/><stop offset=".45" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient><radialGradient id="${id}h" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${mix(p.c, .7)}"/><stop offset=".55" stop-color="${p.c}"/><stop offset="1" stop-color="${lo}"/></radialGradient></defs>
<ellipse cx="14" cy="36.5" rx="12" ry="3.3" fill="rgba(0,0,0,.28)"/>
<path d="M3.5 36C3.5 27 9 23 14 20.5 19 23 24.5 27 24.5 36c0 1.6-4.8 2.6-10.5 2.6S3.5 37.600 3.5 36z" fill="url(#${id}b)" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>
<ellipse cx="14" cy="20.5" rx="6.8" ry="2.4" fill="${hi}" stroke="#fff" stroke-width="1.2"/>
<circle cx="14" cy="11.5" r="8" fill="url(#${id}h)" stroke="#fff" stroke-width="1.4"/>
<ellipse cx="11.3" cy="8.6" rx="2.6" ry="1.7" fill="#fff" opacity=".45" transform="rotate(-30 11.3 8.6)"/>
<text x="14" y="33" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" font-weight="700" fill="#fff" style="paint-order:stroke" stroke="rgba(0,0,0,.35)" stroke-width=".8">${esc(initial(p.n).toUpperCase())}</text></svg>`;
  }
  const SP = [I.tree, I.star, I.gift, I.bell];

  function spiral(g) {
    const out = []; let x0 = 0, y0 = 0, x1 = g - 1, y1 = g - 1;
    while (x0 <= x1 && y0 <= y1) {
      for (let x = x0; x <= x1; x++) out.push([x, y0]); y0++;
      for (let y = y0; y <= y1; y++) out.push([x1, y]); x1--;
      if (y0 <= y1) { for (let x = x1; x >= x0; x--) out.push([x, y1]); y1--; }
      if (x0 <= x1) { for (let y = y1; y >= y0; y--) out.push([x0, y]); x0++; }
    }
    return out;
  }

  function tablero() {
    $('qReset').hidden = false;
    const mob = innerWidth < 640, prev = st.prev || {}, last = st.i >= total();
    const g = Math.max(5, Math.ceil(Math.sqrt(total() + 1))), cells = g * g, end = cells - 1;
    const posOf = (pts) => Math.round(Math.min(pts, total()) * end / Math.max(1, total()));
    $('screen').innerHTML = `<section class="card boardcard fade"><div class="oca"><div class="gboard" id="gb"></div></div>
<div class="legend" id="lg"></div>
<div class="whofoot"><button class="btn" id="cont" type="button">${last ? 'Ver el resultado final' : 'Siguiente pregunta'}</button></div></section>`;
    const gb = $('gb'), host = gb.closest('.boardcard').clientWidth - 70, s = Math.min(mob ? 80 : 104, Math.floor(host / g)), BW = s * g;
    gb.style.width = gb.style.height = BW + 'px';
    const sp = spiral(g), T = Math.round(s * (st.players.length <= 4 ? .38 : st.players.length <= 8 ? .31 : .26));
    const cell = (i) => ({ x: sp[i][0] * s, y: sp[i][1] * s });
    const special = (i) => i > 0 && i < end && i % 5 === 3;
    gb.innerHTML = sp.map((c, i) => {
      const col = i === 0 || i === end ? 'e' : special(i) ? 'sp' : 'c' + (i % 4);
      const mid = i === 0 ? I.play + '<em>SALIDA</em>' : i === end ? I.gift + '<em>META</em>' : special(i) ? SP[Math.floor(i / 5) % 4] : '';
      return `<div class="oc ${col}" style="left:${c[0] * s}px;top:${c[1] * s}px;width:${s}px;height:${s}px"><span class="n">${i}</span>${mid}</div>`;
    }).join('') + '<div id="tks"></div>';
    const at = (sc) => { const m = {}; st.players.forEach((p) => { (m[posOf(sc[p.id] || 0)] = m[posOf(sc[p.id] || 0)] || []).push(p); }); return m; };
    const a = at(prev), bb = at(st.scores);
    const step = T * .62, per = Math.max(1, Math.floor((s - 10 - T) / step) + 1);
    const xy = (m, id) => { for (const i in m) { const k = m[i].findIndex((p) => p.id === id); if (k > -1) { const c = cell(+i), gsz = m[i].length, row = Math.floor(k / per), kk = k % per, inRow = Math.min(per, gsz - row * per), w = T + (inRow - 1) * step; return { x: c.x + s / 2 - w / 2 + kk * step, y: c.y + s - T * 1.43 - 4 - row * T * .5, i: +i }; } } return { x: 0, y: 0, i: 0 }; };
    const mid = (i) => { const c = cell(i); return { x: c.x + s / 2 - T / 2, y: c.y + s - T * 1.43 - 4 }; };
    const tks = $('tks');
    tks.innerHTML = st.players.map((p) => { const q = xy(a, p.id); return `<span class="tk" data-id="${p.id}" title="${esc(p.n)}" style="left:${q.x}px;top:${q.y}px;width:${T}px">${pawn(p, T)}<u>+${Math.max(1, posOf(st.scores[p.id] || 0) - posOf(prev[p.id] || 0))}</u></span>`; }).join('');
    $('lg').innerHTML = st.players.map((p) => `<span class="lgi"><i style="background:${p.c}"></i>${esc(p.n)} <b>${st.scores[p.id] || 0}</b></span>`).join('');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await wait(700);
      let d = 0;
      await Promise.all(st.players.map(async (p) => {
        const s0 = xy(a, p.id), e = xy(bb, p.id), el = tks.querySelector(`[data-id="${p.id}"]`);
        if (s0.i === e.i) return;
        const my = d++; await wait(my * 350); el.style.zIndex = 6; el.classList.add('go');
        for (let i = s0.i + 1; i <= e.i; i++) {
          const dest = i === e.i ? e : mid(i);
          el.style.left = dest.x + 'px'; el.style.top = dest.y + 'px';
          el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); await wait(300);
        }
        el.classList.add('done');
      }));
    })();
    $('cont').onclick = () => { st.stage = last ? 'final' : 'juego'; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  }

  function final() {
    $('qReset').hidden = false;
    const rank = st.players.slice().sort((a, b) => (st.scores[b.id] || 0) - (st.scores[a.id] || 0));
    const top = st.scores[rank[0].id] || 0;
    const pod = rank.slice(0, 3); const order = pod.length === 3 ? [1, 0, 2] : pod.length === 2 ? [1, 0] : [0];
    const winners = rank.filter((p) => (st.scores[p.id] || 0) === top && top > 0);
    $('screen').innerHTML = `<section class="hero fade"><h1>${winners.length > 1 ? 'Empate de <span>campeones</span>' : winners.length ? '¡Ganador: <span>' + esc(winners[0].n) + '</span>!' : 'Se acabó el <span>quiz</span>'}</h1></section>
<section class="card fade"><div class="podium">${order.map((k) => { const p = pod[k]; return `<div class="pod p${k + 1}" style="animation-delay:${(2 - k) * .15}s">${k === 0 ? `<span class="crown">${I.crown}</span>` : ''}${av(p)}<b>${esc(p.n)}</b><span class="pts">${st.scores[p.id] || 0} ${(st.scores[p.id] || 0) === 1 ? 'punto' : 'puntos'}</span><div class="blk"><span>${k + 1}</span></div></div>`; }).join('')}</div>
${rank.length > 3 ? `<div class="rest">${rank.slice(3).map((p, k) => `<div class="rrow"><span class="pos">${k + 4}</span>${av(p, 'sm')}<span class="nm">${esc(p.n)}</span><b>${st.scores[p.id] || 0} ${(st.scores[p.id] || 0) === 1 ? 'punto' : 'puntos'}</b></div>`).join('')}</div>` : ''}
<div class="whofoot"><button class="btn" id="again" type="button">${I.redo} Jugar otra vez</button><button class="btn sec" id="newp" type="button">Cambiar participantes</button></div></section>`;
    $('again').onclick = () => { st.stage = 'juego'; st.i = 0; st.shown = false; st.picks = []; st.players.forEach((p) => { st.scores[p.id] = 0; }); save(); render(); };
    $('newp').onclick = () => { st = { stage: 'inicio', players: [], i: 0, scores: {}, shown: false, picks: [] }; save(); render(); };
  }

  function render() { (st.stage === 'tablero' && st.players.length ? tablero : st.stage === 'juego' && PREG[st.i] ? juego : st.stage === 'final' && st.players.length ? final : inicio)(); }
  $('qReset').onclick = () => { if (confirm('¿Salir de la partida? Se perderán los puntos.')) { st.stage = 'inicio'; st.i = 0; st.scores = {}; st.shown = false; st.picks = []; save(); render(); } };
  render();
})();
