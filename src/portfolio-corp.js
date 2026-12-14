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

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#ffffff">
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

<section class="hero" aria-labelledby="h1">
  <div class="wrap hero-in">
    <div class="hero-txt">
      <p class="eb">Madrid · Equipo creativo y digital</p>
      <h1 id="h1">Digitalizamos tu empresa, de la web al contenido</h1>
      <p class="hero-sub">Diseño web, apps y herramientas a medida, vídeo, fotografía, diseño gráfico y gestión de contenido. Un único equipo que se encarga de todo el proceso para que tu marca se vea y funcione igual de bien en todas partes.</p>
      <div class="hero-cta">
        <a class="btn pri" href="#servicios"><span>Ver servicios</span><i aria-hidden="true">→</i></a>
        <a class="btn sec" href="${WA_LINK}" target="_blank" rel="noopener"><span>Escribir por WhatsApp</span></a>
      </div>
    </div>
    <div class="hero-vis" aria-hidden="true">
      <div class="hv a">${hero(113)}</div>
      <div class="hv b">${hero(59)}</div>
      <div class="hv c">${hero(22)}</div>
    </div>
  </div>
  <div class="wrap facts">
    <div><b>35+</b><span>marcas han confiado en nosotros</span></div>
    <div><b>6</b><span>servicios con un único equipo</span></div>
    <div><b>1,8&nbsp;M</b><span>visualizaciones en un solo vídeo</span></div>
    <div><b>20.000</b><span>seguidores con un solo TikTok</span></div>
  </div>
</section>

<section class="sec soft" id="servicios" aria-labelledby="srv-t">
  <div class="wrap">
    <div class="head">
      <p class="eb">Qué hacemos</p>
      <h2 id="srv-t">Un equipo, todo el proceso</h2>
      <p class="lead">Nos implicamos en cada proyecto como si fuera nuestro y pensamos siempre en tu cliente. A veces entramos en una parte concreta; otras, acompañamos todo el camino, de la idea a la publicación.</p>
    </div>
    <ol class="srv">
      ${SERVICES.map((s, i) => `<li><a href="#${s[0]}"><span class="n">${pad(i + 1)}</span><b>${s[1]}</b><small>${s[2]}</small><i aria-hidden="true">→</i></a></li>`).join('')}
    </ol>
  </div>
</section>

<section class="sec" id="apps" aria-labelledby="app-t">
  <div class="wrap">
    <div class="head">
      <p class="eb">01 · Apps y herramientas</p>
      <h2 id="app-t">Software propio y a medida</h2>
      <p class="lead">Además de webs, desarrollamos apps y herramientas propias o a medida. Estas son dos que creamos, mantenemos y usamos a diario.</p>
    </div>
    <div class="apps" data-g="apps">
      <article class="app">
        <div class="app-vis phones" aria-label="Capturas de Picfy en el móvil">
          ${['pf1', 'pf2', 'pf3'].map((k, i) => `<div class="pp p${i + 1}">${ui(k, ['Reparto de tareas entre creadores y control de entregas en Picfy', 'Galería de un evento en Picfy', 'Fotos compartidas en Picfy'][i], `data-lb="${P}/ui/${k}.webp?v=${v}" data-alt="Captura de Picfy"`)}</div>`).join('')}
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
      <article class="app">
        <div class="app-vis screens" aria-label="Capturas de Playbook Finder">
          ${['pb-dash', 'pb-lib'].map((k, i) => `<div class="ss s${i + 1}">${ui(k, ['Panel de planificación de Playbook Finder', 'Biblioteca de contenidos de Playbook Finder'][i], `data-lb="${P}/ui/${k}.webp?v=${v}" data-alt="Captura de Playbook Finder"`)}</div>`).join('')}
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

<section class="sec soft" id="webs" aria-labelledby="web-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="eb">02 · Diseño web</p>
        <h2 id="web-t">Webs que cuentan tu marca</h2>
      </div>
      <div>
        <p class="lead">Páginas y landings corporativas en WordPress, diseñadas para transmitir tu marca y para que tus clientes encuentren lo que buscan a la primera.</p>
        <ul class="chips"><li>Dominio y hosting</li><li>Diseño web</li><li>Contenido y textos</li><li>SEO y optimización</li><li>Mantenimiento</li></ul>
      </div>
    </div>
  </div>
  <div class="car" data-car>
    <div class="track" data-track tabindex="0" aria-label="Webs realizadas, desliza para ver más">
      ${webs.map((w) => `<article class="bw">
        <div class="bw-bar"><i></i><i></i><i></i><span>${esc(w[2])}</span></div>
        <div class="bw-v"><img src="${P}/ui/${w[3]}.webp?v=${v}" width="${D.ui[w[3]][0]}" height="${D.ui[w[3]][1]}" alt="Captura completa de la web de ${esc(w[1])}" loading="lazy" decoding="async"></div>
        <div class="bw-meta"><b>${esc(w[1])}</b><span>${esc(w[4])}</span></div>
      </article>`).join('')}
    </div>
    <div class="car-ctl wrap"><button type="button" class="car-b" data-prev aria-label="Webs anteriores">←</button><button type="button" class="car-b" data-next aria-label="Webs siguientes">→</button></div>
  </div>
</section>

<section class="sec" id="video" aria-labelledby="vid-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="eb">03 · Grabación y edición de vídeo</p>
        <h2 id="vid-t">Vídeo adaptado a cada plataforma</h2>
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

<section class="sec soft" id="foto" aria-labelledby="fot-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="eb">04 · Fotografía y edición</p>
        <h2 id="fot-t">Producto, espacios y personas</h2>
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

<section class="sec" id="diseno" aria-labelledby="dis-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="eb">05 · Diseño gráfico</p>
        <h2 id="dis-t">Carteles, redes e imagen de marca</h2>
      </div>
      <div>
        <p class="lead">Diseño para redes sociales y carteles de campañas y eventos, además de banners, tarjetas de visita, cartas de restaurante, libretas y stands corporativos.</p>
        <ul class="chips"><li>Photoshop</li><li>Illustrator</li><li>Canva</li></ul>
      </div>
    </div>
  </div>
  <div class="posters" data-g="ds" tabindex="0" aria-label="Diseños realizados, desliza para ver más">
    ${[16, 1, 13, 14, 3, 7, 8, 10, 9, 15].map(poster).join('')}
  </div>
</section>

<section class="sec soft" id="contenido" aria-labelledby="con-t">
  <div class="wrap">
    <div class="head">
      <p class="eb">06 · Contenido y gestión de redes</p>
      <h2 id="con-t">Contenido con identidad de marca</h2>
      <p class="lead">Creamos contenido para redes y vídeos corporativos: producto, eventos, promoción, formación, novedades y activación de marca.</p>
    </div>
    <ul class="cards">
      <li><b>Vídeo corto para redes</b><span>Reels, TikTok y Shorts con guion, grabación y edición pensados para cada plataforma.</span></li>
      <li><b>Contenido de marca (UGC)</b><span>Piezas con aspecto cercano y natural para producto, servicios y campañas.</span></li>
      <li><b>Gestión de redes sociales</b><span>Calendario, publicaciones, diseño y seguimiento de resultados con informes claros.</span></li>
      <li><b>Cobertura de eventos</b><span>Foto y vídeo del evento, con entrega rápida para publicar mientras sigue siendo noticia.</span></li>
    </ul>
  </div>
</section>

<section class="clients" id="marcas" aria-labelledby="mar-t">
  <div class="wrap">
    <p class="eb">Clientes</p>
    <h2 id="mar-t">Marcas que han confiado en nosotros</h2>
    <ul class="logos">${logos}</ul>
  </div>
</section>

<section class="sec cta" id="contacto" aria-labelledby="cta-t">
  <div class="wrap">
    <div class="cta-box">
      <div>
        <p class="eb">Siguiente paso</p>
        <h2 id="cta-t">Hablemos de tu proyecto</h2>
        <p class="lead">Cuéntanos qué necesitas y estudiaremos tu proyecto para prepararte una propuesta de colaboración enfocada en tus objetivos.</p>
      </div>
      <div class="cta-act">
        <a class="tel" href="${TEL_LINK}">${TEL}</a>
        <div class="hero-cta">
          <a class="btn pri" href="${TEL_LINK}"><span>Llamar ahora</span><i aria-hidden="true">↗</i></a>
          <a class="btn sec" href="${WA_LINK}" target="_blank" rel="noopener"><span>Escribir por WhatsApp</span></a>
        </div>
      </div>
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
