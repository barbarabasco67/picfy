// Quiz familiar: se juega en una sola pantalla (móvil, tablet o tele). Todo se guarda en el propio navegador.
(function () {
  const PREG = window.QUIZ_PREGUNTAS || [];
  const COLORS = ['#c8283c', '#1f7a55', '#c9962b', '#2d6aa8', '#8e3b8f', '#d9702a', '#1f9fb3', '#6b7280', '#b8456b', '#4f8a2e'];
  const MAXP = 30;
  const KEY = 'picfy_quiz_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { check: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), play: S('<path d="M8 5l11 7-11 7z"/>'), eye: S('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), plus: S('<path d="M12 5v14M5 12h14"/>'), bulb: S('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>'), star: S('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'), flag: S('<path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/>'), crown: S('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'), redo: S('<path d="M20 11a8 8 0 10-2.3 6M20 4v7h-7"/>') };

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

  function tablero() {
    $('qReset').hidden = false;
    const n = total() + 1, mob = innerWidth < 640, T = mob ? 30 : 36, prev = st.prev || {}, last = st.i >= total();
    const mc = mob ? 3 : 6, cols = Math.ceil(n / Math.ceil(n / mc)), rowsN = Math.ceil(n / cols);
    $('screen').innerHTML = `<section class="card boardcard fade"><div class="gboard" id="gb"></div>
<div class="legend" id="lg"></div>
<div class="whofoot"><button class="btn" id="cont" type="button">${last ? 'Ver el resultado final' : 'Siguiente pregunta'}</button></div></section>`;
    const gb = $('gb'), W = gb.clientWidth, cw = W / cols, R = mob ? 26 : 33;
    const at = (sc) => { const m = {}; st.players.forEach((p) => { const pos = Math.min(sc[p.id] || 0, n - 1); (m[pos] = m[pos] || []).push(p); }); return m; };
    const a = at(prev), bb = at(st.scores);
    const per = Math.max(1, Math.floor((cw - 8 - T) / (T * .7)) + 1);
    const need = Math.max(1, ...[a, bb].flatMap((m) => Object.values(m).map((g) => Math.ceil(g.length / per))));
    const rh = R * 2 + 46 + need * T * 1.05;
    gb.style.height = rowsN * rh + 'px';
    const ctr = (i) => { const r = Math.floor(i / cols), k = i % cols, col = r % 2 ? cols - 1 - k : k; return { x: (col + .5) * cw, y: r * rh + rh - R - 22 }; };
    const pts = Array.from({ length: n }, (_, i) => ctr(i));
    const road = 'M' + pts.map((p) => p.x + ' ' + p.y).join(' L');
    const names = (i) => (i === 0 ? 'SALIDA' : i === n - 1 ? 'META' : '');
    gb.innerHTML = `<svg class="road" width="${W}" height="${rowsN * rh}" viewBox="0 0 ${W} ${rowsN * rh}"><path d="${road}" fill="none" stroke="#e6cf9c" stroke-width="${R * 1.15}" stroke-linecap="round" stroke-linejoin="round"/><path d="${road}" fill="none" stroke="#fff6e0" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" stroke-linejoin="round"/></svg>`
      + pts.map((p, i) => `<div class="cas c${i % 3}${i === 0 || i === n - 1 ? ' end' : ''}" style="left:${p.x}px;top:${p.y}px;width:${R * 2}px;height:${R * 2}px">${i === 0 ? I.play : i === n - 1 ? I.flag : '<b>' + i + '</b>'}${names(i) ? '<em>' + names(i) + '</em>' : ''}</div>`).join('') + '<div id="tks"></div>';
    const pawn = (p, k) => `<svg viewBox="0 0 24 30" width="${T}" height="${T * 1.25}"><circle cx="12" cy="8" r="6" fill="${p.c}" stroke="#fff" stroke-width="1.6"/><path d="M4.5 28.5C4.5 20.5 8.5 16 12 15c3.5 1 7.5 5.5 7.5 13.5z" fill="${p.c}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><text x="12" y="25" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${esc(initial(p.n).toUpperCase())}</text></svg>`;
    const xy = (m, id) => { for (const i in m) { const k = m[i].findIndex((p) => p.id === id); if (k > -1) { const c = pts[i], g = m[i].length, pr = Math.min(per, g), kk = k % per, row = Math.floor(k / per), inRow = Math.min(per, g - row * per); const w = T + (inRow - 1) * T * .7; return { x: c.x - w / 2 + kk * T * .7, y: c.y - R * .45 - T * 1.25 - row * T * 1.05 + (kk % 2) * 0, i: +i }; } } return { x: 0, y: 0, i: 0 }; };
    const tks = $('tks');
    tks.innerHTML = st.players.map((p, k) => { const s = xy(a, p.id); return `<span class="tk" data-id="${p.id}" title="${esc(p.n)}" style="left:${s.x}px;top:${s.y}px">${pawn(p)}<u>+1</u></span>`; }).join('');
    $('lg').innerHTML = st.players.map((p) => `<span class="lgi"><i style="background:${p.c}"></i>${esc(p.n)} <b>${st.scores[p.id] || 0}</b></span>`).join('');
    setTimeout(() => {
      let d = 0;
      st.players.forEach((p) => {
        const s = xy(a, p.id), e = xy(bb, p.id), el = tks.querySelector(`[data-id="${p.id}"]`);
        const moved = s.i !== e.i; el.style.transitionDelay = moved ? (d * 120) + 'ms' : '0ms';
        if (moved) { el.classList.add('hop'); el.style.animationDelay = (d * 120) + 'ms'; el.style.zIndex = 5; d++; }
        el.style.left = e.x + 'px'; el.style.top = e.y + 'px';
      });
    }, 800);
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
