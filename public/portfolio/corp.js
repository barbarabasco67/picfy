/* Portfolio corporativo: efectos, menú, pestañas de fotos, visor y vídeos */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* barra de progreso, menú pegado y parallax: un único bucle al hacer scroll */
  var nav = $('.nav'), burger = $('.burger'), par = $$('[data-speed]'), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, h = root.scrollHeight - innerHeight;
    root.style.setProperty('--prog', h > 0 ? (y / h).toFixed(4) : 0);
    nav.classList.toggle('stuck', y > 24);
    if (reduce) return;
    par.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      var c = (r.top + r.height / 2 - innerHeight / 2);
      var o = Math.max(-70, Math.min(70, c * parseFloat(el.dataset.speed) * -1));
      el.style.transform = 'translate3d(0,' + o.toFixed(1) + 'px,0)';
    });
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* menú móvil y sección activa */
  burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  var links = $$('.menu a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  links.forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var i = secs.indexOf(e.target);
      links.forEach(function (a, k) { a.classList.toggle('on', k === i); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(function (s) { if (s) spy.observe(s); });

  /* apariciones: titulares palabra a palabra y bloques */
  var targets = $$('.words,.head .lead,.head .chips,.srv li,.app,.bw,.vwide,.vv,.cards li,.logos li,.cta .lead,.tel,.cta .hero-cta,.tabs');
  targets.forEach(function (el, i) { if (!el.classList.contains('words')) { el.classList.add('rv'); } });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(function (el) {
    var sib = el.parentNode ? [].slice.call(el.parentNode.children).indexOf(el) : 0;
    if (el.classList.contains('rv')) el.style.setProperty('--d', Math.min(sib, 8) * 0.07 + 's');
    io.observe(el);
  });

  /* contadores */
  var fmt = function (v, dec, suf) { return v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; };
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, suf = el.dataset.suf || '';
      if (reduce) { el.textContent = fmt(to, dec, suf); return; }
      var t0 = performance.now(), dur = 1700;
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(to * k, dec, suf);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  $$('.count').forEach(function (el) { cio.observe(el); });

  if (fine && !reduce) {
    /* hero: la luz y las fotos siguen al cursor */
    var hero = $('.hero'), vis = $('.hero-vis');
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      vis.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      vis.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    /* tarjetas con foco de luz */
    $$('[data-spot]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--x', (e.clientX - r.left) + 'px');
        el.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
    });
    /* webs: inclinación 3D */
    $$('.bw').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add('tilting');
        el.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* carrusel de webs con barra de avance */
  $$('[data-car]').forEach(function (c) {
    var t = $('[data-track]', c), bar = $('[data-bar]', c);
    var step = function () { var f = t.firstElementChild; return f ? f.getBoundingClientRect().width + 24 : 320; };
    var prog = function () { var m = t.scrollWidth - t.clientWidth; c.style.setProperty('--cp', m > 0 ? Math.max(0.12, t.scrollLeft / m).toFixed(3) : 1); };
    t.addEventListener('scroll', prog, { passive: true }); prog();
    $('[data-prev]', c).addEventListener('click', function () { t.scrollBy({ left: -step(), behavior: 'smooth' }); });
    $('[data-next]', c).addEventListener('click', function () { t.scrollBy({ left: step(), behavior: 'smooth' }); });
    if (bar) bar.style.transform = 'scaleX(var(--cp,.2))';
  });

  /* pestañas de fotografía */
  var tabs = $$('.tabs [role=tab]');
  function show(b) {
    tabs.forEach(function (t) {
      var on = t === b;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b); });
    b.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null) return;
      e.preventDefault(); var t = tabs[(n + tabs.length) % tabs.length]; t.focus(); show(t);
    });
  });

  /* vídeos: cargan y se reproducen solo cuando se ven */
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.src && v.dataset.src) v.src = v.dataset.src;
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else v.pause();
    });
  }, { rootMargin: '200px 0px', threshold: 0.25 });
  $$('video.clip').forEach(function (v) { vio.observe(v); });

  /* visor de imágenes (sin repetir las copias de los carruseles infinitos) */
  var lb = $('.lb'), im = $('img', lb), list = [], idx = 0;
  function open(el) {
    var g = el.closest('[data-g]'), all = g ? $$('[data-lb]', g) : [el], seen = {};
    list = all.filter(function (x) { var k = x.getAttribute('data-lb'); if (seen[k]) return false; seen[k] = 1; return true; });
    idx = 0; list.forEach(function (x, i) { if (x.getAttribute('data-lb') === el.getAttribute('data-lb')) idx = i; });
    lb.classList.toggle('one', list.length < 2);
    lb.hidden = false; lb.classList.add('on'); d.body.classList.add('lbo'); paint(); $('.x', lb).focus();
  }
  function paint() { var el = list[idx]; im.src = el.getAttribute('data-lb'); im.alt = el.getAttribute('data-alt') || ''; }
  function move(n) { idx = (idx + n + list.length) % list.length; paint(); }
  function close() { lb.classList.remove('on'); lb.hidden = true; d.body.classList.remove('lbo'); im.removeAttribute('src'); }
  d.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-lb]');
    if (el && !lb.contains(el)) { e.preventDefault(); open(el); }
  });
  $('.x', lb).addEventListener('click', close);
  $('.pv-b', lb).addEventListener('click', function () { move(-1); });
  $('.nx-b', lb).addEventListener('click', function () { move(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  d.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') move(-1); else if (e.key === 'ArrowRight') move(1);
  });
})();
