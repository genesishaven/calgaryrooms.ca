// Turns articles/*.json into blog pages. Run: node blog.mjs
// A page that exists is written again only when its article changed. The list page and the sitemap get the new ones first.
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
const URL = 'https://calgaryrooms.ca/', H = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const base = readFileSync('blog/bow-river-pathway.html', 'utf8'), today = new Date().toLocaleDateString('en-CA', {timeZone: 'America/Edmonton'});
const head = base.slice(base.indexOf('<link rel="icon"'), base.indexOf('<script type="application/ld+json">')), top = base.slice(base.indexOf('</head>'), base.indexOf('<main>')), side = base.slice(base.indexOf('<aside class="side">'), base.indexOf('</aside>') + 8), foot = base.slice(base.indexOf('</main>'));
const list = readdirSync('articles').filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync('articles/' + f, 'utf8')));
const TAGS = /^(h2|h3|p|ul|ol|li|strong|a|table|thead|tbody|tr|th|td)$/, BAD = /basement|windowless|semi-private|lower level|edge living/i;
for (const a of list) {
  for (const k of ['slug', 'title', 'desc', 'cat', 'body', 'img', 'faq', 'sources']) if (!a[k]) throw new Error(`${a.slug}: ${k} is missing`);
  if (!/^[a-z0-9-]+$/.test(a.slug)) throw new Error('Bad address: ' + a.slug);
  for (const [, t] of a.body.matchAll(/<\/?([a-z0-9]+)/gi)) if (!TAGS.test(t)) throw new Error(`${a.slug}: <${t}> is not allowed`);
  if (/\son\w+=|javascript:/i.test(a.body) || BAD.test(JSON.stringify(a))) throw new Error(a.slug + ': a word or code that is not allowed');
  for (const [, l] of a.body.matchAll(/href="\.\.\/([^"#]*)"/g)) if (l && !existsSync(l.replace(/\/$/, '/index') + '.html') && !list.some(x => 'blog/' + x.slug === l)) throw new Error(`${a.slug}: no page ${l}`);
}
// our own picture (images/...) or one from a photo site
const abs = u => u.startsWith('images/') ? URL + u : u;
const credit = i => i.ai ? 'Some editorial images are AI generated. Room layouts, furnishings, finishes and views may vary.' : i.own ? 'Photo: one of our furnished rooms' : `Photo: <a href="${H(i.page)}" rel="noopener">${H(i.by)}</a>, ${H(i.site || 'Wikimedia Commons')}, <a href="${H(i.license_url)}" rel="noopener">${H(i.license)}</a>`;
const small = u => u.replace('/1280px-', '/960px-');
const card = (a, up = '') => `<a class="card" href="${up}${a.slug}"><img src="${H(small(abs(a.img.url)))}" alt="" loading="lazy" width="600" height="338"><div><h3>${H(a.title)}</h3><p>${H(a.desc.length > 120 ? a.desc.slice(0, 119).trimEnd() + '…' : a.desc)}</p></div></a>`;
let made = 0; const fresh = [];
for (const a of list) {
  const file = `blog/${a.slug}.html`, url = URL + 'blog/' + a.slug, old = existsSync(file) ? readFileSync(file, 'utf8') : '', day = old.match(/"datePublished":"([\d-]+)"/)?.[1] || a.date || today;
  const org = {'@type': 'Organization', name: 'Calgary Rooms'}, words = a.body.replace(/<[^>]+>/g, ' ').split(/\s+/).length;
  const ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', URL], ['Blog', URL + 'blog/'], [a.title, url]].map(([name, item], i) => ({'@type': 'ListItem', position: i + 1, name, item}))},
    {'@context': 'https://schema.org', '@type': 'BlogPosting', headline: a.title, description: a.desc, image: abs(a.img.url), datePublished: day, dateModified: 'MOD', author: org, publisher: {...org, logo: {'@type': 'ImageObject', url: URL + 'icon-512.png'}}, mainEntityOfPage: url},
    {'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(([q, t]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: t.replace(/<[^>]+>/g, '')}}))}];
  const rel = [...list.filter(x => x !== a && x.cat === a.cat), ...list.filter(x => x !== a && x.cat !== a.cat)].slice(0, 4);
  let page = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${H(a.title)} | Calgary Rooms</title>\n<meta name="description" content="${H(a.desc)}">\n<link rel="canonical" href="${url}">\n<meta property="og:title" content="${H(a.title)}"><meta property="og:description" content="${H(a.desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="article"><meta property="og:image" content="${H(abs(a.img.url))}"><meta name="twitter:card" content="summary_large_image">\n`
    + head + `<style>.prose table{display:block;overflow-x:auto;border-collapse:collapse;margin:14px 0 20px;font-size:16px}.prose th,.prose td{padding:9px 13px;text-align:start;border-bottom:1px solid var(--line,#dfe4ee);vertical-align:top;min-width:104px}.prose th{background:#fbe6f2}</style><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` + top
    + `<main>\n<div class="w crumbs"><a href="../">Home</a><span>/</span><a href="../blog/">Blog</a><span>/</span><span aria-current="page">${H(a.title)}</span></div>\n<div class="w intro"><h1>${H(a.title)}</h1></div>\n<div class="w"><img class="hero" src="${H(abs(a.img.url))}" alt="${H(a.img.alt)}" width="1200" height="630" fetchpriority="high"></div>\n<div class="w"><p class="credit">${credit(a.img)}</p></div><div class="w layout"><article class="prose"><p class="meta">${H(a.cat)} · ${Math.max(2, Math.round(words / 220))} min read</p>${a.body}<h2>Questions people ask</h2>${a.faq.map(([q, t]) => `<details><summary>${H(q)}</summary><div><p>${H(t.replace(/<[^>]+>/g, ''))}</p></div></details>`).join('')}<p class="meta">Sources: ${a.sources.map(([n, u]) => `<a href="${H(u)}" rel="noopener">${H(n)}</a>`).join(', ')}. Checked ${day}. Prices and rules can change.</p></article>${side}</div><section class="w related"><h2>Related</h2><div class="grid">${rel.map(x => card(x, '../blog/')).join('')}</div></section>\n` + foot;
  const same = old.replace(/"dateModified":"[\d-]+"/, '"dateModified":"MOD"').replace(/<section class="w related">[\s\S]*?<\/section>/, '') === page.replace(/<section class="w related">[\s\S]*?<\/section>/, '');
  if (!old) fresh.push(a);
  if (!same) { writeFileSync(file, page.replace('"dateModified":"MOD"', `"dateModified":"${today}"`)); made++; }
}
let index = readFileSync('blog/index.html', 'utf8');
index = index.replace('<div class="w"><div class="grid">', '<div class="w"><div class="grid">' + fresh.map(a => card(a)).join('')); writeFileSync('blog/index.html', index);
let map = readFileSync('sitemap-pages.xml', 'utf8');
for (const a of fresh) if (!map.includes(`/blog/${a.slug}<`)) map = map.replace('</urlset>', `<url><loc>${URL}blog/${a.slug}</loc><lastmod>${today}</lastmod></url></urlset>`);
writeFileSync('sitemap-pages.xml', map);
console.log(`${list.length} articles, ${fresh.length} new, ${made} pages written`);
