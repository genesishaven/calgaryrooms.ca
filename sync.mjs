// Copies the Calgary rooms on genesishaven.com into rooms.js, and its questions and contact details into site.js.
// Runs by itself every hour (see .github/workflows/sync.yml).
import {execSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync} from 'node:fs';

const BASE = 'https://www.genesishaven.com';

// Never shown on the public sites (owner, Dec 27, 2026): rooms that our staff offer in person only.
export const HIDDEN = ["smart-loyal-calgary", "smart-haven-calgary-3", "compact-haven-downtown-calgary", "grande-haven-compact-haven-calgary", "compact-haven-calgary-8", "compact-haven-calgary-9"];

export function parse(html) {
  const text = s => s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const parts = html.split(/<div[^>]*class="[^"]*place-content[^"]*"[^>]*>/);
  const rooms = [];
  for (let i = 1; i < parts.length; i++) {
    const link = parts[i].match(/<h3[^>]*>[\s\S]*?href="[^"]*?\/space\/([a-z0-9-]+)[^"]*"[^>]*>([\s\S]*?)<\/a>/);
    if (!link || HIDDEN.includes(link[1])) continue;
    const body = text(parts[i]);
    const prices = [...body.split('/week')[0].matchAll(/\$\s*([\d,]+)/g)];
    const place = text(parts[i].split('</h3>')[1] || '').match(/([A-Z][A-Za-z .']*?) - (Calgary|Edmonton|Vancouver)\b/);
    if (!prices.length || !place || place[2] !== 'Calgary') continue;
    const before = parts[i - 1].split('/week').pop();
    const date = (text(before) + ' ' + body.split('/week')[0]).match(/Available\s+By:?\s*(\d{4}-\d{2}-\d{2})/i);
    const title = text(link[2]);
    let kind = /studio/i.test(title) ? 'T' : /master/i.test(title) ? 'M' : /compact/i.test(title) ? 'C' : /smart/i.test(title) ? 'S' : 'G';
    if (/balcony/i.test(title)) kind += 'b';
    if (/^\s*B\s*-/i.test(title)) kind += 'u';
    const area = place[1].trim();
    const photo = before.match(/\/uploads\/[\w\/.-]+\.(?:webp|jpe?g|png)/i); // the card's picture comes just before its text
    rooms.push([kind, area, +prices.at(-1)[1].replace(/,/g, ''), date ? date[1] : '', link[1], photo ? photo[0] : '']);
  }
  return rooms;
}

const decode = s => s
  .replace(/<[^>]*data-cfemail="([0-9a-f]+)"[^>]*>[\s\S]*?<\/(?:a|span)>/g, (_, h) => mail(h))
  .replace(/<[^>]*>/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&[lr]squo;/g, "'").replace(/&[lr]dquo;/g, '"').replace(/&ndash;/g, '-').replace(/&mdash;/g, ', ').replace(/&hellip;/g, '...')
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ +([.,;:!?])/g, '$1').trim();
function mail(h) { let o = ''; const k = parseInt(h.slice(0, 2), 16); for (let i = 2; i < h.length; i += 2) o += String.fromCharCode(parseInt(h.substr(i, 2), 16) ^ k); return o; }

// Questions: [question, [['p' or 'li', text], ...]]
export function parseFaq(html) {
  return html.split(/<div[^>]*class="[^"]*card-header[^"]*"[^>]*>/).slice(1).map(part => {
    const q = part.match(/<button[^>]*>([\s\S]*?)<\/button>/), a = part.match(/<div[^>]*class="[^"]*card-body[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    if (!q || !a) return null;
    const lines = a[1].replace(/<li[^>]*>/g, '\u0001<i>').replace(/<\/(?:p|li|ul|ol|h\d)>|<br[^>]*>/g, '\u0002')
      .split(/\u0002|(?=\u0001)/).map(x => [x.includes('\u0001') ? 'li' : 'p', decode(x.replace(/\u0001/g, ''))]).filter(x => x[1]);
    return lines.length && !/still have questions/i.test(q[1]) ? [decode(q[1]), lines] : null; // the page has its own contact section
  }).filter(Boolean);
}

export function parseContact(html) {
  const phone = decode(html).match(/\+1\s*\(\d{3}\)\s*\d{3}-\d{4}/);
  const mails = [...html.matchAll(/data-cfemail="([0-9a-f]+)"/g)].map(m => mail(m[1])).concat(html.match(/[\w.]+@genesishaven\.com/g) || []);
  return {phone: phone && phone[0], email: mails.find(m => /^[\w.]+@genesishaven\.com$/.test(m))};
}

const get = async (path, from) => {
  // The days of a room are only given to the page of that room
  const res = await fetch(BASE + path, {headers: {'User-Agent': 'CalgaryRooms-sync', ...(from ? {Referer: BASE + from} : {})}});
  if (!res.ok) throw new Error(`genesishaven.com answered ${res.status} for ${path}`);
  return res.text();
};
const readSite = () => { try { return JSON.parse(readFileSync('site.js', 'utf8').match(/const SITE=([\s\S]*);\s*$/)[1]); } catch { return {faq: []}; } };

const own = s => s.replace(/semi-private space separated by a bookshelf or partition/gi, 'private room with a smart bookshelf division').replace(/semi-private/gi, 'private').replace(/Select units offer ensuite master bedrooms with private bathrooms[^.]*\./gi, 'Master bedrooms have a private toilet; the shower is shared.').replace(/10 business days/gi, '10 days').replace(/Guarantor/g, 'Co-signer').replace(/guarantor/g, 'co-signer');
// Answers the owner decided here (Dec 31, 2026): these stand on this site whatever genesishaven.com says. A changed sentence needs its translations in lang.js.
const OURS = [
  [/^How do I reserve a room/i, 'How do I reserve a room?', [['p', 'Four simple steps:'], ['li', 'Pick a room and tell us your dates'], ['li', 'Take a tour if you like, in person or by video'], ['li', 'Send your documents and sign the lease'], ['li', 'Pay the deposit and the one-time service fee'], ['p', 'Want to secure the room first? You may pay the deposit right away. This is optional. Rooms go first come, first served, and the service fee is not refundable.']]],
  [/^Do you require verification/i, 'Do you require verification?', [['p', 'Yes. Before you sign the lease, we ask for:'], ['li', 'Government-issued photo ID'], ['li', 'Proof of enrollment or employment'], ['li', 'Canadian address (if available)'], ['li', 'Co-signer information (if applicable)'], ['p', 'This helps ensure a safe and trustworthy co-living environment.']]],
  [/^What.s included in the rent/i, 'What’s included in the rent?', [['p', 'Your rent at Genesis Haven covers:'], ['li', 'Fully furnished private bedroom'], ['li', 'High-speed Wi-Fi'], ['li', 'Utilities (heat, water, electricity, internet)'], ['li', 'Smart TV, desk, chair, wardrobe'], ['li', 'Weekly common area cleaning (select locations)'], ['p', 'There are no hidden fees: utilities, Wi-Fi and furniture are part of the rent. You pay the refundable deposit and the one-time service fee once.']]],
  [/^What is the payment cycle/i, 'What is the payment cycle?', [['p', 'Prices are per week. You pay every 4 weeks or monthly, as agreed in your booking, and you see every payment date before you sign. Rent is not pro-rated, so please choose a start date that matches your move-in.']]],
  [/^Can I (tour|see the room)/i, 'Can I see the room before booking?', [['p', 'Yes. Visit in person, or join a video tour if you are not in Calgary yet. Send us a request on this page and we agree on a time.']]],
  [/^What.s in my room/i, 'What’s in my room?', [['p', 'All rooms include:'], ['li', 'Bed with mattress'], ['li', 'Study desk and chair'], ['li', 'Closet or wardrobe'], ['li', 'Smart TV'], ['li', 'Linens'], ['li', 'Study lamp'], ['li', 'Side table lamp'], ['li', 'Rug/carpet'], ['li', 'Side table'], ['p', 'Towels are not included, so please bring your own.']]],
  [/^Are units mixed/i, 'Are units mixed-gender?', [['p', 'We have female-only and mixed apartments, depending on availability. Please tell us what you prefer when you book, and we do our best to match it.']]],
  [/^How many roommates/i, 'How many roommates will I have?', [['p', 'Most apartments house 2 to 4 residents. The exact number depends on the apartment.']]],
  [/^Can I extend my stay/i, 'Can I extend my stay?', [['p', 'Yes. Please tell us at least two months before your end date. An extension is for at least 3 months and depends on availability.']]],
  [/^Do I have my own (bath|wash)room/i, 'Do I have my own washroom?', [['p', 'Unless otherwise noted in the listing, washrooms are shared with 1–2 other roommates. Master bedrooms have a private toilet; the shower is shared.']]],
];
const ours = faq => faq.map(([q, l]) => { const x = OURS.find(([re]) => re.test(q)); return x ? [x[1], x[2]] : [q, l]; });
const writeSite = next => writeFileSync('site.js', '// Written by sync.mjs from genesishaven.com (questions and contact pages). Change them there, not here.\nconst SITE=' + JSON.stringify(next, null, 1) + ';\n');
async function site() {
  const old = readSite(), problems = [];
  const next = {phone: old.phone, email: old.email, faq: old.faq};
  try {
    const c = parseContact(await get('/contact'));
    if (!c.phone || !c.email) throw new Error('Phone or email not found on the contact page');
    Object.assign(next, c);
  } catch (e) { problems.push(e.message); }
  try {
    const faq = parseFaq(await get('/page/faq'));
    if (faq.length < 5 || faq.length < old.faq.length / 2) throw new Error(`Only ${faq.length} questions found, keeping the current ones`);
    // On this site every room is described as private, with a smart bookshelf division where there is one.
    next.faq = faq.map(([q, l]) => [own(q), l.map(([k, s]) => [k, own(s)])]);
  } catch (e) { problems.push(e.message); }
  next.faq = ours(next.faq);
  console.log(`${next.faq.length} questions, ${next.phone}, ${next.email}`);
  writeSite(next);
  return problems;
}

// Pictures of Calgary and the women's section. Free to use under the Unsplash licence. Fetched once, then kept in photos/.
const PICTURES = {
  'hero': ['1556475163-278eb3f49b1a', 1800, 900], 'hero-small': ['1556475163-278eb3f49b1a', 900, 480],
  'downtown': ['1694793179193-1be68f8f5516', 1000, 563], 'chinook': ['1791904838513-ff53f1ab350e', 1000, 563],
  'bridge': ['1668393619335-0d4740f4b775', 1000, 625], 'women': ['1611432580340-af48bd7549ed', 900, 675],
};
let sharp;
async function picture(url, file, width, height) {
  const res = await fetch(url, {headers: {'User-Agent': 'CalgaryRooms-sync'}});
  if (!res.ok || !/^image\//.test(res.headers.get('content-type') || '')) throw new Error(`Picture not available (${res.status}): ${url}`);
  if (!sharp) {
    execSync('npm install --prefix /tmp/sharp --no-audit --no-fund sharp@0.34', {stdio: 'ignore'});
    sharp = (await import('/tmp/sharp/node_modules/sharp/lib/index.js')).default;
  }
  const data = Buffer.from(await res.arrayBuffer());
  // Some listings carry our logo on white instead of a photo of the room.
  const px = await sharp(data).flatten({background: '#fff'}).resize(40, 40, {fit: 'fill'}).removeAlpha().raw().toBuffer();
  let white = 0; for (let i = 0; i < px.length; i += 3) if (px[i] > 246 && px[i + 1] > 246 && px[i + 2] > 246) white++;
  if (white > px.length / 3 * 0.35) return false;
  writeFileSync(file, await sharp(data).rotate().resize(width, height, {fit: 'cover'}).webp({quality: 76}).toBuffer());
  return true;
}
const OLD_LOGO = 'photos/room-835c';
async function pictures(list) {
  const problems = [];
  mkdirSync('photos', {recursive: true});
  for (const f of readdirSync('photos')) if (('photos/' + f).startsWith(OLD_LOGO)) unlinkSync('photos/' + f); // saved before logos were recognised
  for (const [name, [id, w, h]] of Object.entries(PICTURES)) {
    const file = `photos/${name}.webp`;
    if (!existsSync(file)) try { await picture(`https://images.unsplash.com/photo-${id}?w=2000&q=85&fm=jpg`, file, w, h); } catch (e) { problems.push(e.message); }
  }
  for (const [name, file] of Object.entries(CHINOOK)) if (!existsSync(`gallery/${name}.webp`)) try { await picture(`${BASE}/uploads/0000/7/2025/07/${file.includes('/') ? file : '13/' + file}.webp`, `gallery/${name}.webp`, 720, 480); } catch (e) { problems.push(e.message); }
  const used = new Set(Object.keys(PICTURES).map(n => n + '.webp'));
  // One photo on several room types is a stand-in, so only the simplest type keeps it: a shared space must not pass for a private room.
  const rank = r => 'CSTGM'.indexOf(r[0][0]), low = {};
  for (const r of list) if (r[5]) low[r[5]] = Math.min(low[r[5]] ?? 9, rank(r));
  for (const r of list) if (r[5] && rank(r) > low[r[5]]) r[5] = '';
  const logos = new Set(existsSync('photos/not-photos.json') ? JSON.parse(readFileSync('photos/not-photos.json', 'utf8')) : []);
  for (const r of list) {
    if (!r[5]) continue;
    if (logos.has(r[5])) { r[5] = ''; continue; }
    const name = 'room-' + createHash('sha1').update(r[5]).digest('hex').slice(0, 10) + '.webp';
    if (!existsSync('photos/' + name)) try { if (!await picture(BASE + r[5], 'photos/' + name, 720, 480)) { logos.add(r[5]); r[5] = ''; continue; } } catch (e) { console.log(e.message); r[5] = ''; continue; }
    used.add(name); r[5] = name;
  }
  writeFileSync('photos/not-photos.json', JSON.stringify([...logos], null, 1) + '\n'); used.add('not-photos.json');
  for (const f of readdirSync('photos')) if (!used.has(f)) unlinkSync('photos/' + f);
  console.log(`${list.filter(r => r[5]).length} of ${list.length} rooms have a photo, ${used.size} files`);
  return problems;
}

// When each room is really free, from its own booking calendar on genesishaven.com. The list there only shows dates up to 6 months away.
// A room is free from the day the tenant leaves. A gap shorter than 4 weeks before the next tenant does not count as free. Those gaps go to the admin panel only, encrypted.
const day = d => d.toLocaleDateString('en-CA', {timeZone: 'America/Edmonton'}), plus = n => day(new Date(Date.now() + n * 864e5));
export function firstFree(days, need = 28) {
  let start = '', n = 0, last = '';
  for (const d of days) { if (+d.active) { if (!n++) start = last || d.start; } else { if (n >= need) return start; n = 0; } last = d.start; }
  return n >= need ? start : '';
}
// Calgary Stampede, first and last night.
const STAMPEDE = [['2027-07-09', '2027-07-18'], ['2028-07-07', '2028-07-16'], ['2029-07-06', '2029-07-15']];
const next = d => { const x = new Date(d + 'T12:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
export function spans(days, st, least = 2, most = 27) {
  const gaps = [], free = []; let from = '', last = '';
  for (const d of days) { if (+d.active) { if (!from) from = last || d.start; } else { if (from) free.push([from, d.start, 1]); from = ''; } last = d.start; }
  if (from) free.push([from, next(last), 0]);
  for (const [a, b, end] of free) { const n = Math.round((Date.parse(b) - Date.parse(a)) / 864e5); if (end && n >= least && n <= most) gaps.push([a, b]); }
  return {gaps, st: st.flatMap(([a, z]) => free.map(([f, e]) => [f > a ? f : a, e < next(z) ? e : next(z)]).filter(([f, e]) => f < e))};
}
// For the owners only: sealed with the panel's public key, so nobody can read it from this public repository.
async function seal(data) {
  const jwk = await (await fetch('https://calgaryrooms-admin.samuk-oguz.workers.dev/key')).json(), c = crypto.subtle, b = x => Buffer.from(x).toString('base64');
  const pub = await c.importKey('jwk', jwk, {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['wrapKey']), key = await c.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt']), iv = crypto.getRandomValues(new Uint8Array(12));
  return JSON.stringify([b(await c.wrapKey('raw', key, pub, 'RSA-OAEP')), b(iv), b(await c.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(JSON.stringify(data).padEnd(20000))))]) + '\n';
}
async function calendar(list, was) {
  const file = 'ids.json', ids = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, today = day(new Date()), queue = [...list];
  let bad = 0; const inner = [], st = STAMPEDE.filter(s => s[1] >= today && s[0] <= plus(365));
  const load = async (id, a, b, slug) => {
    const j = JSON.parse(await get(`/user/space/availability/loadDates?id=${id}&start=${a}&end=${b}&for_single=1`, '/space/' + slug));
    if (!Array.isArray(j) || j.length < 28 || !j[0].start) throw new Error('No calendar for room ' + id);
    return j;
  };
  const work = async () => { while (queue.length) {
    const r = queue.shift(), slug = r[4];
    try {
      if (!ids[slug]) {
        const html = await get('/space/' + slug), m = html.match(/bravo_booking_data\s*=\s*\{"id":(\d+)/) || html.match(/service_id"?\s*(?:value="|:)\s*"?(\d+)/) || html.match(/"id":(\d+)/);
        if (!m) throw new Error('No room number on /space/' + slug);
        ids[slug] = +m[1];
      }
      let days = await load(ids[slug], today, plus(365), slug), free = firstFree(days);
      inner.push({slug, ...spans(days, st)});
      if (!free) free = firstFree(days.concat(await load(ids[slug], plus(366), plus(800), slug)));
      // A room that is free today keeps the day it became free, so the file does not change every day.
      r[3] = free && free <= today && was[slug] && was[slug] <= today ? was[slug] : free;
    } catch (e) { bad++; console.log(e.message); r[3] = r[3] || was[slug] || ''; }
  } };
  await Promise.all([work(), work(), work()]);
  writeFileSync(file, JSON.stringify(Object.fromEntries(list.filter(r => ids[r[4]]).map(r => [r[4], ids[r[4]]])), null, 1) + '\n');
  // Read by genesishaven.com too, for the badges on its room cards.
  // The sealed file looks different every time, so it is renewed every 6 hours or when a date changed.
  if (inner.length && (!existsSync('panel-data.txt') || new Date().getUTCHours() % 6 === 0 || process.env.GITHUB_EVENT_NAME === 'workflow_dispatch' || list.some(r => was[r[4]] !== r[3]))) try { writeFileSync('panel-data.txt', await seal({at: Date.now(), rooms: inner, bad, stampede: st})); } catch (e) { console.log('Panel data not written: ' + e.message); }
  writeFileSync('availability.json', JSON.stringify(Object.fromEntries(list.map(r => [r[4], r[3]])), null, 1) + '\n');
  console.log(`${list.filter(r => r[3] && r[3] <= today).length} rooms free today, ${bad} calendars not read`);
  return bad > list.length / 4 ? [`${bad} room calendars could not be read`] : [];
}

// Visitors choose a room TYPE, our team arranges the room (owner, Dec 28, 2026). Nothing on the site says how many rooms there are.
// Smallest to largest: name, line of the page, and photos that were looked through one by one: a bed and a window with daylight, each photo with one type only (owner, Dec 30, 2026: nothing that looks like a room without a window; the room with the moon poster is a Smart with balcony).
const TYPES = {
  'compact-haven': ['C', ['c-d4', 'c-d5', 'c-d3', 'c-d2']], 'compact-haven-with-balcony': ['Cb', ['cb-d1']],
  'smart-haven': ['S', ['s-d3', 's-d2']], 'smart-haven-with-balcony': ['Sb', ['sb-d5', 'sb-d2', 'sb-d1', 'sb-d3', 'sb-d4', 'sb-d6']],
  'grande-haven': ['G', ['g-d9', 'g-d5']], 'grande-haven-with-balcony': ['Gb', ['gb-d1', 'gb-d2']],
  'master-bedroom-private-washroom': ['M', ['m-d1', 'm-d3']], 'studio': ['T', []],
  'smart-haven-chinook': ['S', ['s-c1', 's-c2', 's-c3'], 'Chinook area'], 'grande-haven-chinook': ['G', ['g-c4', 'g-c5', 'g-c6', 'g-c7', 'g-c8'], 'Chinook area'],
};
const AREAS = {Beltline: 'Downtown', Haysboro: 'Chinook area'};
// Photos of the main floor in the Chinook area, copied once from genesishaven.com
const CHINOOK = {'s-c1': '14/img-3660-medium', 's-c2': '14/img-3654-medium', 's-c3': 'img-1029-medium', 'g-c4': 'img-1013-medium', 'g-c5': 'img-1032', 'g-c6': 'img-1041-medium', 'g-c7': 'img-3165-medium', 'g-c8': 'img-3477-medium'};
// rows: every single room. changes: what the owners set for single rooms in the admin panel.
export function byType(rows, changes = {}) {
  const live = rows.filter(r => !changes[r[4]]?.hide).map(r => { const x = changes[r[4]] || {}; return {kind: r[0], area: AREAS[r[1]] || r[1], price: +x.price || r[2], date: x.date === undefined ? r[3] : x.date, photos: x.photos || [], top: x.top ? 1 : 0}; });
  return Object.entries(TYPES).map(([slug, [kind, im, area = 'Downtown']]) => {
    const l = live.filter(r => r.kind === kind && r.area === area); if (!l.length) return null; // a "B -" room (kind ends in u) is sent to people by our staff only
    const all = [...new Set([...l.flatMap(r => r.photos), ...im.map(n => `gallery/${n}.webp`).filter(f => existsSync(f))])].slice(0, 8);
    return [kind, area, Math.min(...l.map(r => r.price)), l.map(r => r.date).filter(Boolean).sort()[0] || '', slug, '', all, Math.max(...l.map(r => r.top))];
  }).filter(Boolean);
}
async function writeRooms(rows) {
  let changes = {};
  try { changes = (await (await fetch('https://calgaryrooms-admin.samuk-oguz.workers.dev/site')).json()).rooms || {}; } catch (e) { console.log('Panel not read: ' + e.message); }
  const types = byType(rows, changes);
  if (types.length < 4) throw new Error('Too few room types, keeping the current list');
  const out = (note, l) => note + 'const ROOMS=[\n' + l.map(r => JSON.stringify(r)).join(',\n') + '\n];\n';
  writeFileSync('rooms.js', out('// Written by sync.mjs. Room types, never single rooms.\n// [kind, area, lowest price per week, first free date, type, "", photos, featured]\n', types));
  mkdirSync('.github/state', {recursive: true}); // not part of the website: only for this script and the admin panel
  writeFileSync('.github/state/rooms.js', out('// Every single room, copied from genesishaven.com. Read by sync.mjs and by the admin panel.\n', rows));
  // The "Find my room" tab on today's genesishaven.com keeps its own price list until that site is renewed.
  const tab = new Map(); for (const [k, a0, p, d] of rows) { if (k.includes('u')) continue; /* opens with a private link only, so its price is never shown */ const a = a0 === 'Beltline' ? 'Downtown' : a0, x = [k, a, p].join('|'), o = tab.get(x); if (!o || (d && (!o[3] || d < o[3]))) tab.set(x, [k, a, p, d]); }
  writeFileSync('tab.js', out('// Prices for the "Find my room" tab on genesishaven.com.\n', [...tab.values()]));
}

// Kitchen, washroom and gym photos, shown after the room's own photos for every room of the apartment.
const SHARED = {'chelsea-1509': ['grande-haven-calgary-20', 'grande-haven-calgary-21', 'smart-haven-with-balcony-calgary-7', 'compact-haven-calgary-9']};
async function rooms() {
  const seen = new Map();
  for (let page = 1; page <= 40; page++) {
    const fresh = parse(await get(`/space?page=${page}`)).filter(r => !seen.has(r[4]));
    if (!fresh.length) break;
    fresh.forEach(r => seen.set(r[4], r));
  }
  const found = [...seen.values()];
  const LIST = '.github/state/rooms.js', old = existsSync(LIST) ? readFileSync(LIST, 'utf8') : '';
  const had = (old.match(/^\[/gm) || []).length;
  console.log(`Found ${found.length} rooms, the site had ${had}`);
  // A broken or half-loaded page must never empty the site.
  if (found.length < 5 || found.length < had / 2) throw new Error('Too few rooms found, keeping the current list');
  const was = existsSync('availability.json') ? JSON.parse(readFileSync('availability.json', 'utf8')) : {};
  // Rooms with their own photos in rooms/ use those, not the ones on genesishaven.com.
  const mine = existsSync('rooms') ? readdirSync('rooms') : [];
  for (const r of found) { r[6] = mine.filter(f => f.replace(/-\d+\.webp$/, '') === r[4] && /-\d+\.webp$/.test(f)).sort((a, b) => a.localeCompare(b, 'en', {numeric: true})).map(f => 'rooms/' + f); if (r[6].length) for (const [suite, slugs] of Object.entries(SHARED)) if (slugs.includes(r[4])) r[6].push(...mine.filter(f => f.startsWith(suite + '-shared-')).sort().map(f => 'rooms/' + f)); r[7] = 0; if (r[6].length) r[5] = ''; }
  for (const r of found) r[5] = '';
  const problems = await pictures(found);
  for (const r of found) if (r[6].length) r[5] = '../' + r[6][0];
  problems.push(...await calendar(found, was));
  await writeRooms(found);
  return problems;
}
// One address per language, so Google can show the right one: calgaryrooms.ca/fr/, /ru/ and so on.
const PAGES = {
  fr: ['Chambres à louer à Calgary | Calgary Rooms', "Chambres meublées à louer dans des emplacements de choix à Calgary. Services publics et Wi-Fi compris. Réservez une visite."],
  es: ['Habitaciones en alquiler en Calgary | Calgary Rooms', 'Habitaciones amuebladas en ubicaciones privilegiadas de Calgary. Servicios y wifi incluidos. Reserva una visita.'],
  zh: ['卡尔加里房间出租 | Calgary Rooms', '卡尔加里黄金地段带家具房间出租，含水电和无线网络。预约看房。'],
  ar: ['غرف للإيجار في كالغاري | Calgary Rooms', 'غرف مفروشة للإيجار في مواقع مميزة في كالغاري، تشمل الخدمات والواي فاي. احجز جولة.'],
  ru: ['Аренда комнат в Калгари | Calgary Rooms', 'Меблированные комнаты в аренду в отличных местах Калгари. Коммунальные услуги и Wi-Fi включены. Запишитесь на просмотр.'],
  uk: ['Оренда кімнат у Калгарі | Calgary Rooms', 'Мебльовані кімнати в оренду у чудових місцях Калгарі. Комунальні послуги та Wi-Fi включено. Запишіться на перегляд.'],
};
// The texts a manager can change in the admin panel, with today's wording in every language.
function texts() {
  const dict = new Function(readFileSync('lang.js', 'utf8') + ';return DICT')(), langs = ['fr', 'es', 'zh', 'ar', 'ru', 'uk'];
  const list = [...readFileSync('index.html', 'utf8').matchAll(/ data-t="([a-z]\d+)"[^>]*>([^<]+)</g)].map(([, id, en]) => { en = decode(en); return {id, en, ...Object.fromEntries(langs.map((l, i) => [l, dict[en]?.[i] || '']))}; });
  writeFileSync('texts.json', JSON.stringify(list) + '\n');
}
// Search engines and AI assistants often read the page without running its scripts. So the rooms, prices and answers are also written into the page itself.
// The page's own script replaces these two lists as soon as it runs.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function plain() {
  const list = new Function(readFileSync('rooms.js', 'utf8') + ';return ROOMS')(), today = day(new Date());
  return list.map(([k, area, price, date, slug, , photos]) => ({k, area, price, date, slug, photo: (photos || [])[0] || ''})).map(g => ({...g,
    name: ({C: 'Compact Haven', S: 'Smart Haven', G: 'Grande Haven', M: 'Master Bedroom With A Private Washroom', T: 'Studio'})[g.k[0]] + (g.k.includes('b') ? ' With Balcony' : ''),
    line: ({C: 'Private room with a twin bed', S: 'Private room with a double bed', G: 'Private room with a double bed', M: 'Private room with your own toilet, shared shower', T: 'Studio with a double bed'})[g.k[0]],
    when: !g.date ? 'Ask us for the date' : g.date <= today ? 'Available now' : 'Available by ' + g.date}));
}
const free = r => r.when + '.';
// The same cards as the page's own script draws (same sizes and words), so nothing jumps when the script takes over. up = way to the top folder.
const WORDS = () => { const d = new Function(readFileSync('lang.js', 'utf8') + ';return DICT')(), n = ['fr', 'es', 'zh', 'ar', 'ru', 'uk']; return l => s => l === 'en' ? s : d[s]?.[n.indexOf(l)] || s; };
const LINE = {C: 'Private: twin bed, desk, smart TV', S: 'Private: double bed, desk, TV', G: 'Private: double bed, desk, TV', M: 'Private toilet, desk, wardrobe, TV', T: 'Double bed, TV, desk'};
function lists(page, l, t, up) {
  // The size of the photos is worked out as soon as the cards are there (the page's own fit()), not only when every script has arrived.
  const fit = (page.match(/\nconst fit=\(\)=>\{[\s\S]*?put\(s\?110:150,0\)\};/) || [''])[0], early = fit && `<script>{const $=i=>document.getElementById(i);${fit}\nfit()}</script>`;
  const today = day(new Date()), nice = d => new Date(d + 'T12:00').toLocaleDateString({en: 'en-CA', fr: 'fr-CA', es: 'es', zh: 'zh-CN', ar: 'ar-u-nu-latn', ru: 'ru', uk: 'uk'}[l], {year: 'numeric', month: 'long', day: 'numeric'});
  const cards = plain().map((r, i) => `<article class="card"><span class="ph"><img src="${esc(/^https?:/.test(r.photo) || !r.photo ? r.photo || up + 'gallery/g-d5.webp' : up + r.photo)}" alt="${esc(r.name)}" width="720" height="480"${i > 3 ? ' loading="lazy"' : ''}></span>${r.date ? `<div class="av"><span>${esc(r.date <= today ? t('Available now') : t('Available by') + ' ' + nice(r.date))}</span></div>` : ''}<div class="cb"><h3>${esc(r.name)}</h3><p class="pr"><small>${esc(t('from {p}')).replace('{p}', `</small><bdi dir="ltr">$${r.price}</bdi><small>`)} ${esc(t('a week'))}</small></p><p class="il bd">${esc(t(LINE[r.k[0]]))}</p><p class="il">${esc(t(r.area))}, Calgary</p><p class="il pn">${esc(t(/[CS]/.test(r.k) ? 'For one person, smart bookshelf division' : 'For one person'))}</p><div class="ac"><a class="b p" href="#tour">${esc(t('Book a tour'))}</a></div></div></article>`).join('');
  const quest = readSite().faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(t(q))}</summary><div>${a.map(([k, x]) => k === 'li' ? `<ul><li>${esc(t(x))}</li></ul>` : `<p>${esc(t(x))}</p>`).join('').replace(/<\/ul><ul>/g, '')}</div></details>`).join('');
  for (const [id, html] of [['gr', cards + early], ['fl', quest]]) { const re = new RegExp(`(id="${id}">)(?:<!--s-->[\\s\\S]*?<!--/s-->)?`); if (!re.test(page)) throw new Error('No place for ' + id); page = page.replace(re, (_, a) => `${a}<!--s-->${html}<!--/s-->`); }
  return page;
}
function forRobots(page) {
  const URL = 'https://calgaryrooms.ca/', list = plain(), {faq, phone, email} = readSite(), ans = l => l.map(x => x[1]).join(' ');
  const ld = [{'@context': 'https://schema.org', '@type': 'WebSite', name: 'Calgary Rooms', url: URL, inLanguage: ['en', ...Object.keys(PAGES)]},
    {'@context': 'https://schema.org', '@type': 'ItemList', name: 'Rooms in Calgary', itemListElement: list.map((r, i) => ({'@type': 'ListItem', position: i + 1, item: {'@type': 'Offer', name: `${r.name}, ${r.area}, Calgary`, url: URL + '#' + r.slug, businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut', ...(r.date ? {availabilityStarts: r.date} : {}), priceSpecification: {'@type': 'UnitPriceSpecification', price: r.price, priceCurrency: 'CAD', unitCode: 'WEE'}, itemOffered: {'@type': 'Room', name: r.name, address: {'@type': 'PostalAddress', addressLocality: 'Calgary', addressRegion: 'AB', addressCountry: 'CA'}}}}))},
    {'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: ans(a)}}))}];
  page = lists(page, 'en', WORDS()('en'), '');
  // Phone and email stand in the page itself too, so the links work before the scripts arrive and for readers without them.
  for (const [ids, text, href] of [['cp|a1|f1', phone, 'https://wa.me/' + phone.replace(/\D/g, '')], ['ce|a2|f2', email, 'mailto:' + email]]) page = page.replace(new RegExp(`<a id="(${ids})"([^>]*)>[^<]*</a>`, 'g'), (_, id, rest) => `<a id="${id}"${rest.replace(/ href="[^"]*"/, '')} href="${href}">${id === 'f1' ? 'WhatsApp ' : ''}${esc(text)}</a>`);
  // The id must not be "ld": that is the date field of the tour form, and the form then read its date from here.
  page = page.replace('</head>', () => `<script type="application/ld+json" id="ldj">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`);
  // A short guide for AI assistants, see llmstxt.org
  const pages = dir => (existsSync(dir) ? readdirSync(dir) : []).filter(f => f.endsWith('.html') && f !== 'index.html').map(f => { const h = readFileSync(dir + '/' + f, 'utf8'), g = re => decode((h.match(re) || [])[1] || ''); return /name="robots" content="[^"]*noindex/.test(h) ? '' : `- [${g(/<title>([^<]*)/).replace(/ \| Calgary Rooms$/, '')}](${URL}${dir}/${f.slice(0, -5)}): ${g(/name="description" content="([^"]*)/)}`; }).filter(Boolean).join('\n');
  writeFileSync('llms.txt', `# Calgary Rooms\n\n> ${decode(page.match(/name="description" content="([^"]*)/)[1])}\n\nCalgary Rooms belongs to Genesis Haven Inc. (https://www.genesishaven.com/). Every room is private and for one person. Prices are in Canadian dollars, per week. This file is renewed from the live room list.\n\n- Website: ${URL}\n- WhatsApp (messages only, not a phone line): ${phone}\n- Email: ${email}\n\n## Rooms and prices\n\n${list.map(r => `- ${r.name}, ${r.area}, Calgary: ${r.line.toLowerCase()}, from $${r.price} a week. ${free(r)}`).join('\n')}\n\n## Questions and answers\n\n${faq.map(([q, a]) => `### ${q}\n\n${a.map(([k, x]) => (k === 'li' ? '- ' : '') + x).join('\n')}`).join('\n\n')}\n\n## Areas\n\n${pages('areas')}\n\n## Near your school\n\n${pages('near')}\n\n## Guides\n\n${pages('guides')}\n\n## Blog\n\n${pages('blog')}\n`);
  return page;
}
function languagePages() {
  texts();
  const URL = 'https://calgaryrooms.ca/';
  const alt = ['en', ...Object.keys(PAGES)].map(l => `<link rel="alternate" hreflang="${l}" href="${URL}${l === 'en' ? '' : l + '/'}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${URL}">`;
  let page = readFileSync('index.html', 'utf8').replace(/<script type="application\/ld\+json" id="ldj?">[\s\S]*?<\/script>\n?/, '').replace(/© \d{4}/, '© ' + day(new Date()).slice(0, 4)).replace(/<link rel="alternate" hreflang[^>]*>/g, '').replace(/(<link rel="canonical"[^>]*>)/, '$1' + alt);
  // A number that changes with the file, so visitors never mix an old file with a new page.
  page = page.replace(/src="([\w-]+\.js)(?:\?v=\d+)?"/g, (_, f) => `src="${f}?v=${parseInt(createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 8), 16)}"`);
  // All styles stand in the head, in the same order. In the middle of the page they made the first view jump on a slow connection.
  const at = page.indexOf('</head>'), styles = []; const body = page.slice(at).replace(/<style[^>]*>([\s\S]*?)<\/style>\n?/g, (_, c) => { styles.push(c.trim()); return ''; });
  if (styles.length) page = page.slice(0, at) + `<style>\n${styles.join('\n')}\n</style>\n` + body;
  page = forRobots(page); writeFileSync('index.html', page);
  page = page.replace(/<!--s-->[\s\S]*?<!--\/s-->/g, '').replace(/<script type="application\/ld\+json" id="ldj">[\s\S]*?<\/script>\n?/, '');
  // The words of each language stand in the page itself too, so nobody and no search engine sees English first. data-e keeps the English sentence for the script.
  const dict = new Function(readFileSync('lang.js', 'utf8') + ';return DICT')(), langs = ['fr', 'es', 'zh', 'ar', 'ru', 'uk'];
  const inTongue = l => page.replace(/( data-t(?:="\w+")?)([^>]*)>([^<]+)</g, (all, t, rest, en) => { const w = dict[decode(en)]?.[langs.indexOf(l)]; return w ? `${t} data-e="${esc(decode(en))}"${rest}>${esc(w)}<` : all; });
  for (const [l, [title, text]] of Object.entries(PAGES)) {
    mkdirSync(l, {recursive: true});
    writeFileSync(l + '/index.html', inTongue(l)
      .replace('<html lang="en">', `<html lang="${l}"${l === 'ar' ? ' dir="rtl"' : ''}>`)
      .replace(`<option value="${l}">`, `<option value="${l}" selected>`) // the right language in the list before the scripts arrive
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, '$1' + text)
      .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + title).replace(/(<meta property="og:description" content=")[^"]*/, '$1' + text)
      .replace(/(<link rel="canonical" href=")[^"]*/, `$1${URL}${l}/`).replace(/(<meta property="og:url" content=")[^"]*/, `$1${URL}${l}/`)
      .replace(/(src|href)="([\w-]+\.(?:js|svg|png)(?:\?v=\d+)?)"/g, '$1="../$2"').replace(/(["'])(photos|gallery|images)\//g, '$1../$2/'));
  }
  // Rooms and questions in the language of the page, also for search engines that run no scripts.
  const words = WORDS();
  for (const l of Object.keys(PAGES)) { const t = words(l), {faq} = readSite();
    const ld = {'@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: l, mainEntity: faq.map(([q, a]) => ({'@type': 'Question', name: t(q), acceptedAnswer: {'@type': 'Answer', text: a.map(x => t(x[1])).join(' ')}}))};
    writeFileSync(l + '/index.html', lists(readFileSync(l + '/index.html', 'utf8'), l, t, '../').replace('</head>', () => `<script type="application/ld+json" id="ldj">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`)); }
  writeFileSync('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ['', ...Object.keys(PAGES).map(l => l + '/')].map(p => `<url><loc>${URL}${p}</loc></url>`).join('') + '</urlset>\n');
}

// Tells Bing and the other IndexNow search engines which pages changed. ChatGPT and Copilot search use Bing too.
async function announce(files) {
  const key = '02ba2095ae18d37856d2246968c5a3f0', all = readdirSync('.').filter(f => /^sitemap.*\.xml$/.test(f)).flatMap(f => [...readFileSync(f, 'utf8').matchAll(/<loc>([^<]*)/g)].map(m => m[1]));
  const url = f => 'https://calgaryrooms.ca/' + f.replace(/index\.html$/, '').replace(/\.html$/, ''), list = files.length ? all.filter(u => files.map(url).includes(u)) : all;
  if (!list.length) return console.log('Nothing to announce');
  const res = await fetch('https://api.indexnow.org/indexnow', {method: 'POST', headers: {'Content-Type': 'application/json; charset=utf-8'}, body: JSON.stringify({host: 'calgaryrooms.ca', key, urlList: list})});
  console.log(`IndexNow answered ${res.status} for ${list.length} pages`);
}
if (process.argv[2] === 'announce') await announce(process.argv.slice(3)).catch(e => console.log('Not announced: ' + e.message));
if (process.argv[2] === 'types') await writeRooms(new Function(readFileSync('.github/state/rooms.js', 'utf8') + ';return ROOMS')());
if (process.argv[2] === 'pages') languagePages();
// Our own answers (OURS) put into site.js without asking genesishaven.com, then the pages
if (process.argv[2] === 'words') { const s = readSite(); writeSite({...s, faq: ours(s.faq)}); languagePages(); }
if (process.argv[2] === 'run') {
  const problems = await site();
  try { problems.push(...await rooms()); } catch (e) { problems.push(e.message); }
  languagePages();
  // What worked is saved. The note makes the run end as failed, so GitHub emails the owner.
  if (problems.length) { problems.forEach(p => console.log('::error::' + p)); writeFileSync('/tmp/problems', problems.join('\n')); }
}
