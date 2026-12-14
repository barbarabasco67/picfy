/* Portfolio corporativo: menú, apariciones, pestañas de fotos, visor y vídeos */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menú */
  var nav = $('.nav'), burger = $('.burger');
  burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });
  var links = $$('.menu a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var i = secs.indexOf(e.target);
      links.forEach(function (a, k) { a.classList.toggle('on', k === i); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(function (s) { if (s) spy.observe(s); });

  /* apariciones suaves */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    $$('.head,.srv li,.app,.bw,.vwide,.vv,.cards li,.cta-box,.logos').forEach(function (el) { el.classList.add('rv'); io.observe(el); });
  }

  /* carrusel de webs */
  $$('[data-car]').forEach(function (c) {
    var t = $('[data-track]', c), step = function () { var f = t.firstElementChild; return f ? f.getBoundingClientRect().width + 22 : 320; };
    $('[data-prev]', c).addEventListener('click', function () { t.scrollBy({ left: -step(), behavior: 'smooth' }); });
    $('[data-next]', c).addEventListener('click', function () { t.scrollBy({ left: step(), behavior: 'smooth' }); });
  });

  /* pestañas de fotografía */
  var tabs = $$('.tabs [role=tab]');
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b); });
    b.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null) return;
      e.preventDefault(); var t = tabs[(n + tabs.length) % tabs.length]; t.focus(); show(t);
    });
  });
  function show(b) {
    tabs.forEach(function (t) {
      var on = t === b;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
  }

  /* vídeos: cargan y se reproducen solo cuando se ven */
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.src && v.dataset.src) { v.src = v.dataset.src; }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else { v.pause(); }
    });
  }, { rootMargin: '200px 0px', threshold: 0.25 });
  $$('video.clip').forEach(function (v) { vio.observe(v); });

  /* visor de imágenes */
  var lb = $('.lb'), im = $('img', lb), list = [], idx = 0;
  function open(el) {
    var g = el.closest('[data-g]');
    list = g ? $$('[data-lb]', g) : [el];
    idx = Math.max(0, list.indexOf(el));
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
