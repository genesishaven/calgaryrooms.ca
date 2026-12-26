// Copies the Calgary rooms on genesishaven.com into rooms.js, and its questions and contact details into site.js.
// Runs by itself every hour (see .github/workflows/sync.yml).
import {readFileSync, writeFileSync} from 'node:fs';

const BASE = 'https://www.genesishaven.com';

export function parse(html) {
  const text = s => s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const parts = html.split(/<div[^>]*class="[^"]*place-content[^"]*"[^>]*>/);
  const rooms = [];
  for (let i = 1; i < parts.length; i++) {
    const link = parts[i].match(/<h3[^>]*>[\s\S]*?href="[^"]*?\/space\/([a-z0-9-]+)[^"]*"[^>]*>([\s\S]*?)<\/a>/);
    if (!link) continue;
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
    rooms.push([kind, area, +prices.at(-1)[1].replace(/,/g, ''), date ? date[1] : '', link[1]]);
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

const get = async path => {
  const res = await fetch(BASE + path, {headers: {'User-Agent': 'CalgaryRooms-sync'}});
  if (!res.ok) throw new Error(`genesishaven.com answered ${res.status} for ${path}`);
  return res.text();
};
const readSite = () => { try { return JSON.parse(readFileSync('site.js', 'utf8').match(/const SITE=([\s\S]*);\s*$/)[1]); } catch { return {faq: [], tr: {}}; } };

// New or changed sentences are translated once and then kept. Without a translation the page shows English.
async function translate(texts, tr) {
  const todo = [...new Set(texts)].filter(t => !tr[t]);
  for (let i = 0; i < todo.length; i += 15) {
    const part = todo.slice(i, i + 15);
    const res = await fetch('https://models.github.ai/inference/chat/completions', {
      method: 'POST', headers: {Authorization: `Bearer ${process.env.GH_TOKEN}`, 'Content-Type': 'application/json'},
      body: JSON.stringify({model: 'openai/gpt-4.1-mini', temperature: 0, response_format: {type: 'json_object'}, messages: [
        {role: 'system', content: 'Translate each string of a room rental FAQ from English into Canadian French, Latin American Spanish and Simplified Chinese. Plain, exact, informal "tu" in Spanish, "vous" in French. Keep every number, fee, condition, email, web address and the name Genesis Haven. Add nothing. Reply with JSON {"fr":[...],"es":[...],"zh":[...]}, each list in the same order and length as the input.'},
        {role: 'user', content: JSON.stringify(part)}]})});
    if (!res.ok) throw new Error(`Translation answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const out = JSON.parse((await res.json()).choices[0].message.content);
    part.forEach((t, k) => {
      const v = ['fr', 'es', 'zh'].map(l => out[l]?.[k]);
      const nums = t.match(/\d+/g) || [];
      if (v.every(x => typeof x === 'string' && x && nums.every(n => x.includes(n)))) tr[t] = v;
    });
  }
}

async function site() {
  const old = readSite(), problems = [];
  const next = {phone: old.phone, email: old.email, faq: old.faq, tr: {}};
  try {
    const c = parseContact(await get('/contact'));
    if (!c.phone || !c.email) throw new Error('Phone or email not found on the contact page');
    Object.assign(next, c);
  } catch (e) { problems.push(e.message); }
  try {
    const faq = parseFaq(await get('/page/faq'));
    if (faq.length < 5 || faq.length < old.faq.length / 2) throw new Error(`Only ${faq.length} questions found, keeping the current ones`);
    next.faq = faq;
  } catch (e) { problems.push(e.message); }
  const texts = next.faq.flatMap(([q, a]) => [q, ...a.map(x => x[1])]);
  const tr = {...old.tr};
  try { await translate(texts, tr); } catch (e) { console.log('::warning::' + e.message); }
  texts.forEach(t => { if (tr[t]) next.tr[t] = tr[t]; });
  console.log(`${next.faq.length} questions, ${Object.keys(next.tr).length} of ${new Set(texts).size} texts translated, ${next.phone}, ${next.email}`);
  writeFileSync('site.js', '// Written by sync.mjs from genesishaven.com (questions and contact pages). Change them there, not here.\nconst SITE=' + JSON.stringify(next, null, 1) + ';\n');
  return problems;
}

async function rooms() {
  const seen = new Map();
  for (let page = 1; page <= 40; page++) {
    const fresh = parse(await get(`/space?page=${page}`)).filter(r => !seen.has(r[4]));
    if (!fresh.length) break;
    fresh.forEach(r => seen.set(r[4], r));
  }
  const found = [...seen.values()];
  const old = readFileSync('rooms.js', 'utf8');
  const had = (old.match(/^\[/gm) || []).length;
  console.log(`Found ${found.length} rooms, the site had ${had}`);
  // A broken or half-loaded page must never empty the site.
  if (found.length < 5 || found.length < had / 2) throw new Error('Too few rooms found, keeping the current list');
  writeFileSync('rooms.js', '// Written by sync.mjs from genesishaven.com. Change rooms there, not here.\n'
    + '// [type, area, price per week, "Available by" date, page on genesishaven.com/space/]\n'
    + 'const ROOMS=[\n' + found.map(r => JSON.stringify(r)).join(',\n') + '\n];\n');
}
if (process.argv[2] === 'run') {
  const problems = await site();
  try { await rooms(); } catch (e) { problems.push(e.message); }
  // What worked is saved. The note makes the run end as failed, so GitHub emails the owner.
  if (problems.length) { problems.forEach(p => console.log('::error::' + p)); writeFileSync('/tmp/problems', problems.join('\n')); }
}
