// Nieve suave de fondo (se desactiva si el dispositivo pide menos movimiento).
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.getElementById('snow'), x = c.getContext('2d'); let w, h, f = [];
  const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  size(); addEventListener('resize', size);
  for (let i = 0; i < 70; i++) f.push({ x: Math.random() * 2000, y: Math.random() * 1200, r: 1 + Math.random() * 3, v: .25 + Math.random() * .8, d: Math.random() * 6 });
  (function tick(t) {
    x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.85)';
    f.forEach((p) => { p.y += p.v; p.x += Math.sin(t / 1800 + p.d) * .35; if (p.y > h + 5) { p.y = -5; p.x = Math.random() * w; } x.beginPath(); x.arc(p.x % w, p.y, p.r, 0, 6.3); x.fill(); });
    requestAnimationFrame(tick);
  })(0);
})();
