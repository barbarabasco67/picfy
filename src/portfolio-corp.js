// Portfolio corporativo y generalista de Pablo y Bárbara en picfy.es/portfolio/corporativo.
// Mismos servicios que /portfolio, pero con tono y diseño de estudio creativo y sin foco en baloncesto.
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

const ph = (n) => {
  const d = D.photos[n - 1];
  return `<figure class="ph"><img src="${P}/ph/${pad(n)}.webp?v=${v}" width="${d.w}" height="${d.h}" alt="${esc(PH_ALT[n - 1])}" data-lb="${P}/ph/${pad(n)}-l.webp?v=${v}" data-alt="${esc(PH_ALT[n - 1])}" data-cur="Ver" loading="lazy" decoding="async"></figure>`;
};
const strip = (n) => { const d = D.photos[n - 1]; return `<img src="${P}/ph/${pad(n)}.webp?v=${v}" width="${d.w}" height="${d.h}" alt="" decoding="async">`; };
const ui = (k, alt, extra = '') => `<img src="${P}/ui/${k}.webp?v=${v}" width="${D.ui[k][0]}" height="${D.ui[k][1]}" alt="${esc(alt)}" ${extra} loading="lazy" decoding="async">`;
const vid = (k, label) => `<video class="clip" data-src="${P}/vid/${k}.mp4?v=${v}" poster="${P}/vid/${k}.jpg?v=${v}" muted loop playsinline preload="none" disablepictureinpicture aria-label="${esc(label)}"></video>`;
const poster = (n) => {
  const d = D.ds[n - 1];
  return `<img class="poster" src="${P}/ds/${pad(n)}.webp?v=${v}" width="${d.w}" height="${d.h}" alt="${esc(DS_ALT[n - 1])}" data-lb="${P}/ds/${pad(n)}.webp?v=${v}" data-alt="${esc(DS_ALT[n - 1])}" data-cur="Ver" loading="lazy" decoding="async">`;
};
// titulares: cada palabra sube desde una máscara; *texto* sale en cursiva de color
const words = (t) => { let n = 0; return t.split('*').map((seg, k) => { const w = seg.split(' ').filter(Boolean).map((x) => `<span class="w"><span style="--i:${n++}">${x}</span></span>`).join(' '); return k % 2 ? `<em>${w}</em>` : w; }).join(' '); };
// párrafo que se ilumina palabra a palabra al hacer scroll
const glow = (t) => t.split(' ').map((x) => `<span class="sw">${x}</span>`).join(' ');

const SERVICES = [
  ['apps', 'Apps y herramientas', 'Plataformas propias y herramientas a medida para resolver un problema concreto de tu negocio.', 'ui/pf2'],
  ['webs', 'Diseño y desarrollo web', 'Del dominio y el hosting al SEO: todo el proceso, con la identidad de tu empresa en cada página.', 'ui/w-pintxo'],
  ['video', 'Grabación y edición de vídeo', 'Piezas para redes, eventos, formación y campañas, adaptadas a cada plataforma.', 'vid/gym'],
  ['foto', 'Fotografía', 'Producto, gastronomía, espacios, eventos, retrato y deporte.', 'ph/113'],
  ['diseno', 'Diseño gráfico e imagen de marca', 'Redes sociales, carteles, cartas, tarjetas y stands con una identidad coherente.', 'ds/13'],
  ['contenido', 'Contenido y gestión de redes', 'Contenido y gestión de redes sociales pensados para que tu marca crezca.', 'vid/u3'],
];
const prevSrc = (k) => (k.startsWith('vid/') ? `${P}/${k}.jpg?v=${v}` : `${P}/${k}.webp?v=${v}`);

// fotos sin deporte de equipo, agrupadas por temática (más una pestaña de deporte)
const GAL = [
  ['gastro', 'Gastronomía', [53, 54, 55, 56, 68, 57, 58, 104, 105, 106, 111, 112, 113, 114, 115, 116]],
  ['espacios', 'Espacios', [21, 13, 9, 59, 60, 61, 62, 63, 64, 65, 66, 67]],
  ['eventos', 'Eventos y clases', [22, 6, 24, 27, 34, 35, 46, 80, 94, 95, 103]],
  ['personas', 'Retrato', [17, 38, 40, 37, 108, 109, 110]],
  ['deporte', 'Deporte', [16, 30, 19, 44, 74, 28, 77, 4, 3, 37]],
];
const SKIP_LOGOS = new Set(['229', '231', '235']);
const STRIP = [113, 59, 22, 115, 65, 6, 105, 60, 114, 34, 56, 64];

const arrow = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

export function portfolioCorpPage() {
  const title = 'Webs, apps, vídeo, fotografía y diseño para empresas | Pablo y Bárbara';
  const desc = 'Equipo de Madrid que digitaliza tu empresa: diseño web, apps y herramientas a medida, vídeo, fotografía, diseño gráfico y gestión de contenido para marcas.';
  const url = 'https://picfy.es/portfolio/corporativo';
  const ld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Pablo y Bárbara', url,
    description: desc, telephone: '+34690770638', areaServed: 'ES', address: { '@type': 'PostalAddress', addressLocality: 'Madrid', addressCountry: 'ES' },
    makesOffer: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[1] } })),
  });
  const logoList = D.logos.filter((l) => !SKIP_LOGOS.has(l.k));
  const logoTile = (l) => `<span class="lg"><img src="${P}/logos/${l.k}.webp?v=${v}" width="${l.w}" height="${l.h}" alt="Logotipo de ${esc(l.n)}" loading="lazy" decoding="async"></span>`;
  const half = Math.ceil(logoList.length / 2);
  const marquee = (items, cls, secs) => `<div class="mq ${cls}" style="--t:${secs}s"><div class="mq-in">${items}</div><div class="mq-in" aria-hidden="true">${items}</div></div>`;
  const posters = (arr) => arr.map(poster).join('');
  const badge = 'WEBS · APPS · VÍDEO · FOTO · DISEÑO · CONTENIDO · ';

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0d0d0f">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="Pablo y Bárbara">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="https://picfy.es${P}/og.jpg?v=${v}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${P}/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${P}/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${P}/corp.css?v=${v}">
<script type="application/ld+json">${ld}</script>
</head>
<body>
<div class="progress" aria-hidden="true"></div>
<div class="cur" aria-hidden="true"><i></i><b></b></div>

<header class="nav">
  <div class="wrap nav-in">
    <a class="brand" href="#top" aria-label="Inicio">Pablo <em>&amp;</em> Bárbara</a>
    <nav class="menu" aria-label="Secciones">
      <a href="#servicios">Servicios</a><a href="#apps">Apps</a><a href="#webs">Webs</a><a href="#video">Vídeo</a><a href="#foto">Foto</a><a href="#diseno">Diseño</a><a href="#contenido">Contenido</a><a href="#marcas">Clientes</a>
    </nav>
    <a class="nav-cta mag" href="#contacto"><span>Hablemos</span></a>
    <button class="burger" type="button" aria-label="Abrir el menú" aria-expanded="false"><i></i><i></i></button>
  </div>
</header>

<main id="top">

<section class="hero ink" aria-labelledby="h1">
  <div class="hero-bg" aria-hidden="true"><i class="blob b1"></i><i class="blob b2"></i><div class="hero-glow"></div></div>
  <div class="wrap hero-in">
    <div class="hero-meta rise" style="--i:0"><span class="dot"></span>Estudio digital · Madrid <b class="clock" data-clock>--:--</b></div>
    <h1 id="h1" class="words">${words('Digitalizamos tu empresa, *de la web* al contenido')}</h1>
    <div class="hero-row">
      <p class="hero-sub rise" style="--i:5">Diseño web, apps y herramientas a medida, vídeo, fotografía, diseño gráfico y gestión de contenido. Un único equipo para que tu marca se vea y funcione igual de bien en todas partes.</p>
      <div class="hero-cta rise" style="--i:6">
        <a class="btn pri mag" href="#servicios"><span>Ver servicios</span></a>
        <a class="btn ghost mag" href="${WA_LINK}" target="_blank" rel="noopener"><span>Escribir por WhatsApp</span></a>
      </div>
      <div class="spin rise" style="--i:7" aria-hidden="true">
        <svg viewBox="0 0 120 120"><defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"/></defs><text><textPath href="#circ">${badge}${badge}</textPath></text></svg>
        <span>↓</span>
      </div>
    </div>
  </div>
  <div class="filmstrip" aria-hidden="true">${marquee([...STRIP, ...STRIP].map(strip).join(''), '', 90)}</div>
</section>

<section class="sec paper statement" id="servicios" aria-labelledby="st-t">
  <div class="wrap">
    <p class="lab"><i></i>Quiénes somos</p>
    <h2 id="st-t" class="sr">Un equipo, todo el proceso</h2>
    <p class="big" data-glow>${glow('Somos un equipo con ganas y experiencia que se implica en cada proyecto como si fuera suyo. Diseñamos webs, creamos apps, grabamos vídeo, hacemos fotografía y gestionamos tu contenido, siempre pensando en tu cliente.')}</p>
    <div class="facts">
      <div><b class="count" data-to="35" data-suf="+">35+</b><span>marcas han confiado en nosotros</span></div>
      <div><b class="count" data-to="6">6</b><span>servicios con un único equipo</span></div>
      <div><b class="count" data-to="1.8" data-dec="1" data-suf=" M">1,8 M</b><span>visualizaciones en un solo vídeo</span></div>
      <div><b class="count" data-to="20000">20.000</b><span>seguidores con un solo TikTok</span></div>
    </div>
  </div>
</section>

<section class="sec ink services" aria-labelledby="srv-t">
  <div class="wrap">
    <div class="head">
      <p class="lab"><i></i>Qué hacemos</p>
      <h2 id="srv-t" class="words">${words('Seis servicios, *un solo* equipo')}</h2>
    </div>
    <ol class="svc" data-svc>
      ${SERVICES.map((s, i) => `<li><a href="#${s[0]}" data-p="${i}"><span class="n">${pad(i + 1)}</span><span class="t">${s[1]}</span><span class="d">${s[2]}</span><span class="ar">${arrow}</span></a></li>`).join('')}
    </ol>
  </div>
  <div class="prev" aria-hidden="true">${SERVICES.map((s, i) => `<img data-i="${i}" src="${prevSrc(s[3])}" alt="" loading="lazy" decoding="async">`).join('')}</div>
</section>

<section class="sec paper" id="apps" aria-labelledby="app-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="lab"><i></i>01 · Apps y herramientas</p>
        <h2 id="app-t" class="words">${words('Software *propio* y a medida')}</h2>
      </div>
      <p class="lead">Además de webs, desarrollamos apps y herramientas propias o a medida. Estas son dos que creamos, mantenemos y usamos a diario.</p>
    </div>
    <div class="apps" data-g="apps">
      <article class="app">
        <div class="app-vis phones" aria-label="Capturas de Picfy en el móvil">
          <i class="halo" aria-hidden="true"></i>
          ${['pf1', 'pf2', 'pf3'].map((k, i) => `<div class="pp p${i + 1}" data-speed="${[0.05, 0.16, 0.09][i]}"><div class="pp-in">${ui(k, ['Reparto de tareas entre creadores y control de entregas en Picfy', 'Galería de un evento en Picfy', 'Fotos compartidas en Picfy'][i], `data-lb="${P}/ui/${k}.webp?v=${v}" data-alt="Captura de Picfy" data-cur="Ver"`)}</div></div>`).join('')}
        </div>
        <div class="app-txt">
          <p class="tag">App web · Eventos y equipos creativos</p>
          <h3>Picfy</h3>
          <p>Las fotos de tu evento, en un solo enlace. Una galería donde equipos, voluntarios y asistentes suben y descargan sus fotos desde el móvil, sin crear cuentas.</p>
          <p>También sirve para organizar a tu equipo de creadores: reparte tareas (story, vídeo, foto…), controla lo que entregan y mira de un vistazo qué está hecho y qué falta.</p>
          <ul class="ticks"><li>Un enlace por evento</li><li>Subida desde el móvil</li><li>Descarga ordenada</li><li>Reparto de tareas</li><li>Control de entregas</li></ul>
          <a class="btn pri mag" href="/?landing"><span>picfy.es</span>${arrow}</a>
        </div>
      </article>
      <article class="app">
        <div class="app-vis screens" aria-label="Capturas de Playbook Finder">
          <i class="halo" aria-hidden="true"></i>
          ${['pb-dash', 'pb-lib'].map((k, i) => `<div class="ss s${i + 1}" data-speed="${[0.06, 0.16][i]}"><div class="ss-in">${ui(k, ['Panel de planificación de Playbook Finder', 'Biblioteca de contenidos de Playbook Finder'][i], `data-lb="${P}/ui/${k}.webp?v=${v}" data-alt="Captura de Playbook Finder" data-cur="Ver"`)}</div></div>`).join('')}
        </div>
        <div class="app-txt">
          <p class="tag">Plataforma por suscripción · Deporte</p>
          <h3>Playbook Finder</h3>
          <p>Una plataforma web con biblioteca de contenidos, editor, planificación y análisis de vídeo para clubes y entrenadores. Diseñada, desarrollada y mantenida por nosotros.</p>
          <ul class="ticks"><li>Biblioteca de contenidos</li><li>Editor propio</li><li>Análisis de vídeo</li><li>Panel de planificación</li></ul>
          <a class="btn pri mag" href="https://playbookfinder.com" target="_blank" rel="noopener"><span>playbookfinder.com</span>${arrow}</a>
        </div>
      </article>
    </div>
  </div>
</section>

<section class="sec ink webs" id="webs" aria-labelledby="web-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="lab"><i></i>02 · Diseño web</p>
        <h2 id="web-t" class="words">${words('Webs que *cuentan* tu marca')}</h2>
      </div>
      <div>
        <p class="lead">Páginas y landings corporativas en WordPress, diseñadas para transmitir tu marca y para que tus clientes encuentren lo que buscan a la primera.</p>
        <ul class="chips"><li>Dominio y hosting</li><li>Diseño web</li><li>Contenido y textos</li><li>SEO y optimización</li><li>Mantenimiento</li></ul>
      </div>
    </div>
  </div>
  <div class="car" data-car>
    <div class="track" data-track data-cur="Arrastra" tabindex="0" aria-label="Webs realizadas, desliza para ver más">
      ${WEBS.map((w, i) => `<article class="bw" data-tilt>
        <div class="bw-bar"><i></i><i></i><i></i><span>${esc(w[2])}</span><b>${pad(i + 1)}/${pad(WEBS.length)}</b></div>
        <div class="bw-v"><img src="${P}/ui/${w[3]}.webp?v=${v}" width="${D.ui[w[3]][0]}" height="${D.ui[w[3]][1]}" alt="Captura completa de la web de ${esc(w[1])}" loading="lazy" decoding="async" draggable="false"></div>
        <div class="bw-meta"><b>${esc(w[1])}</b><span>${esc(w[4])}</span></div>
      </article>`).join('')}
    </div>
    <div class="car-ctl wrap"><span class="car-bar"><i data-bar></i></span><button type="button" class="car-b" data-prev aria-label="Webs anteriores">←</button><button type="button" class="car-b" data-next aria-label="Webs siguientes">→</button></div>
  </div>
</section>

<section class="sec paper" id="video" aria-labelledby="vid-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="lab"><i></i>03 · Grabación y edición de vídeo</p>
        <h2 id="vid-t" class="words">${words('Vídeo para *cada* plataforma')}</h2>
      </div>
      <div>
        <p class="lead">Material promocional, cobertura de eventos para marcas, vídeo corporativo, contenido deportivo y formación para escuelas de negocios.</p>
        <ul class="chips"><li>Final Cut Pro</li><li>Premiere Pro</li><li>CapCut</li></ul>
      </div>
    </div>
    <figure class="vwide" data-reveal>
      ${vid('bbi', 'Vídeo formativo para una escuela de entrenadores')}
      <figcaption><span class="rec"></span>Vídeo formativo<small>Contenido para una escuela de formación</small></figcaption>
    </figure>
    <div class="vgrid">
      ${[['gym', 'Presentación de un gimnasio', 'Vídeo de local'], ['e4', 'Entrenamiento individual', 'Vídeo deportivo'], ['u3', 'Producto en un gimnasio', 'Contenido de producto'], ['e8', 'Detalle de entrenamiento con pesas', 'Reel de marca'], ['u2', 'Preparando la mochila para un viaje', 'Contenido para redes']].map((c, i) => `<figure class="vv" data-speed="${i % 2 ? 0.07 : -0.03}">${vid(c[0], c[1])}<figcaption>${c[1]}<small>${c[2]}</small></figcaption></figure>`).join('')}
    </div>
  </div>
</section>

<section class="sec ink" id="foto" aria-labelledby="fot-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="lab"><i></i>04 · Fotografía y edición</p>
        <h2 id="fot-t" class="words">${words('Producto, espacios *y personas*')}</h2>
      </div>
      <div>
        <p class="lead">Gastronomía, producto, espacios, eventos, retrato y deporte. Cada sesión se edita después con herramientas profesionales para sacar el mejor resultado de cada imagen.</p>
        <ul class="chips"><li>Lightroom</li><li>Photoshop</li><li>Picsart</li></ul>
      </div>
    </div>
    <div class="tabs" role="tablist" aria-label="Categorías de fotografía">
      ${GAL.map((g, i) => `<button type="button" role="tab" id="tab-${g[0]}" aria-controls="pan-${g[0]}" aria-selected="${i === 0}" data-tab="${g[0]}">${g[1]}<small>${pad(g[2].length)}</small></button>`).join('')}
    </div>
    ${GAL.map((g, i) => `<div class="gal" role="tabpanel" id="pan-${g[0]}" aria-labelledby="tab-${g[0]}" data-g="${g[0]}" ${i ? 'hidden' : ''}>${g[2].map((n) => ph(n)).join('')}</div>`).join('')}
  </div>
</section>

<section class="sec acc design" id="diseno" aria-labelledby="dis-t">
  <div class="bgword" aria-hidden="true" data-slide>DISEÑO · DISEÑO · DISEÑO · DISEÑO</div>
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="lab"><i></i>05 · Diseño gráfico</p>
        <h2 id="dis-t" class="words">${words('Carteles, redes *e imagen* de marca')}</h2>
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

<section class="sec paper" id="contenido" aria-labelledby="con-t">
  <div class="wrap">
    <div class="head split">
      <div>
        <p class="lab"><i></i>06 · Contenido y gestión de redes</p>
        <h2 id="con-t" class="words">${words('Contenido con *identidad* de marca')}</h2>
      </div>
      <p class="lead">Creamos contenido para redes y vídeos corporativos: producto, eventos, promoción, formación, novedades y activación de marca.</p>
    </div>
    <ul class="cards">
      <li><span class="num">01</span><b>Vídeo corto para redes</b><span>Reels, TikTok y Shorts con guion, grabación y edición pensados para cada plataforma.</span></li>
      <li><span class="num">02</span><b>Contenido de marca (UGC)</b><span>Piezas con aspecto cercano y natural para producto, servicios y campañas.</span></li>
      <li><span class="num">03</span><b>Gestión de redes sociales</b><span>Calendario, publicaciones, diseño y seguimiento de resultados con informes claros.</span></li>
      <li><span class="num">04</span><b>Cobertura de eventos</b><span>Foto y vídeo del evento, con entrega rápida para publicar mientras sigue siendo noticia.</span></li>
    </ul>
  </div>
</section>

<section class="sec ink clients" id="marcas" aria-labelledby="mar-t">
  <div class="wrap">
    <div class="head">
      <p class="lab"><i></i>Clientes</p>
      <h2 id="mar-t" class="words">${words('Marcas que *han confiado* en nosotros')}</h2>
    </div>
  </div>
  <div class="logos">
    ${marquee(logoList.slice(0, half).map(logoTile).join(''), 'lga', 60)}
    ${marquee(logoList.slice(half).map(logoTile).join(''), 'lgb rev', 70)}
  </div>
</section>

<section class="sec paper cta" id="contacto" aria-labelledby="cta-t">
  <div class="wrap">
    <p class="lab"><i></i>Siguiente paso</p>
    <h2 id="cta-t" class="giant words">${words('Hablemos *de tu proyecto*')}</h2>
    <div class="cta-row">
      <p class="lead">Cuéntanos qué necesitas y estudiaremos tu proyecto para prepararte una propuesta de colaboración enfocada en tus objetivos.</p>
      <div class="cta-act">
        <a class="tel mag" href="${TEL_LINK}"><span>${TEL}</span></a>
        <div class="hero-cta">
          <a class="btn pri mag" href="${TEL_LINK}"><span>Llamar ahora</span>${arrow}</a>
          <a class="btn line mag" href="${WA_LINK}" target="_blank" rel="noopener"><span>Escribir por WhatsApp</span></a>
        </div>
      </div>
    </div>
  </div>
</section>
</main>

<footer class="ink">
  <div class="wrap foot"><span>© ${new Date().getFullYear()} · Madrid</span><span>Webs · Apps · Vídeo · Foto · Diseño · Contenido</span><a href="#top">Volver arriba&nbsp;↑</a></div>
  <div class="wordmark" aria-hidden="true">Pablo <em>&amp;</em> Bárbara</div>
</footer>

<div class="lb" role="dialog" aria-modal="true" aria-label="Imagen ampliada" hidden>
  <button class="x" type="button" aria-label="Cerrar">×</button><button class="pv-b" type="button" aria-label="Anterior">‹</button><button class="nx-b" type="button" aria-label="Siguiente">›</button>
  <img alt="">
</div>
<script src="${P}/corp.js?v=${v}" defer></script>
</body>
</html>`;
}
