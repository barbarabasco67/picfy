/* Portfolio corporativo: efectos, cursor, menú, pestañas de fotos, visor y vídeos */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  /* entrada */
  requestAnimationFrame(function () { body.classList.add('loaded'); $$('.hero .words').forEach(function (e) { e.classList.add('in'); }); });

  /* reveals al entrar en pantalla */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('.words, [data-reveal], .album').forEach(function (e) { io.observe(e); });

  /* reloj de Madrid */
  var clock = $('[data-clock]');
  function tick() { try { clock.textContent = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }); } catch (e) {} }
  if (clock) { tick(); setInterval(tick, 20000); }

  /* contadores */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, suf = el.dataset.suf || '', t0 = performance.now(), dur = 1800;
      (function step(t) {
        var p = clamp((t - t0) / dur, 0, 1), k = 1 - Math.pow(1 - p, 4), val = to * k;
        el.textContent = val.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  $$('.count').forEach(function (e) { if (!reduce) cio.observe(e); });

  /* menú móvil */
  var nav = $('.nav'), burger = $('.burger');
  burger.addEventListener('click', function () { var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }); });

  /* cursor personalizado */
  var cur = $('.cur'), ring = cur && $('b', cur), dot = cur && $('i', cur);
  var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  if (fine && !reduce) {
    root.classList.add('has-cur'); body.classList.add('has-cur');
    d.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });
    d.addEventListener('mouseover', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cur]') : null;
      if (t) { cur.classList.add('lbl'); ring.textContent = t.dataset.cur; }
      else { cur.classList.remove('lbl'); ring.textContent = ''; }
      cur.classList.toggle('hov', !t && !!(e.target.closest && e.target.closest('a,button')));
    });
  }

  /* efectos continuos con un solo bucle */
  var sections = { heroGlow: $('.hero-glow'), prog: $('.progress'), slide: $('[data-slide]') };
  var speeds = $$('[data-speed]');
  var sw = $$('.sw'), statement = $('[data-glow]');
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = scrollY, h = d.documentElement.scrollHeight - innerHeight;
    sections.prog.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', y > lastY && y > 300 && !nav.classList.contains('open'));
    lastY = y;
    if (reduce) return;
    speeds.forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      var off = (r.top + r.height / 2 - innerHeight / 2) * -parseFloat(e.dataset.speed);
      e.style.translate = '0 ' + clamp(off, -70, 70).toFixed(1) + 'px';
    });
    if (statement) {
      var r2 = statement.getBoundingClientRect();
      var p = clamp((innerHeight * 0.85 - r2.top) / (r2.height + innerHeight * 0.35), 0, 1.05);
      var n = Math.floor(p * sw.length * 1.05);
      sw.forEach(function (s, i) { s.classList.toggle('on', i < n); });
    }
    if (sections.slide) {
      var r3 = sections.slide.parentNode.getBoundingClientRect();
      var q = (innerHeight - r3.top) / (innerHeight + r3.height);
      sections.slide.style.setProperty('--sx', (-q * 55).toFixed(1) + '%');
    }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
  if (reduce) sw.forEach(function (s) { s.classList.add('on'); });
  onScroll();

  /* vista previa de servicios que sigue al cursor */
  var prev = $('.prev'), svc = $('[data-svc]');
  var px = 0, py = 0, tx = 0, ty = 0;
  if (prev && svc && fine && !reduce) {
    var imgs = $$('img', prev);
    $$('a', svc).forEach(function (a) {
      a.addEventListener('mouseenter', function () { prev.classList.add('on'); imgs.forEach(function (im, i) { im.classList.toggle('on', i === +a.dataset.p); }); });
      a.addEventListener('mouseleave', function () { prev.classList.remove('on'); });
    });
    d.addEventListener('mousemove', function (e) { tx = e.clientX + 36; ty = e.clientY - prev.offsetHeight / 2; });
  }

  /* brillo del hero que sigue al ratón */
  var hero = $('.hero');
  if (hero && fine && !reduce) hero.addEventListener('mousemove', function (e) { var r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px'); });

  /* botones magnéticos */
  var mags = $$('.mag');
  if (fine && !reduce) mags.forEach(function (m) {
    m.addEventListener('mousemove', function (e) { var r = m.getBoundingClientRect(); m.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.28).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.4).toFixed(1) + 'px)'; });
    m.addEventListener('mouseleave', function () { m.style.transform = ''; });
  });

  /* bucle de animación del cursor y la vista previa */
  (function loop() {
    if (fine && !reduce) {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      if (ring) ring.style.transform = 'translate(calc(-50% + ' + rx.toFixed(1) + 'px),calc(-50% + ' + ry.toFixed(1) + 'px))';
      if (dot) dot.style.transform = 'translate(calc(-50% + ' + mx + 'px),calc(-50% + ' + my + 'px))';
      if (prev) { px += (tx - px) * 0.12; py += (ty - py) * 0.12; prev.style.setProperty('--px', px.toFixed(1) + 'px'); prev.style.setProperty('--py', py.toFixed(1) + 'px'); }
    }
    requestAnimationFrame(loop);
  })();

  /* tarjetas web con inclinación 3D */
  if (fine && !reduce) $$('[data-tilt]').forEach(function (c) {
    c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = 'perspective(1000px) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg) translateY(-4px)'; });
    c.addEventListener('mouseleave', function () { c.style.transform = ''; });
  });

  /* carrusel de webs: arrastrar, botones y barra */
  var track = $('[data-track]');
  if (track) {
    var bar = $('[data-bar]'), down = false, sx = 0, sl = 0, moved = 0;
    function upd() { var m = track.scrollWidth - track.clientWidth; bar.style.width = (20 + 80 * (m > 0 ? track.scrollLeft / m : 0)) + '%'; bar.style.width = Math.max(10, (track.clientWidth / track.scrollWidth) * 100) + '%'; bar.style.left = (m > 0 ? (track.scrollLeft / m) * (100 - parseFloat(bar.style.width)) : 0) + '%'; }
    track.addEventListener('scroll', upd, { passive: true }); upd();
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; track.classList.add('drag'); });
    addEventListener('pointermove', function (e) { if (!down) return; moved = Math.abs(e.clientX - sx); track.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', function () { if (!down) return; down = false; track.classList.remove('drag'); });
    var step = function (dir) { track.scrollBy({ left: dir * Math.min(560, track.clientWidth * 0.8), behavior: 'smooth' }); };
    $('[data-prev]').addEventListener('click', function () { step(-1); });
    $('[data-next]').addEventListener('click', function () { step(1); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  }

  /* carrusel de marcas, logo a logo */
  (function () {
    var sl = $('.slider'); if (!sl) return;
    var tr = $('.strk', sl), base = $$('.lgi', tr), N = base.length; if (!N) return;
    for (var k = 0; k < 2; k++) base.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('img').alt = ''; tr.appendChild(c); });
    var all = $$('.lgi', tr), idx = N, timer = null, busy = false;
    function pos(nt) {
      var li = all[idx]; tr.classList.toggle('nt', !!nt);
      tr.style.transform = 'translateX(' + (sl.clientWidth / 2 - (li.offsetLeft + li.offsetWidth / 2)) + 'px)';
      all.forEach(function (x, i) { var dd = Math.abs(i - idx); x.classList.toggle('on', dd === 0); x.classList.toggle('n1', dd === 1); });
      if (nt) { void tr.offsetWidth; tr.classList.remove('nt'); }
    }
    function go(n) { idx += n; pos(false); busy = true; setTimeout(function () { busy = false; if (idx >= 2 * N) { idx -= N; pos(true); } else if (idx < N) { idx += N; pos(true); } }, reduce ? 0 : 980); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function play() { stop(); if (!reduce) timer = setInterval(function () { if (!busy && !d.hidden) go(1); }, 2300); }
    $('.next', sl).addEventListener('click', function () { if (!busy) go(1); play(); });
    $('.prev', sl).addEventListener('click', function () { if (!busy) go(-1); play(); });
    sl.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(1); play(); } else if (e.key === 'ArrowLeft') { go(-1); play(); } });
    sl.addEventListener('pointerenter', stop); sl.addEventListener('pointerleave', play);
    var sx = null;
    sl.addEventListener('pointerdown', function (e) { sx = e.clientX; stop(); });
    addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40 && !busy) go(dx < 0 ? 1 : -1); play(); });
    addEventListener('resize', function () { pos(true); });
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(); else stop(); }); }, { threshold: 0.2 }).observe(sl);
    var imgs = $$('img', tr), left = imgs.length;
    imgs.forEach(function (im) { im.loading = 'eager'; var done = function () { if (--left === 0) pos(true); }; if (im.complete) done(); else { im.addEventListener('load', done); im.addEventListener('error', done); } });
    pos(true);
  })();

  /* álbumes de fotos: abren el visor con todas sus fotos */
  $$('.album').forEach(function (a) {
    function openAlbum() { list = $$('[data-lb]', a); if (!list.length) return; show(0); lb.hidden = false; body.style.overflow = 'hidden'; }
    a.addEventListener('click', openAlbum);
    a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAlbum(); } });
  });

  /* vídeos: se cargan y reproducen solo al verse */
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.35 });
  $$('video.clip').forEach(function (v) {
    vio.observe(v);
    v.addEventListener('click', function () { v.muted = !v.muted; });
  });

  /* visor de imágenes */
  var lb = $('.lb'), lbi = $('img', lb), list = [], idx = 0;
  function show(i) { idx = (i + list.length) % list.length; var s = list[idx]; lbi.src = s.dataset.lb; lbi.alt = s.dataset.alt || ''; lb.setAttribute('data-ct', (idx + 1) + ' / ' + list.length); }
  function open(el) {
    var scope = el.closest('[data-g]') || d;
    var seen = {}; list = $$('[data-lb]', scope).filter(function (x) { var k = x.dataset.lb; if (seen[k] || x.closest('[aria-hidden=true]')) return false; seen[k] = 1; return true; });
    var i = list.findIndex(function (x) { return x.dataset.lb === el.dataset.lb; });
    if (i < 0) { list = [el]; i = 0; }
    show(i); lb.hidden = false; body.style.overflow = 'hidden';
  }
  function close() { lb.hidden = true; lbi.removeAttribute('src'); body.style.overflow = ''; }
  d.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-lb]'); if (t && !lb.contains(t) && !t.closest('.album')) open(t); });
  $('.x', lb).addEventListener('click', close);
  $('.pv-b', lb).addEventListener('click', function (e) { e.stopPropagation(); show(idx - 1); });
  $('.nx-b', lb).addEventListener('click', function (e) { e.stopPropagation(); show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  d.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1); });
})();
