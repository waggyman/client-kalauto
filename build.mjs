// Static site generator for kalAuto. No dependencies: `node build.mjs` writes dist/.
// The base URL (domain + path) is the one setting that changes when the own domain is bought: BASE_URL env or data.mjs.
import { mkdirSync, writeFileSync, cpSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE, CARS, AREAS, TOPICS } from './src/data.mjs';

const BASE = SITE.baseUrl.replace(/\/$/, '');
const PATH = new URL(BASE).pathname.replace(/\/$/, '');        // e.g. /kalauto
const OUT = join('dist', PATH);                                  // dist/kalauto/... so the server keeps the prefix
const url = p => `${PATH}/${p}`.replace(/\/+/g, '/');            // site-relative link
const abs = p => `${BASE}/${p}`.replace(/([^:])\/+/g, '$1/');    // absolute URL
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = text => `https://wa.me/${SITE.waNumber}?text=${encodeURIComponent(text)}`;
const ver = Date.now().toString(36);                             // cache-busting for css/js
const DEFAULT_MSG = 'Hi kalAuto, saya butuh jasa ganti aki di lokasi mobil saya.';
const areaBySlug = Object.fromEntries(AREAS.map(a => [a.slug, a]));

const BARS = (n = 3) => `<span class="bars" aria-hidden="true">${[1, 2, 3].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
const ARROW = '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="9.5" r="2.6" fill="currentColor"/></svg>';
const MARK = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="mark" viewBox="0 0 44 40"><rect x="7" y="0" width="9" height="6" rx="1.5" fill="#d8ff3a"/><rect x="28" y="0" width="9" height="6" rx="1.5" fill="#d8ff3a"/><rect x="0" y="5" width="44" height="35" rx="7" fill="#d8ff3a"/><path d="M10 12v21h5.5v-6.2l2.3-2.5 5.4 8.7h6.4l-7.9-12.4 7.4-8.6h-6.6l-7 8.4V12z" fill="#1630ff"/><path d="M32.5 13.5h5M35 11v5" stroke="#1630ff" stroke-width="2.2" stroke-linecap="round"/></symbol></svg>`;
const LOGO = `<a class="logo" href="${url('')}" aria-label="kalAuto, beranda"><svg><use href="#mark"/></svg><b>kal<span>Auto</span></b></a>`;
const SCENE = readFileSync('src/scene.svg', 'utf8');

const sendBtn = (attrs = '') => `<a class="send" href="${esc(wa(DEFAULT_MSG))}" ${attrs}>${BARS()}Pesan via WhatsApp${ARROW}</a>`;

const orderForm = (placeholderLoc = 'Contoh: parkiran mal, nama jalan, patokan') => `
    <div class="order">
      <form data-order data-wa="${SITE.waNumber}" aria-label="Pesan aki lewat WhatsApp">
        <div><label for="mobil"><b>1</b>Mobil Anda</label><input class="in" id="mobil" name="mobil" autocomplete="off" placeholder="Contoh: Toyota Avanza 2019"><p class="hint" data-hint aria-live="polite"></p></div>
        <div><label for="lokasi"><b>2</b>Lokasi mobil</label><input class="in" id="lokasi" name="lokasi" autocomplete="street-address" placeholder="${esc(placeholderLoc)}"><button type="button" class="geo" data-geo>${PIN}<span>Pakai lokasi saya sekarang</span></button></div>
        <div><p id="kapan-l" class="lbl"><b>3</b>Kapan?</p><div class="seg" role="group" aria-labelledby="kapan-l"><button type="button" aria-pressed="true">Sekarang</button><button type="button" aria-pressed="false">Nanti hari ini</button><button type="button" aria-pressed="false">Besok</button></div></div>
        <button type="submit" hidden>Kirim</button>
      </form>
      ${sendBtn('data-send')}
      <p class="note">Pesan WhatsApp terisi otomatis. Tidak tahu tipe aki? Kosongkan saja.</p>
    </div>`;

const steps = `
        <div class="steps">
          <div class="step">${BARS(1)}<div><h3>Isi mobil &amp; lokasi</h3><p>Tidak tahu tipe aki? Tulis saja mobilnya. Kami sarankan yang biasa dipakai.</p></div></div>
          <div class="step">${BARS(2)}<div><h3>Kirim lewat WhatsApp</h3><p>Pesannya sudah lengkap. Kami konfirmasi tipe aki dan waktunya di chat.</p></div></div>
          <div class="step">${BARS(3)}<div><h3>Aki baru dipasang di tempat</h3><p>Kami datang ke mobil Anda dan memasang akinya di lokasi, siang atau malam.</p></div></div>
        </div>`;

const brands = `
      <div class="brands">
        <div class="brand"><figure><img src="${url('assets/img/amaron-flo.webp')}" alt="Aki Amaron Flo" width="1200" height="900" loading="lazy"></figure><div><h3>Amaron</h3><p>Hi Life, ONYX EFB, Pro, Jade AGM, GO, Hi-Way.</p><p class="w">Garansi resmi 6–12 bulan</p></div></div>
        <div class="brand d"><figure><img src="${url('assets/img/delkor-unit.webp')}" alt="Aki Delkor" width="1200" height="900" loading="lazy"></figure><div><h3>Delkor</h3><p>SLI MF JIS &amp; DIN, EFB, AGM, Commercial.</p><p class="w">Garansi resmi</p></div></div>
      </div>`;

const areaLinks = (exclude = '') => `<ul class="areas">${AREAS.filter(a => a.slug !== exclude).map(a => `<li><a href="${url(a.slug + '/')}">${esc(a.name)}</a></li>`).join('')}</ul>`;

const footer = () => `
    <footer>
      <div><h3>Ganti aki di area Anda</h3><ul>${AREAS.map(a => `<li><a href="${url(a.slug + '/')}">Ganti aki ${esc(a.name)}</a></li>`).join('')}</ul></div>
      <div><h3>Panduan</h3><ul>${TOPICS.map(t => `<li><a href="${url(t.slug + '/')}">${esc(t.name)}</a></li>`).join('')}</ul></div>
      <div class="end">${LOGO}<span>Buka 24 jam · Jakarta · Tangerang · Tangsel · Depok · Bogor</span></div>
    </footer>`;

const closeSection = (h = 'Mobil mogok sekarang?') => `
<section class="close">
  <div class="wrap">
    <h2><span>${esc(h)}</span><br>Kirim pesan, kami siapkan akinya.</h2>
    ${sendBtn()}
    ${footer()}
  </div>
</section>`;

const business = {
  '@type': 'AutomotiveBusiness', '@id': abs('#bisnis'), name: 'kalAuto', url: abs(''),
  description: 'Jual aki mobil Amaron dan Delkor, antar dan pasang di lokasi mobil, 24 jam.',
  telephone: SITE.telephone, image: abs('assets/img/og.jpg'), logo: abs('assets/favicon.svg'),
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' }],
  areaServed: SITE.areasServed.map(n => ({ '@type': 'City', name: n })),
  brand: [{ '@type': 'Brand', name: 'Amaron' }, { '@type': 'Brand', name: 'Delkor' }],
};

const page = ({ path, title, description, ld = [], body }) => `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(path)}">
<meta name="theme-color" content="#1630ff">
<link rel="icon" href="${url('assets/favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${url('assets/fonts/archivo-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${url('assets/site.css')}?v=${ver}">
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:site_name" content="kalAuto">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:image" content="${abs('assets/img/og.jpg')}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [business, ...ld] })}</script>
</head>
<body>
<a class="skip" href="#pesan">Langsung ke formulir pesan</a>
${MARK}
${body}
<script id="cars" type="application/json">${JSON.stringify(CARS)}</script>
<script src="${url('assets/site.js')}?v=${ver}" defer></script>
</body>
</html>
`;

const hero = ({ crumbs = '', h1, sub, loc }) => `
<section class="hero">
  <div class="wrap">
    <header class="top">${LOGO}<span class="open">Buka 24 jam</span></header>
    <div class="intro">
      <div class="shot">${SCENE}</div>
      ${crumbs}
      <h1><span>${esc(h1[0])}</span>${esc(h1[1])}</h1>
      <p class="sub">${esc(sub)}</p>
    </div>
    <div id="pesan">${orderForm(loc)}</div>
  </div>
</section>`;

const crumbs = (name, path) => `<nav class="crumb" aria-label="Breadcrumb"><a href="${url('')}">Beranda</a> / <span aria-current="page">${esc(name)}</span></nav>`;
const crumbLd = (name, path) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Beranda', item: abs('') }, { '@type': 'ListItem', position: 2, name, item: abs(path) }] });

const pages = [];

// Home
pages.push({ path: '', title: 'Ganti Aki Mobil di Lokasi, 24 Jam | Jakarta, Tangerang, Tangsel | kalAuto',
  description: 'Aki mobil mati? kalAuto antar dan pasang aki Amaron & Delkor bergaransi resmi di lokasi Anda, 24 jam. Jakarta, Tangerang, Tangsel, Depok, Bogor.',
  body: `${hero({ h1: ['Aki mobil mati?', 'Kami antar & pasang di lokasi Anda.'], sub: 'Amaron & Delkor, garansi resmi. Jakarta, Tangerang, Tangsel, Depok, Bogor.' })}
<section class="band" aria-label="kalAuto">
  <div class="wrap">
    <p class="mega" aria-hidden="true">kal<span>Auto</span></p>
    <p class="motto">${BARS()}Aki datang. Mobil jalan lagi.</p>
  </div>
</section>
<main class="light">
  <div class="wrap">
    <section class="block how">
      <div>
        <h2>Pesan aki dalam <span>tiga langkah</span>.</h2>${steps}
      </div>
      <div class="pair">
        <figure><img src="${url('assets/img/delkor-kap.webp')}" alt="Aki Delkor baru di samping aki lama di ruang mesin mobil" width="1400" height="1050" loading="lazy"></figure>
        <figure><img src="${url('assets/img/pasang-mini.webp')}" alt="Aki Amaron terpasang di ruang mesin Mini" width="1400" height="1050" loading="lazy"></figure>
      </div>
    </section>
    <section class="block">
      <h2>Aki <span>Amaron</span> &amp; <span>Delkor</span>, garansi resmi.</h2>${brands}
    </section>
    <section class="block split">
      <div>
        <h2>Area layanan kalAuto.</h2>
        <p class="lead">Pilih area Anda untuk melihat kawasan yang kami datangi.</p>
        ${areaLinks()}
        <div class="about" style="margin-top:48px"><h2>Tentang <span>kalAuto</span>.</h2>
          <p>kalAuto menjual aki mobil, mengantarnya ke mobil Anda, dan memasangnya di tempat, kapan pun Anda butuh.</p></div>
      </div>
      <div class="about"><figure><img src="${url('assets/img/delkor-stok.webp')}" alt="Tumpukan dus aki Delkor" width="1200" height="900" loading="lazy"></figure></div>
    </section>
  </div>
</main>
${closeSection()}` });

// Areas
for (const a of AREAS) {
  const path = a.slug + '/';
  const faq = [
    [`Berapa lama aki sampai di ${a.name}?`, 'Tergantung posisi teknisi saat Anda memesan. Kami sampaikan perkiraan waktunya di WhatsApp sebelum berangkat.'],
    ['Saya tidak tahu tipe aki mobil saya.', 'Tidak masalah. Tulis saja merek, model, dan tahun mobil Anda. Kami pastikan tipe akinya di chat sebelum datang.'],
    ['Merek aki apa yang dibawa?', 'Amaron dan Delkor dengan garansi resmi. Amaron bergaransi 6 sampai 12 bulan sesuai serinya.'],
    ['Apakah bisa malam hari?', 'Bisa. kalAuto menerima pesanan 24 jam, termasuk akhir pekan.'],
  ];
  pages.push({ path, title: `Ganti Aki Mobil ${a.name}, Antar & Pasang 24 Jam | kalAuto`,
    description: `Ganti aki mobil di ${a.name}: aki Amaron & Delkor bergaransi resmi diantar dan dipasang di lokasi mobil Anda, 24 jam. Pesan lewat WhatsApp.`,
    ld: [crumbLd(`Ganti aki ${a.name}`, path),
      { '@type': 'Service', name: `Ganti aki mobil di ${a.name}`, serviceType: 'Penggantian aki mobil di lokasi', provider: { '@id': abs('#bisnis') }, areaServed: { '@type': 'Place', name: `${a.name}, ${a.city}` } },
      { '@type': 'FAQPage', mainEntity: faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) }],
    body: `${hero({ crumbs: crumbs(`Ganti aki ${a.name}`, path), h1: [`Ganti aki mobil di ${a.name}.`, 'Kami antar & pasang di lokasi Anda.'], sub: a.intro, loc: `Contoh: ${a.places[0]}` })}
<main class="light">
  <div class="wrap">
    <section class="block split">
      <div>
        <h2>Kami datang ke seluruh <span>${esc(a.name)}</span>.</h2>
        <p class="lead">Termasuk kawasan dan tempat ini di ${esc(a.city)}:</p>
        <ul class="areas">${a.places.map(p => `<li><span>${esc(p)}</span></li>`).join('')}</ul>
        <p class="tip"><b>Tips:</b> ${esc(a.tip)}</p>
      </div>
      <div>
        <h2>Pesan dalam <span>tiga langkah</span>.</h2>${steps}
      </div>
    </section>
    <section class="block">
      <h2>Aki <span>Amaron</span> &amp; <span>Delkor</span>, garansi resmi.</h2>${brands}
    </section>
    <section class="block">
      <h2>Pertanyaan soal ganti aki di ${esc(a.name)}.</h2>
      <div class="faq">${faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('')}</div>
    </section>
    <section class="block">
      <h2>Area di dekat ${esc(a.name)}.</h2>
      <ul class="areas">${a.near.map(s => `<li><a href="${url(s + '/')}">Ganti aki ${esc(areaBySlug[s].name)}</a></li>`).join('')}</ul>
    </section>
  </div>
</main>
${closeSection(`Mobil mogok di ${a.name}?`)}` });
}

// Topics
for (const t of TOPICS) {
  const path = t.slug + '/';
  const table = t.carTable ? `<table><thead><tr><th scope="col">Mobil</th><th scope="col">Ukuran aki (biasanya)</th></tr></thead><tbody>${CARS.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.size)}</td></tr>`).join('')}</tbody></table>
        <p class="tip"><b>Mobil Anda tidak ada di daftar?</b> Tetap pesan saja. Tulis merek, model, dan tahunnya, tipe akinya kami pastikan di WhatsApp.</p>` : '';
  pages.push({ path, title: t.title, description: t.description, ld: [crumbLd(t.name, path)],
    body: `${hero({ crumbs: crumbs(t.name, path), h1: t.h1, sub: t.description })}
<main class="light">
  <div class="wrap">
    <article class="block prose">
      ${t.sections.map(s => `<h2>${esc(s.h)}</h2>${s.p.map(p => `<p>${esc(p)}</p>`).join('')}`).join('\n      ')}
      ${table}
    </article>
    <section class="block">
      <h2>Kami datang ke area ini.</h2>
      ${areaLinks()}
    </section>
  </div>
</main>
${closeSection()}` });
}

// Write
rmSync('dist', { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync('src/assets', join(OUT, 'assets'), { recursive: true });
for (const p of pages) {
  mkdirSync(join(OUT, p.path), { recursive: true });
  writeFileSync(join(OUT, p.path, 'index.html'), page(p));
}
writeFileSync(join(OUT, '404.html'), page({ path: '404.html', title: 'Halaman tidak ditemukan | kalAuto', description: 'Halaman ini tidak ada. Pesan aki lewat formulir di bawah.',
  body: `${hero({ h1: ['Halaman ini tidak ada.', 'Tapi aki baru tetap bisa datang.'], sub: 'Isi mobil dan lokasi Anda, pesan WhatsApp-nya kami siapkan.' })}${closeSection()}` }).replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"'));
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${abs(p.path)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`);
console.log(`built ${pages.length} pages into ${OUT} (base ${BASE})`);
