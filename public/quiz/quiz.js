// Quiz familiar: se juega en una sola pantalla (móvil, tablet o tele). Todo se guarda en el propio navegador.
(function () {
  const PREG = window.QUIZ_PREGUNTAS || [];
  const COLORS = ['#c8283c', '#1f7a55', '#c9962b', '#2d6aa8', '#8e3b8f', '#d9702a', '#1f9fb3', '#6b7280'];
  const KEY = 'picfy_quiz_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { check: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), play: S('<path d="M8 5l11 7-11 7z"/>'), eye: S('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), plus: S('<path d="M12 5v14M5 12h14"/>'), bulb: S('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>'), crown: S('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'), redo: S('<path d="M20 11a8 8 0 10-2.3 6M20 4v7h-7"/>') };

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
    $('screen').innerHTML = `<section class="hero fade"><h1>¡Feliz <span>Navidad</span>!<br>¿Cuánto nos conocemos?</h1><p>Un quiz de preguntas de la familia. Se responde en voz alta, se descubre la respuesta y se apuntan los puntos de quien acierta.</p></section>
<section class="card players-card fade"><h2>¿Quién juega?</h2><p>Añade a cada participante. Pueden ser hasta 8.</p>
<form class="addrow" id="addF" autocomplete="off"><input id="pName" maxlength="20" placeholder="Nombre del participante" aria-label="Nombre del participante"><button class="btn" type="submit">${I.plus}<span>Añadir</span></button></form>
<div class="plist" id="pList"></div>
<div class="startrow"><span class="muted">${total()} preguntas · 1 punto por acierto</span><button class="btn" id="go" type="button">${I.play} Empezar el quiz</button></div></section>`;
    const draw = () => {
      $('pList').innerHTML = st.players.length ? st.players.map((p) => `<span class="pchip">${av(p)}<span>${esc(p.n)}</span><button type="button" data-rm="${p.id}" aria-label="Quitar a ${esc(p.n)}">×</button></span>`).join('') : '<span class="pnone">Todavía no hay nadie. Escribe un nombre y pulsa «Añadir».</span>';
      $('go').disabled = st.players.length < 1 || !total();
    };
    draw();
    $('addF').onsubmit = (e) => {
      e.preventDefault(); const n = $('pName').value.trim(); if (!n || st.players.length >= 8) return;
      st.players.push({ id: uid(), n, c: COLORS[st.players.length % COLORS.length] }); $('pName').value = ''; save(); draw(); $('pName').focus();
    };
    $('pList').onclick = (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; st.players = st.players.filter((p) => p.id !== b.dataset.rm); st.players.forEach((p, k) => { p.c = COLORS[k % COLORS.length]; }); save(); draw(); };
    $('go').onclick = () => { st.stage = 'juego'; st.i = 0; st.scores = {}; st.players.forEach((p) => { st.scores[p.id] = 0; }); st.shown = false; st.picks = []; save(); render(); };
  }

  function juego() {
    $('qReset').hidden = false;
    const q = PREG[st.i]; const L = 'ABCD';
    const pct = Math.round((st.i / total()) * 100);
    const opts = q.o.map((t, k) => `<div class="opt${st.shown ? (k === q.c ? ' right' : ' dim') : ''}"><span class="lt">${L[k]}</span><span>${esc(t)}</span><span class="tick">${I.check}</span></div>`).join('');
    let lower = '';
    if (!st.shown) lower = `<div class="actrow"><button class="btn" id="reveal" type="button">${I.eye} Ver la respuesta</button></div>`;
    else lower = `${q.nota ? `<div class="nota">${I.bulb}<span>${esc(q.nota)}</span></div>` : ''}
<section class="card who fade"><h3>¿Quién ha acertado?</h3><p>Toca a cada participante que haya acertado.</p>
<div class="wgrid">${st.players.map((p) => `<button class="wp${st.picks.includes(p.id) ? ' on' : ''}" type="button" data-p="${p.id}" aria-pressed="${st.picks.includes(p.id)}">${av(p, 'sm')}<span class="nm">${esc(p.n)}</span><span class="plus">+1</span><span class="ck">${I.check}</span></button>`).join('')}</div>
<div class="whofoot"><button class="link" id="none" type="button">Nadie ha acertado</button><button class="btn" id="next" type="button">${st.i + 1 >= total() ? 'Ver el resultado final' : 'Sumar puntos y seguir'}</button></div></section>`;
    $('screen').innerHTML = `${board(bumped)}<div class="prog"><span>Pregunta ${st.i + 1} de ${total()}</span><div class="bar"><i style="width:${pct}%"></i></div></div>
<section class="card qcard fade"><h2>${esc(q.q)}</h2></section><div class="opts">${opts}</div>${lower}`;
    bumped = [];
    if (!st.shown) { $('reveal').onclick = () => { st.shown = true; save(); render(); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }; return; }
    document.querySelector('.wgrid').onclick = (e) => {
      const b = e.target.closest('[data-p]'); if (!b) return; const id = b.dataset.p;
      st.picks = st.picks.includes(id) ? st.picks.filter((x) => x !== id) : st.picks.concat(id); save(); b.classList.toggle('on'); b.setAttribute('aria-pressed', st.picks.includes(id));
    };
    const advance = () => {
      st.picks.forEach((id) => { st.scores[id] = (st.scores[id] || 0) + 1; }); bumped = st.picks.slice();
      st.picks = []; st.shown = false; st.i += 1; if (st.i >= total()) st.stage = 'final'; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('next').onclick = advance;
    $('none').onclick = () => { st.picks = []; advance(); };
  }

  function final() {
    $('qReset').hidden = false;
    const rank = st.players.slice().sort((a, b) => (st.scores[b.id] || 0) - (st.scores[a.id] || 0));
    const top = st.scores[rank[0].id] || 0;
    const pod = rank.slice(0, 3); const order = pod.length === 3 ? [1, 0, 2] : pod.length === 2 ? [1, 0] : [0];
    const winners = rank.filter((p) => (st.scores[p.id] || 0) === top && top > 0);
    $('screen').innerHTML = `<section class="hero fade"><h1>${winners.length > 1 ? 'Empate de <span>campeones</span>' : winners.length ? '¡Ganador: <span>' + esc(winners[0].n) + '</span>!' : 'Se acabó el <span>quiz</span>'}</h1><p>${winners.length > 1 ? winners.map((p) => esc(p.n)).join(' y ') + ' empatan con ' + top + ' puntos.' : 'Así ha quedado la clasificación.'}</p></section>
<section class="card fade"><div class="podium">${order.map((k) => { const p = pod[k]; return `<div class="pod p${k + 1}" style="animation-delay:${(2 - k) * .15}s">${k === 0 ? `<span class="crown">${I.crown}</span>` : ''}${av(p)}<b>${esc(p.n)}</b><span class="pts">${st.scores[p.id] || 0} ${(st.scores[p.id] || 0) === 1 ? 'punto' : 'puntos'}</span><div class="blk"><span>${k + 1}</span></div></div>`; }).join('')}</div>
${rank.length > 3 ? `<div class="rest">${rank.slice(3).map((p, k) => `<div class="rrow"><span class="pos">${k + 4}</span>${av(p, 'sm')}<span class="nm">${esc(p.n)}</span><b>${st.scores[p.id] || 0} ${(st.scores[p.id] || 0) === 1 ? 'punto' : 'puntos'}</b></div>`).join('')}</div>` : ''}
<div class="whofoot"><button class="btn" id="again" type="button">${I.redo} Jugar otra vez</button><button class="btn sec" id="newp" type="button">Cambiar participantes</button></div></section>`;
    $('again').onclick = () => { st.stage = 'juego'; st.i = 0; st.shown = false; st.picks = []; st.players.forEach((p) => { st.scores[p.id] = 0; }); save(); render(); };
    $('newp').onclick = () => { st = { stage: 'inicio', players: [], i: 0, scores: {}, shown: false, picks: [] }; save(); render(); };
  }

  function render() { (st.stage === 'juego' && PREG[st.i] ? juego : st.stage === 'final' && st.players.length ? final : inicio)(); }
  $('qReset').onclick = () => { if (confirm('¿Salir de la partida? Se perderán los puntos.')) { st.stage = 'inicio'; st.i = 0; st.scores = {}; st.shown = false; st.picks = []; save(); render(); } };
  render();
})();
