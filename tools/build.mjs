// Writes the site's HTML pages from content/site.json and content/images.json.
// Run after every content change:  node tools/build.mjs
import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const site = JSON.parse(readFileSync('content/site.json', 'utf8'));
const images = JSON.parse(readFileSync('content/images.json', 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const width = m => (m.width ? ` style="width:${m.width}"` : '');

// `sizes` tells the browser how wide the image is drawn, so it picks a sharp enough file.
function img(name, { sizes, maxWidth, alt = '', cls = '' }) {
  const i = images[name];
  if (!i) throw new Error(`No image called "${name}". Run tools/images.py first.`);
  const files = Object.entries(i.files).sort((a, b) => a[0] - b[0]);
  const mid = (files.find(([w]) => w >= 1600) || files.at(-1))[1];
  const w = Math.min(maxWidth || i.w, 1920);
  return `<img${cls && ` class="${cls}"`} src="assets/img/${mid}"` +
    (files.length > 1 ? ` srcset="${files.map(([fw, f]) => `assets/img/${f} ${fw}w`).join(', ')}" sizes="${sizes}"` : '') +
    ` data-full="assets/img/${files.at(-1)[1]}" width="${w}" height="${Math.round(w * i.h / i.w)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}
const zoom = html => `<button type="button" class="zoom" aria-label="Enlarge image">${html}</button>`;

// `share` is the part of the content column that this module fills, 0 to 1.
function module(m, share, alt) {
  const s = share * (parseFloat(m.width) / 100 || 1);
  const sizes = `(max-width: 540px) ${Math.round((parseFloat(m.width) || 100))}vw, (max-width: 932px) ${Math.round(s * 100)}vw, min(${Math.round(s * 75)}vw, ${Math.round(s * 1050)}px)`;
  switch (m.type) {
    case 'text': return `<div class="text"${width(m)}>${m.html}</div>`;
    case 'image': return `<figure class="image"${width(m)}>${zoom(img(m.image, { sizes, maxWidth: m.maxWidth, alt: m.alt || alt }))}${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`;
    case 'video': return `<div class="video"${width(m)}><video controls playsinline preload="none" poster="assets/video/${m.video}.jpg" src="assets/video/${m.video}.mp4" style="max-width:${m.maxWidth}px"></video></div>`;
    case 'grid': {
      // Images in a row share its height, so each one's width follows its proportions.
      // "rows" and "mobileRows" say how many images go in each row. Default: all in one.
      const shares = rows => {
        const ratio = m.items.map(x => images[x.image].w / images[x.image].h);
        return rows.flatMap(n => {
          const row = ratio.splice(0, n), sum = row.reduce((t, r) => t + r, 0);
          return row.map(r => r / sum * 100);
        });
      };
      const rows = m.rows || [m.items.length], d = shares(rows), s = shares(m.mobileRows || rows);
      return `<div class="grid"><div>${m.items.map((x, i) =>
        `<div class="cell" style="--w:${d[i].toFixed(3)}%;--m:${s[i].toFixed(3)}%">${zoom(img(x.image, { sizes: `(max-width: 540px) ${Math.round(s[i])}vw, (max-width: 932px) ${Math.round(d[i] * share)}vw, min(${Math.round(d[i] * share * .75)}vw, ${Math.round(d[i] * share * 10.5)}px)`, alt: x.alt || alt }))}</div>`).join('')}</div></div>`;
    }
    case 'row': {
      const sum = m.columns.reduce((t, c) => t + c.flex, 0);
      return `<div class="row">${m.columns.map(c => `<div style="flex:${c.flex}">${c.modules.map(x => module(x, share * c.flex / sum, alt)).join('\n')}</div>`).join('\n')}</div>`;
    }
    case 'form': return readFileSync('content/contact-form.html', 'utf8');
    default: throw new Error(`Unknown module type "${m.type}"`);
  }
}

const covers = p => `<section class="covers">${p.covers.map(c => `
<a href="${c.slug}.html">${img(c.image, { sizes: '(max-width: 540px) 100vw, (max-width: 932px) 50vw, min(38vw, 525px)' })}
<span class="details"><span><span class="date">${esc(c.date)}</span><span class="title">${esc(c.title)}</span></span></span></a>`).join('')}
</section>`;

const nav = current => {
  const link = p => `<a href="${p.slug}.html"${p.slug === current ? ' aria-current="page"' : ''}>${esc(p.nav)}</a>`;
  const at = site.pages.findIndex(p => p.type === 'gallery');
  const works = site.pages.filter(p => p.type === 'project');
  const top = p => `<p>${link(p)}</p>`;
  return site.pages.slice(0, at).filter(p => p.type === 'page').map(top).join('') +
    `<ul><li class="works">${link(site.pages[at])}</li>${works.map(p => `<li>${link(p)}</li>`).join('')}</ul>` +
    site.pages.slice(at + 1).filter(p => p.type === 'page').map(top).join('');
};

const page = (p, file) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(site.name)}${file === 'index.html' ? '' : ` - ${esc(p.title)}`}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<header class="side">
<a class="logo" href="work.html">${esc(site.name)}</a>
<button type="button" class="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav"><i></i><i></i><i></i></button>
<nav id="nav" aria-label="Main">${nav(p.slug)}</nav>
</header>
<main>
${p.type === 'gallery' ? `<h1 class="hidden">${esc(p.title)}</h1>${covers(p)}` : `<h1>${esc(p.title)}</h1>
${p.modules.map(m => module(m, 1, `${p.title}, ${site.name}`)).join('\n')}`}
<p class="top"><a href="#"><span aria-hidden="true">↑</span>Back to Top</a></p>
</main>
<script src="js/site.js"></script>
</body>
</html>
`;

for (const f of readdirSync('.')) if (f.endsWith('.html')) unlinkSync(f);
for (const p of site.pages) writeFileSync(`${p.slug}.html`, page(p, `${p.slug}.html`));
writeFileSync('index.html', page(site.pages.find(p => p.slug === site.home), 'index.html'));
console.log(`${site.pages.length + 1} pages`);
