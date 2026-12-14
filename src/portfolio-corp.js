// Portfolio corporativo y generalista de Pablo y Bárbara en picfy.es/portfolio/corporativo.
// Mismos servicios que /portfolio, pero con tono y diseño corporativos y sin foco en baloncesto.
// Estilos y comportamiento: /public/portfolio/corp.css y corp.js. Fotos, vídeos y capturas se reutilizan.
import { ASSET_V } from './version.js';
import D from './portfolio-dims.json';
import { PH_ALT, DS_ALT, WEBS } from './portfolio.js';

const P = '/portfolio';
const TEL = '690 770 638';
const TEL_LINK = 'tel:+34690770638';
const WA_LINK = 'https://wa.me/34690770638?text=' + encodeURIComponent('Hola, he visto vuestro portfolio y me gustaría contaros un proyecto.');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const v = ASSET_V;

const ph = (n, eager = false) => {
  const d = D.photos[n - 1];
  return `<figure class="ph"><img src="${P}/ph/${pad(n)}.webp?v=${v}" width="${d.w}" height="${d.h}" alt="${esc(PH_ALT[n - 1])}" data-lb="${P}/ph/${pad(n)}-l.webp?v=${v}" data-alt="${esc(PH_ALT[n - 1])}" ${eager ? '' : 'loading="lazy"'} decoding="async"></figure>`;
};
const hero = (n) => { const d = D.photos[n - 1]; return `<img src="${P}/ph/${pad(n)}.webp?v=${v}" width="${d.w}" height="${d.h}" alt="" fetchpriority="high" decoding="async">`; };
const ui = (k, alt, extra = '') => `<img src="${P}/ui/${k}.webp?v=${v}" width="${D.ui[k][0]}" height="${D.ui[k][1]}" alt="${esc(alt)}" ${extra} loading="lazy" decoding="async">`;
const vid = (k, label) => `<video class="clip" data-src="${P}/vid/${k}.mp4?v=${v}" poster="${P}/vid/${k}.jpg?v=${v}" muted loop playsinline preload="none" disablepictureinpicture aria-label="${esc(label)}"></video>`;
const poster = (n) => {
  const d = D.ds[n - 1];
  return `<img class="poster" src="${P}/ds/${pad(n)}.webp?v=${v}" width="${d.w}" height="${d.h}" alt="${esc(DS_ALT[n - 1])}" data-lb="${P}/ds/${pad(n)}.webp?v=${v}" data-alt="${esc(DS_ALT[n - 1])}" loading="lazy" decoding="async">`;
};

const ICON = {
  apps: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/>',
  webs: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',
  foto: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  diseno: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  contenido: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
// palabras que aparecen una a una; *texto* sale con degradado
const words = (t) => { let n = 0; return t.split('*').map((seg, k) => { const w = seg.split(' ').filter(Boolean).map((x) => `<span class="w"><span style="--i:${n++}">${x}</span></span>`).join(' '); return k % 2 ? `<em>${w}</em>` : w; }).join(' '); };

const SERVICES = [
  ['apps', 'Apps y herramientas', 'Plataformas propias y herramientas a medida para resolver un problema concreto de tu negocio.'],
  ['webs', 'Diseño y desarrollo web', 'Del dominio y el hosting al SEO: todo el proceso, con la identidad de tu empresa en cada página.'],
  ['video', 'Grabación y edición de vídeo', 'Piezas para redes, eventos, formación y campañas, adaptadas a cada plataforma.'],
  ['foto', 'Fotografía', 'Producto, gastronomía, espacios, eventos, retrato y deporte.'],
  ['diseno', 'Diseño gráfico e imagen de marca', 'Redes sociales, carteles, cartas, tarjetas y stands con una identidad coherente.'],
  ['contenido', 'Contenido y gestión de redes', 'Contenido y gestión de redes sociales pensados para que tu marca crezca.'],
];

// fotos sin deporte de equipo, agrupadas por temática
const GAL = [
  ['gastro', 'Gastronomía', [53, 54, 55, 56, 68, 57, 58, 104, 105, 106, 111, 112, 113, 114, 115, 116]],
  ['espacios', 'Espacios', [21, 13, 9, 59, 60, 61, 62, 63, 64, 65, 66, 67]],
  ['eventos', 'Eventos y clases', [22, 6, 24, 27, 34, 35, 46, 80, 94, 95, 103]],
  ['personas', 'Retrato', [17, 38, 40, 37, 108, 109, 110]],
  ['deporte', 'Deporte', [16, 30, 19, 44, 74, 28, 77, 4, 3, 37]],
];
// logos de clientes que no son de baloncesto
const SKIP_LOGOS = new Set(['229', '231', '235']);

export function portfolioCorpPage() {
  const title = 'Webs, apps, vídeo, fotografía y diseño para empresas | Pablo y Bárbara';
  const desc = 'Equipo de Madrid que digitaliza tu empresa: diseño web, apps y herramientas a medida, vídeo, fotografía, diseño gráfico y gestión de contenido para marcas.';
  const url = 'https://picfy.es/portfolio/corporativo';
  const ld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Pablo y Bárbara', url,
    description: desc, telephone: '+34690770638', areaServed: 'ES', address: { '@type': 'PostalAddress', addressLocality: 'Madrid', addressCountry: 'ES' },
    makesOffer: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[1] } })),
  });
  const webs = WEBS;
  const logos = D.logos.filter((l) => !SKIP_LOGOS.has(l.k))
    .map((l) => `<li><img src="${P}/logos/${l.k}.webp?v=${v}" width="${l.w}" height="${l.h}" alt="Logotipo de ${esc(l.n)}" loading="lazy" decoding="async"></li>`).join('');
  const band = ['Webs', 'Apps', 'Vídeo', 'Fotografía', 'Diseño', 'Contenido'].map((t) => `<span>${t}</span>`).join('');
  const marquee = (items, cls, secs) => `<div class="mq ${cls}" style="--t:${secs}s"><div class="mq-in">${items}</div><div class="mq-in" aria-hidden="true">${items}</div></div>`;
  const posters = (arr) => arr.map(poster).join('');
  const bn = (n) => `<span class="bignum" aria-hidden="true">${n}</span>`;

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#070d1f">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="Pablo y Bárbara">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="https://picfy.es${P}/og.jpg?v=${v}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${P}/fonts/montserrat-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${P}/corp.css?v=${v}">
<script type="application/ld+json">${ld}</script>
</head>
<body>
<div class="progress" aria-hidden="true"></div>
<header class="nav">
  <div class="wrap nav-in">
    <a class="brand" href="#top" aria-label="Inicio"><i aria-hidden="true"></i>Pablo &amp; Bárbara</a>
    <nav class="menu" aria-label="Secciones">
      <a href="#servicios">Servicios</a><a href="#apps">Apps</a><a href="#webs">Webs</a><a href="#video">Vídeo</a><a href="#foto">Fotografía</a><a href="#diseno">Diseño</a><a href="#contenido">Contenido</a><a href="#marcas">Clientes</a>
    </nav>
    <a class="nav-cta" href="#contacto">Contacto</a>
    <button class="burger" type="button" aria-label="Abrir el menú" aria-expanded="false"><i></i><i></i></button>
  </div>
</header>

<main id="top">

<section class="hero dark" aria-labelledby="h1">
  <div class="hero-bg" aria-hidden="true"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><div class="gridbg"></div><div class="hero-glow"></div></div>
  <div class="wrap hero-in">
    <div class="hero-txt">
      <p class="eb rise" style="--i:0">Madrid · Equipo creativo y digital</p>
      <h1 id="h1" class="words">${words('Digitalizamos tu empresa, *de la web al contenido*')}</h1>
      <p class="hero-sub rise" style="--i:3">Diseño web, apps y herramientas a medida, vídeo, fotografía, diseño gráfico y gestión de contenido. Un único equipo que se encarga de todo el proceso para que tu marca se vea y funcione igual de bien en todas partes.</p>
      <div class="hero-cta rise" style="--i:4">
        <a class="btn pri" href="#servicios"><span>Ver servicios</span><i aria-hidden="true">→</i></a>
        <a class="btn sec" href="${WA_LINK}" target="_blank" rel="noopener"><span>Escribir por WhatsApp</span></a>
      </div>
    </div>
    <div class="hero-vis rise" style="--i:2" aria-hidden="true">
      <div class="hv a" style="--d:26;--r:-2deg">${hero(113)}</div>
      <div class="hv b" style="--d:44;--r:2.5deg">${hero(59)}</div>
      <div class="hv c" style="--d:16;--r:-1.5deg">${hero(22)}</div>
      <span class="chip c1" style="--d:60"><i></i>Diseño web</span>
      <span class="chip c2" style="--d:34"><i></i>Vídeo</span>
      <span class="chip c3" style="--d:52"><i></i>Fotografía</span>
    </div>
  </div>
  <div class="wrap facts rise" style="--i:6">
    <div><b class="count" data-to="35" data-suf="+">35+</b><span>marcas han confiado en nosotros</span></div>
    <div><b class="count" data-to="6">6</b><span>servicios con un único equipo</span></div>
    <div><b class="count" data-to="1.8" data-dec="1" data-suf=" M">1,8 M</b><span>visualizaciones en un solo vídeo</span></div>
    <div><b class="count" data-to="20000">20.000</b><span>seguidores con un solo TikTok</span></div>
  </div>
</section>

<div class="band" aria-hidden="true">${marquee(band + band, '', 38)}</div>

<section class="sec light" id="servicios" aria-labelledby="srv-t">
  <div class="wrap">
    <div class="head">
      <p class="eb">Qué hacemos</p>
      <h2 id="srv-t" class="words">${words('Un equipo, *todo el proceso*')}</h2>
      <p class="lead">Nos implicamos en cada proyecto como si fuera nuestro y pensamos siempre en tu cliente. A veces entramos en una parte concreta; otras, acompañamos todo el camino, de la idea a la publicación.</p>
    </div>
    <ol class="srv">
      ${SERVICES.map((s, i) => `<li><a href="#${s[0]}" data-spot><span class="ic">${icon(s[0])}</span><span class="n">${pad(i + 1)}</span><b>${s[1]}</b><small>${s[2]}</small><i aria-hidden="true">→</i></a></li>`).join('')}
    </ol>
  </div>
</section>

<section class="sec dark" id="apps" aria-labelledby="app-t">
  <div class="sec-bg" aria-hidden="true"><i class="orb o1"></i><i class="orb o2"></i><div class="gridbg"></div></div>
  <div class="wrap">
    <div class="head">${bn('01')}
      <p class="eb">01 · Apps y herramientas</p>
      <h2 id="app-t" class="words">${words('Software *propio y a medida*')}</h2>
      <p class="lead">Además de webs, desarrollamos apps y herramientas propias o a medida. Estas son dos que creamos, mantenemos y usamos a diario.</p>
    </div>
    <div class="apps" data-g="apps">
      <article class="app" data-spot>
        <div class="app-vis phones" aria-label="Capturas de Picfy en el móvil">
          <i class="halo" aria-hidden="true"></i>
          ${['pf1', 'pf2', 'pf3'].map((k, i) => `<div class="pp p${i + 1}" data-speed="${[0.05, 0.16, 0.09][i]}"><div class="pp-in">${ui(k, ['Reparto de tareas entre creadores y control de entregas en Picfy', 'Galería de un evento en Picfy', 'Fotos compartidas en Picfy'][i], `data-lb="${P}/ui/${k}.webp?v=${v}" data-alt="Captura de Picfy"`)}</div></div>`).join('')}
        </div>
        <div class="app-txt">
          <p class="tag">App web · Eventos y equipos creativos</p>
          <h3>Picfy</h3>
          <p>Las fotos de tu evento, en un solo enlace. Una galería donde equipos, voluntarios y asistentes suben y descargan sus fotos desde el móvil, sin crear cuentas.</p>
          <p>También sirve para organizar a tu equipo de creadores: reparte tareas (story, vídeo, foto…), controla lo que entregan y mira de un vistazo qué está hecho y qué falta.</p>
          <ul class="ticks"><li>Un enlace por evento</li><li>Subida desde el móvil</li><li>Descarga ordenada</li><li>Reparto de tareas</li><li>Control de entregas</li></ul>
          <a class="btn pri" href="/?landing"><span>picfy.es</span><i aria-hidden="true">↗</i></a>
        </div>
      </article>
      <article class="app" data-spot>
        <div class="app-vis screens" aria-label="Capturas de Playbook Finder">
          <i class="halo" aria-hidden="true"></i>
          ${['pb-dash', 'pb-lib'].map((k, i) => `<div class="ss s${i + 1}" data-speed="${[0.06, 0.18][i]}"><div class="ss-in">${ui(k, ['Panel de planificación de Playbook Finder', 'Biblioteca de contenidos de Playbook Finder'][i], `data-lb="${P}/ui/${k}.webp?v=${v}" data-alt="Captura de Playbook Finder"`)}</div></div>`).join('')}
        </div>
        <div class="app-txt">
          <p class="tag">Plataforma por suscripción · Deporte</p>
          <h3>Playbook Finder</h3>
          <p>Una plataforma web con biblioteca de contenidos, editor, planificación y análisis de vídeo para clubes y entrenadores. Diseñada, desarrollada y mantenida por nosotros.</p>
          <ul class="ticks"><li>Biblioteca de contenidos</li><li>Editor propio</li><li>Análisis de vídeo</li><li>Panel de planificación</li></ul>
          <a class="btn pri" href="https://playbookfinder.com" target="_blank" rel="noopener"><span>playbookfinder.com</span><i aria-hidden="true">↗</i></a>
        </div>
      </article>
    </div>
  </div>
</section>

<section class="sec light tint" id="webs" aria-labelledby="web-t">
  <div class="wrap">
    <div class="head split">${bn('02')}
      <div>
        <p class="eb">02 · Diseño web</p>
        <h2 id="web-t" class="words">${words('Webs que *cuentan tu marca*')}</h2>
      </div>
      <div>
        <p class="lead">Páginas y landings corporativas en WordPress, diseñadas para transmitir tu marca y para que tus clientes encuentren lo que buscan a la primera.</p>
        <ul class="chips"><li>Dominio y hosting</li><li>Diseño web</li><li>Contenido y textos</li><li>SEO y optimización</li><li>Mantenimiento</li></ul>
      </div>
    </div>
  </div>
  <div class="car" data-car>
    <div class="track" data-track tabindex="0" aria-label="Webs realizadas, desliza para ver más">
      ${webs.map((w) => `<article class="bw" data-tilt>
        <div class="bw-bar"><i></i><i></i><i></i><span>${esc(w[2])}</span></div>
        <div class="bw-v"><img src="${P}/ui/${w[3]}.webp?v=${v}" width="${D.ui[w[3]][0]}" height="${D.ui[w[3]][1]}" alt="Captura completa de la web de ${esc(w[1])}" loading="lazy" decoding="async"></div>
        <div class="bw-meta"><b>${esc(w[1])}</b><span>${esc(w[4])}</span></div>
      </article>`).join('')}
    </div>
    <div class="car-ctl wrap"><span class="car-bar"><i data-bar></i></span><button type="button" class="car-b" data-prev aria-label="Webs anteriores">←</button><button type="button" class="car-b" data-next aria-label="Webs siguientes">→</button></div>
  </div>
</section>

<section class="sec dark" id="video" aria-labelledby="vid-t">
  <div class="sec-bg" aria-hidden="true"><i class="orb o3"></i><i class="orb o1"></i><div class="gridbg"></div></div>
  <div class="wrap">
    <div class="head split">${bn('03')}
      <div>
        <p class="eb">03 · Grabación y edición de vídeo</p>
        <h2 id="vid-t" class="words">${words('Vídeo adaptado *a cada plataforma*')}</h2>
      </div>
      <div>
        <p class="lead">Material promocional, cobertura de eventos para marcas, vídeo corporativo, contenido deportivo y formación para escuelas de negocios.</p>
        <ul class="chips"><li>Final Cut Pro</li><li>Premiere Pro</li><li>CapCut</li></ul>
      </div>
    </div>
    <figure class="vwide">
      ${vid('bbi', 'Vídeo formativo para una escuela de entrenadores')}
      <figcaption>Vídeo formativo<small>Contenido para una escuela de formación</small></figcaption>
    </figure>
    <div class="vgrid">
      ${[['gym', 'Presentación de un gimnasio', 'Vídeo de local'], ['e4', 'Entrenamiento individual', 'Vídeo deportivo'], ['u3', 'Producto en un gimnasio', 'Contenido de producto'], ['e8', 'Detalle de entrenamiento con pesas', 'Reel de marca'], ['u2', 'Preparando la mochila para un viaje', 'Contenido para redes']].map((c) => `<figure class="vv">${vid(c[0], c[1])}<figcaption>${c[1]}<small>${c[2]}</small></figcaption></figure>`).join('')}
    </div>
  </div>
</section>

<section class="sec light" id="foto" aria-labelledby="fot-t">
  <div class="wrap">
    <div class="head split">${bn('04')}
      <div>
        <p class="eb">04 · Fotografía y edición</p>
        <h2 id="fot-t" class="words">${words('Producto, espacios *y personas*')}</h2>
      </div>
      <div>
        <p class="lead">Gastronomía, producto, espacios, eventos, retrato y deporte. Cada sesión se edita después con herramientas profesionales para sacar el mejor resultado de cada imagen.</p>
        <ul class="chips"><li>Lightroom</li><li>Photoshop</li><li>Picsart</li></ul>
      </div>
    </div>
    <div class="tabs" role="tablist" aria-label="Categorías de fotografía">
      ${GAL.map((g, i) => `<button type="button" role="tab" id="tab-${g[0]}" aria-controls="pan-${g[0]}" aria-selected="${i === 0}" data-tab="${g[0]}">${g[1]}<small>${g[2].length}</small></button>`).join('')}
    </div>
    ${GAL.map((g, i) => `<div class="gal" role="tabpanel" id="pan-${g[0]}" aria-labelledby="tab-${g[0]}" data-g="${g[0]}" ${i ? 'hidden' : ''}>${g[2].map((n) => ph(n)).join('')}</div>`).join('')}
  </div>
</section>

<section class="sec dark" id="diseno" aria-labelledby="dis-t">
  <div class="sec-bg" aria-hidden="true"><i class="orb o2"></i><i class="orb o3"></i><div class="gridbg"></div></div>
  <div class="wrap">
    <div class="head split">${bn('05')}
      <div>
        <p class="eb">05 · Diseño gráfico</p>
        <h2 id="dis-t" class="words">${words('Carteles, redes *e imagen de marca*')}</h2>
      </div>
      <div>
        <p class="lead">Diseño para redes sociales y carteles de campañas y eventos, además de banners, tarjetas de visita, cartas de restaurante, libretas y stands corporativos.</p>
        <ul class="chips"><li>Photoshop</li><li>Illustrator</li><li>Canva</li></ul>
      </div>
    </div>
  </div>
  <div class="posters" data-g="ds">
    ${marquee(posters([16, 1, 13, 14, 3]), 'pa', 70)}
    ${marquee(posters([7, 8, 10, 9, 15]), 'pb rev', 80)}
  </div>
</section>

<section class="sec light tint" id="contenido" aria-labelledby="con-t">
  <div class="wrap">
    <div class="head">${bn('06')}
      <p class="eb">06 · Contenido y gestión de redes</p>
      <h2 id="con-t" class="words">${words('Contenido con *identidad de marca*')}</h2>
      <p class="lead">Creamos contenido para redes y vídeos corporativos: producto, eventos, promoción, formación, novedades y activación de marca.</p>
    </div>
    <ul class="cards">
      <li data-spot><span class="ic">${icon('video')}</span><b>Vídeo corto para redes</b><span>Reels, TikTok y Shorts con guion, grabación y edición pensados para cada plataforma.</span></li>
      <li data-spot><span class="ic">${icon('foto')}</span><b>Contenido de marca (UGC)</b><span>Piezas con aspecto cercano y natural para producto, servicios y campañas.</span></li>
      <li data-spot><span class="ic">${icon('contenido')}</span><b>Gestión de redes sociales</b><span>Calendario, publicaciones, diseño y seguimiento de resultados con informes claros.</span></li>
      <li data-spot><span class="ic">${icon('diseno')}</span><b>Cobertura de eventos</b><span>Foto y vídeo del evento, con entrega rápida para publicar mientras sigue siendo noticia.</span></li>
    </ul>
  </div>
</section>

<section class="clients dark" id="marcas" aria-labelledby="mar-t">
  <div class="sec-bg" aria-hidden="true"><i class="orb o1"></i><i class="orb o3"></i><div class="gridbg"></div></div>
  <div class="wrap">
    <p class="eb">Clientes</p>
    <h2 id="mar-t" class="words">${words('Marcas que *han confiado en nosotros*')}</h2>
    <ul class="logos">${logos}</ul>
  </div>
</section>

<section class="cta" id="contacto" aria-labelledby="cta-t">
  <div class="cta-bg" aria-hidden="true"><i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i><div class="gridbg"></div></div>
  <div class="wrap cta-in">
    <p class="eb">Siguiente paso</p>
    <h2 id="cta-t" class="words">${words('Hablemos de *tu proyecto*')}</h2>
    <p class="lead">Cuéntanos qué necesitas y estudiaremos tu proyecto para prepararte una propuesta de colaboración enfocada en tus objetivos.</p>
    <a class="tel" href="${TEL_LINK}">${TEL}</a>
    <div class="hero-cta">
      <a class="btn wht" href="${TEL_LINK}"><span>Llamar ahora</span><i aria-hidden="true">↗</i></a>
      <a class="btn ghost" href="${WA_LINK}" target="_blank" rel="noopener"><span>Escribir por WhatsApp</span></a>
    </div>
  </div>
</section>
</main>

<footer>
  <div class="wrap foot"><span class="brand"><i aria-hidden="true"></i>Pablo &amp; Bárbara</span><span>© ${new Date().getFullYear()} · Madrid</span><a href="#top">Volver arriba&nbsp;↑</a></div>
</footer>

<div class="lb" role="dialog" aria-modal="true" aria-label="Imagen ampliada" hidden>
  <button class="x" type="button" aria-label="Cerrar">×</button><button class="pv-b" type="button" aria-label="Anterior">‹</button><button class="nx-b" type="button" aria-label="Siguiente">›</button>
  <img alt="">
</div>
<script src="${P}/corp.js?v=${v}" defer></script>
</body>
</html>`;
}
