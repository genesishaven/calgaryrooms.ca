// Builds the article pages and gives every page of blog, guides, near and areas the same head, header, footer, lists and links.
// Run: node blog.mjs (again and again, it changes nothing that is up to date).
// - articles/*.json become blog/<slug>.html. Optional in an article: "until" ("2027-02-28"), the last day of an event page.
// - Every other page is written by hand: edit the text between <!--t ...--> and <!--/t--> in its html file (leave the sign in the first mark, it shows that the text changed), then run this.
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
const URL = 'https://calgaryrooms.ca/', H = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const U = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&');
const today = new Date().toLocaleDateString('en-CA', {timeZone: 'Etc/GMT+6'}), read = f => readFileSync(f, 'utf8'), plain = s => U(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const ver = f => `${f}?v=${parseInt(createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 8), 16)}`;
const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-CA', {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'});
const list = readdirSync('articles').filter(f => f.endsWith('.json')).map(f => JSON.parse(read('articles/' + f)));
const TAGS = /^(h2|h3|p|ul|ol|li|strong|a|table|thead|tbody|tr|th|td)$/, BAD = /basement|windowless|semi-private|lower level|edge living/i;
for (const a of list) {
  for (const k of ['slug', 'title', 'desc', 'cat', 'body', 'img', 'faq', 'sources']) if (!a[k]) throw new Error(`${a.slug}: ${k} is missing`);
  if (!/^[a-z0-9-]+$/.test(a.slug)) throw new Error('Bad address: ' + a.slug);
  for (const [, t] of a.body.matchAll(/<\/?([a-z0-9]+)/gi)) if (!TAGS.test(t)) throw new Error(`${a.slug}: <${t}> is not allowed`);
  if (/\son\w+=|javascript:/i.test(a.body) || BAD.test(JSON.stringify(a))) throw new Error(a.slug + ': a word or code that is not allowed');
  for (const [, l] of a.body.matchAll(/href="\.\.\/([^"#]*)"/g)) if (l && !existsSync(l.replace(/\/$/, '/index') + '.html') && !list.some(x => 'blog/' + x.slug === l)) throw new Error(`${a.slug}: no page ${l}`);
}

/* pictures: ours (images/..., ../gallery/...) or from a photo site, each in the size that is needed */
const abs = u => /^https?:/.test(u) ? u : URL + u.replace(/^(\.\.\/)+/, '');
const src = u => /^https?:/.test(u) && !u.startsWith(URL) ? u : '../' + u.replace(URL, '').replace(/^(\.\.\/)+/, '');
const size = (u, w) => u.includes('upload.wikimedia.org') ? u.replace(/\/1280px-/, `/${w}px-`) : /images\.(unsplash|pexels)\.com/.test(u) ? u.replace(/([?&])w=\d+/, `$1w=${w}`).replace(/([?&])h=\d+/, `$1h=${Math.round(w * 9 / 16)}`) : u;
const set = u => size(u, 500) === u ? '' : ` srcset="${H(size(u, 500))} 500w, ${H(size(u, 960))} 960w, ${H(u)} 1280w" sizes="(max-width:900px) 94vw, 560px"`;
// a small size that the photo site does not have: take the large one
const safe = u => size(u, 500) === u ? '' : ` onerror="this.onerror=null;this.removeAttribute('srcset');this.src='${H(u)}'"`;
const credit = i => i.ai ? '' : i.own ? 'Photo: one of our furnished rooms' : `Photo: <a href="${H(i.page)}" rel="noopener">${H(i.by)}</a>, ${H(i.site || 'Wikimedia Commons')}, <a href="${H(i.license_url)}" rel="noopener">${H(i.license)}</a>`;

/* every page as data */
const pages = {}, CATS = ['Renting', 'Newcomers', 'Student life', 'Money', 'Work', 'Moving', 'Living in Calgary', 'Getting around', 'Food and home', 'Things to do', 'Day trips'];
const mark = s => createHash('sha1').update(s).digest('hex').slice(0, 8), words = s => plain(s).split(' ').length, bare = s => s.replace(/<h2 id="[^"]*"/g, '<h2').replace(/<div class="tb" tabindex="0">(<table[\s\S]*?<\/table>)<\/div>/g, '$1');
for (const dir of ['areas', 'near', 'guides', 'blog']) for (const f of readdirSync(dir).filter(f => f.endsWith('.html'))) {
  const key = dir + '/' + f.slice(0, -5), t = read(dir + '/' + f), g = re => (t.match(re) || [])[1] || '', json = dir === 'blog' && list.find(a => key === 'blog/' + a.slug);
  let text = g(/<!--t \w+-->([\s\S]*?)<!--\/t-->/); const stamp = g(/<!--t (\w+)-->/);
  if (!text && !f.startsWith('index')) { // a page in the old form
    text = g(/<article class="prose">([\s\S]*?)<\/article>/); if (dir === 'blog') text = text.replace(/^<p class="meta">[^<]*<\/p>/, '');
  }
  const edited = stamp && stamp !== mark(bare(text));
  pages[key] = {dir, key, edited, old: t, text: bare(text), title: U(g(/<title>([^<]*)/)).replace(/ \| Calgary Rooms$/, ''), h1: U(g(/<h1>([^<]*)/)), desc: U(g(/name="description" content="([^"]*)/)), lead: g(/<p class="lead">([\s\S]*?)<\/p>/),
    img: U(g(/class="hero" src="([^"]*)/)), alt: U(g(/class="hero"[^>]*? alt="([^"]*)/)), credit: g(/<p class="credit">([\s\S]*?)<\/p>/), cat: U(g(/data-cat="([^"]*)/) || g(/<article class="prose"><p class="meta">([^<·]*?) ·/)),
    made: g(/"datePublished": ?"([\d-]+)/), mod: edited ? today : g(/"dateModified": ?"([\d-]+)/), table: g(/(<table[\s\S]*?<\/table>)/), rel: [...(g(/<section class="w related">([\s\S]*?)<\/section>/) || '').matchAll(/class="card" href="\.\.\/([^"]*)"/g)].map(m => m[1]), json: !!json};
}
const fresh = [];
for (const a of list) {
  const key = 'blog/' + a.slug, o = pages[key]; if (!o) fresh.push(a.slug);
  const made = o?.made || a.date || today;
  const text = a.body + `<h2>Questions people ask</h2>` + a.faq.map(([q, t]) => `<details><summary>${H(q)}</summary><div><p>${H(t.replace(/<[^>]+>/g, ''))}</p></div></details>`).join('');
  const same = o && plain(o.text).includes(plain(a.body)) && o.desc === a.desc;
  pages[key] = {...o, dir: 'blog', key, json: true, text, title: a.title, h1: a.title, desc: a.desc, lead: '', img: a.img.url, alt: a.img.alt, credit: credit(a.img), cat: a.cat, made, mod: same ? o.mod : today, until: a.until, sources: a.sources, old: o?.old || ''};
}
const blog = Object.values(pages).filter(p => p.dir === 'blog' && p.key !== 'blog/index'), over = p => p.until && p.until < today;
blog.sort((a, b) => !!over(a) - !!over(b) || (b.made || '').localeCompare(a.made || '') || a.h1.localeCompare(b.h1));
for (const p of blog) if (!CATS.includes(p.cat)) CATS.push(p.cat);

/* the parts every page shares */
const TOUR = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>';
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.200-4.200A8.200 8.200 0 1 1 8.300 18.900z" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/><path d="M9.200 8.200c.3-.5 1-.5 1.200 0l.6 1.300c.1.300 0 .6-.2.800l-.5.500c.6 1.300 1.500 2.100 2.800 2.700l.6-.6c.2-.2.500-.3.800-.2l1.300.6c.5.200.5.900.1 1.300-.6.700-1.500 1-2.400.7-2.500-.8-4.200-2.500-5-4.900-.2-.8.100-1.600.7-2.200z" fill="currentColor"/></svg>';
const BED = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19v-6.500a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V19M3 16h18M5.500 10.500V7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v3.500M9 10.500V9h6v1.500"/></svg>';
const MENU = [['../#rooms', 'Rooms'], ['../near/', 'Near your school'], ['../areas/', 'Areas'], ['../guides/', 'Guides'], ['../blog/', 'Blog']];
const links = dir => MENU.map(([u, n]) => `<a href="${u}"${u === `../${dir}/` ? ' aria-current="true"' : ''}>${n}</a>`).join('');
const header = dir => `<a class="skip" href="#main">Skip to the text</a>\n<header class="top"><a class="br" href="../"><img src="../calgary-rooms.svg?v=2" alt="Calgary Rooms" width="170" height="40"></a><nav aria-label="Main">${links(dir)}</nav><a class="b p" href="../#tour" title="Book a tour">${TOUR}<span>Book a tour</span></a><button class="mnu" type="button" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>`;
const SCHOOLS = [['university-of-calgary', 'UCalgary'], ['mount-royal-university', 'MRU'], ['sait', 'SAIT'], ['alberta-university-of-the-arts', 'AUArts'], ['bow-valley-college', 'Bow Valley'], ['ambrose-university', 'Ambrose'], ['st-marys-university', "St. Mary's"], ['bay-river-college', 'Bay River'], ['abm-college', 'ABM'], ['makami-college', 'MaKami'], ['reeves-college', 'Reeves']];
const side = key => `<aside class="side"><div class="box"><h2>Every room includes</h2><ul class="tk"><li>A private room for one person</li><li>Bed, desk, chair, wardrobe</li><li>Smart TV and bed linens</li><li>Heat, water, electricity, Wi-Fi</li><li>Shared equipped kitchen</li><li>Laundry in the unit or on site</li></ul><a class="b p" href="../#tour">Book a tour</a><a class="b" href="../#rooms">See the rooms</a></div><div class="box"><h2>Near your school</h2><div class="chips">${SCHOOLS.map(([s, n]) => `<a href="../near/${s}"${key === 'near/' + s ? ' aria-current="page"' : ''}>${H(n)}</a>`).join('')}</div></div></aside>`;
const foot = `</main>
<section class="cta"><div class="w"><div><h2>Come and see your room</h2><p>Visit in person, or join a video tour if you are not in Calgary yet. Tell us your move-in date and we will show you what is free.</p></div><div class="ctab"><a class="b p" href="../#tour">Book a tour</a><a class="b wa" href="https://wa.me/15872000601" rel="noopener">${WA}WhatsApp</a></div></div></section>
<footer><div class="w"><div><img src="../calgary-rooms-white.svg?v=2" alt="Calgary Rooms" width="170" height="40" loading="lazy"><p>Furnished private rooms in downtown Calgary and the Chinook area.</p></div>
<nav aria-label="Pages"><h3>Pages</h3>${links('')}</nav>
<nav aria-label="Policies"><h3>Policies</h3><a href="https://www.genesishaven.com/page/privacy-policy" rel="noopener">Privacy policy</a><a href="https://www.genesishaven.com/page/cancellation-policy" rel="noopener">Cancellation policy</a><a href="https://www.genesishaven.com/page/deposit-policy" rel="noopener">Deposit policy</a></nav>
<div class="cn"><h3>Contact</h3><a href="https://wa.me/15872000601" dir="ltr" rel="noopener">WhatsApp +1 (587) 200-0601</a><a href="mailto:booking@genesishaven.com">booking@genesishaven.com</a></div>
<p class="lgl">© ${today.slice(0, 4)} Genesis Haven Inc.</p></div></footer>
<div class="fl"><a class="qw" href="https://wa.me/15872000601" rel="noopener" aria-label="WhatsApp" title="WhatsApp">${WA}</a><a class="qt" href="../#rooms">${BED}<span>Find my room</span></a></div>
<script src="../rooms.js"></script><script src="../${ver('pages.js')}"></script>
</body></html>\n`;
const head = (p, ld) => { const url = URL + p.key.replace(/index$/, ''), full = p.title + ' | Calgary Rooms', img = p.img ? abs(p.img) : URL + 'share.png?v=2';
  return `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${H(full.length > 65 ? p.title : full)}</title>\n<meta name="description" content="${H(p.desc)}">\n<link rel="canonical" href="${url}">\n<meta property="og:site_name" content="Calgary Rooms"><meta property="og:title" content="${H(p.title)}"><meta property="og:description" content="${H(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="${p.made ? 'article' : 'website'}"><meta property="og:image" content="${H(img)}"><meta name="twitter:card" content="summary_large_image">\n`
    + `<link rel="icon" href="../icon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" href="../icon-180.png?v=2"><meta name="theme-color" content="#cfe0ee">\n<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap">\n<link rel="stylesheet" href="../${ver('pages.css')}">\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head><body class="${p.dir}">\n${header(p.dir)}\n<main id="main">\n`; };
const NAMES = {blog: 'Blog', guides: 'Guides', near: 'Near your school', areas: 'Areas'};
const crumbs = (p, end) => `<nav class="w crumbs" aria-label="Breadcrumb"><a href="../">Home</a><span>/</span>${end ? `<a href="../${p.dir}/">${NAMES[p.dir]}</a><span>/</span><span aria-current="page">${H(end)}</span>` : `<span aria-current="page">${NAMES[p.dir]}</span>`}</nav>`;
const trail = (p, end) => ({'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', URL], [NAMES[p.dir], URL + p.dir + '/'], ...(end ? [[end, URL + p.key]] : [])].map(([name, item], i) => ({'@type': 'ListItem', position: i + 1, name, item}))});
const card = (p, tag = 'h3') => `<a class="card" href="../${p.key}"${p.dir === 'blog' ? ` data-c="${H(p.cat)}"` : ''}><img src="${H(size(src(p.img), 500))}" alt="" loading="lazy" decoding="async" width="500" height="281"${safe(p.img)}><div><${tag}>${H(p.h1)}</${tag}><p>${H(p.desc)}</p>${p.dir === 'blog' ? `<span class="meta">${H(p.cat)} · ${mins(p)} min read</span>` : ''}</div></a>`;
const mins = p => Math.max(2, Math.round(words(p.text) / 220));
/* headings get an address, tables a frame of their own that can be moved sideways */
const dress = s => { const used = {}; return s.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, t) => { let id = plain(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'part'; if (used[id] = (used[id] || 0) + 1, used[id] > 1) id += '-' + used[id]; return `<h2 id="${id}">${t}</h2>`; }).replace(/<table[\s\S]*?<\/table>/g, t => `<div class="tb" tabindex="0">${t}</div>`); };
const toc = s => { const h = [...s.matchAll(/<h2 id="([^"]*)">([\s\S]*?)<\/h2>/g)]; return h.length < 4 ? '' : `<details class="toc"><summary>In this article</summary><ol>${h.map(([, i, t]) => `<li><a href="#${i}">${H(plain(t))}</a></li>`).join('')}</ol></details>`; };
const ring = (all, p, n) => { const i = all.indexOf(p), out = []; for (let k = 1; k < all.length && out.length < n; k++) out.push(all[(i + k) % all.length]); return out; };

let made = 0; const write = (f, t, o) => { if (t !== o) { writeFileSync(f, t); made++; } };
const guides = Object.values(pages).filter(p => p.dir === 'guides' && p.key !== 'guides/index');
for (const p of Object.values(pages)) {
  if (p.key.endsWith('/index')) continue;
  const url = URL + p.key, text = dress(p.text); let ld, rel;
  if (p.dir === 'blog') {
    const org = {'@type': 'Organization', name: 'Calgary Rooms', url: URL};
    ld = [trail(p, p.h1), {'@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.h1, description: p.desc, image: abs(p.img), datePublished: p.made, dateModified: p.mod, inLanguage: 'en-CA', articleSection: p.cat, author: org, publisher: {...org, logo: {'@type': 'ImageObject', url: URL + 'icon-512.png'}}, mainEntityOfPage: url}];
    // in turn, so that every article and every guide gets links from others
    const on = blog.filter(x => x === p || !over(x)), same = on.filter(x => x.cat === p.cat), more = ring(same, p, 3); rel = [...more, ...ring(on, p, 9).filter(x => !more.includes(x)).slice(0, 3 - more.length), guides[blog.indexOf(p) % guides.length]];
  } else {
    ld = [trail(p, p.h1)];
    const own = Object.values(pages).filter(x => x.dir === p.dir && !x.key.endsWith('/index')), keep = p.rel.filter(k => pages[k] && k !== p.key).slice(0, 2).map(k => pages[k]);
    rel = [...keep, ...ring(own, p, 6).filter(x => !keep.includes(x)).slice(0, 4 - keep.length)];
  }
  const faq = [...p.text.matchAll(/<details><summary>([\s\S]*?)<\/summary><div>([\s\S]*?)<\/div><\/details>/g)].map(m => [plain(m[1]), plain(m[2])]);
  if (faq.length) ld.push({'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, t]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: t}}))});
  const note = p.until ? `<p class="tip past" data-until="${p.until}"${over(p) ? '' : ' hidden'}>The dates on this page have passed. See <a href="../blog/calgary-festivals-year-round">festivals through the year</a> and <a href="../blog/free-things-to-do-calgary">free things to do in Calgary</a>.</p>` : '';
  const sources = p.sources ? `<p class="meta src">Sources: ${p.sources.map(([n, u]) => `<a href="${H(u)}" rel="noopener">${H(n)}</a>`).join(', ')}. Checked ${nice(p.made)}. Prices and rules can change.</p>` : '';
  const page = head(p, ld) + crumbs(p, p.h1)
    + `\n<div class="w intro"><div><h1>${H(p.h1)}</h1>${p.lead ? `<p class="lead">${p.lead}</p>` : ''}${p.dir === 'blog' ? `<p class="meta" data-cat="${H(p.cat)}"><a href="../blog/?c=${encodeURIComponent(p.cat)}">${H(p.cat)}</a> · ${mins(p)} min read · Updated ${nice(p.mod)}</p>` : `<div class="ctab"><a class="b p" href="../#tour">Book a tour</a><a class="b" href="../#rooms">See the rooms</a></div>`}</div><figure><img class="hero" src="${H(src(p.img))}"${set(p.img)}${safe(p.img)} alt="${H(p.alt)}" width="1200" height="675" fetchpriority="high">${p.credit ? `<figcaption><p class="credit">${p.credit}</p></figcaption>` : ''}</figure></div>\n`
    + `<div class="w layout"><article class="prose">${note}${p.dir === 'blog' ? toc(text) : ''}<!--t ${mark(p.text)}-->${text}<!--/t-->${sources}</article>${side(p.key)}</div>\n`
    + (p.dir === 'blog' ? `<section class="w rw" data-max="4"><h2>Furnished rooms in Calgary</h2><div class="rwg"></div><p class="note">Every room is private and for one person. <a href="../#rooms">See every room</a></p></section>\n` : '')
    + `<section class="w related"><h2>${p.dir === 'blog' ? 'Read next' : 'Also useful'}</h2><div class="grid">${rel.map(x => card(x)).join('')}</div></section>\n` + foot;
  write(p.key + '.html', page, p.old);
}

/* the lists */
for (const dir of ['areas', 'near', 'guides', 'blog']) {
  const p = pages[dir + '/index'], all = dir === 'blog' ? blog : Object.values(pages).filter(x => x.dir === dir && x !== p), ORDER = {near: SCHOOLS.map(s => 'near/' + s[0]), areas: ['downtown-calgary', 'chinook-area', 'near-17th-avenue', 'near-ctrain', 'near-chinook-centre', 'near-downtown-offices'].map(s => 'areas/' + s)}[dir];
  if (ORDER) all.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  p.img = '';
  const ld = [trail(p), {'@context': 'https://schema.org', '@type': 'ItemList', name: p.h1, itemListElement: all.map((x, i) => ({'@type': 'ListItem', position: i + 1, name: x.h1, url: URL + x.key}))}];
  const bar = dir === 'blog' ? `<div class="find" role="search" hidden><label><span class="vh">Search the articles</span><input type="search" placeholder="Search the articles" autocomplete="off"></label><div class="chips" role="group" aria-label="Topics"><button type="button" aria-pressed="true" data-c="">All</button>${CATS.filter(c => blog.some(x => x.cat === c)).map(c => `<button type="button" aria-pressed="false" data-c="${H(c)}">${H(c)}</button>`).join('')}</div></div>` : '';
  const table = dir === 'near' ? `<div class="w"><div class="sch">${p.table}</div><p class="note">Typical door-to-door estimates by public transit. Check the Calgary Transit trip planner for your exact trip.</p></div>` : ''; // near: the table names every school, no cards below it
  write(dir + '/index.html', head(p, ld) + crumbs(p) + `\n<div class="w intro one"><div><h1>${H(p.h1)}</h1><p class="lead">${p.lead}</p></div></div>\n${table}<div class="w">${bar}${dir === 'near' ? '' : `<div class="grid${dir === 'blog' ? ' all' : ''}">${all.map(x => card(x, 'h2')).join('')}</div>`}${dir === 'blog' ? '<p class="none" hidden>Nothing found. Try another word, or <a href="https://wa.me/15872000601" rel="noopener">ask us on WhatsApp</a>.</p><p class="more" hidden><button type="button" class="b">Show more articles</button></p>' : ''}</div>\n` + foot, p.old);
}

/* sitemap: an article carries the day of its last change, another page the day its own text last changed */
const was = Object.fromEntries([...read('sitemap-pages.xml').matchAll(/<loc>([^<]*)<\/loc>(?:<lastmod>([^<]*))?/g)].map(m => [m[1], m[2]]));
const newest = blog.map(p => p.mod).sort().at(-1);
const row = p => { const u = URL + p.key.replace(/index$/, ''); return `<url><loc>${u}</loc><lastmod>${p.key === 'blog/index' ? newest : p.dir === 'blog' ? p.mod : (!p.edited && was[u]) || today}</lastmod></url>`; };
write('sitemap-pages.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + Object.values(pages).sort((a, b) => a.key.localeCompare(b.key)).map(row).join('\n') + '\n</urlset>\n', read('sitemap-pages.xml'));
console.log(`${list.length} articles, ${fresh.length} new, ${made} files written`);
