// Copies the Calgary rooms listed on genesishaven.com into rooms.js.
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

async function main() {
  const seen = new Map();
  for (let page = 1; page <= 40; page++) {
    const res = await fetch(`${BASE}/space?page=${page}`, {headers: {'User-Agent': 'CalgaryRooms-sync'}});
    if (!res.ok) throw new Error(`genesishaven.com answered ${res.status} on page ${page}`);
    const fresh = parse(await res.text()).filter(r => !seen.has(r[4]));
    if (!fresh.length) break;
    fresh.forEach(r => seen.set(r[4], r));
  }
  const rooms = [...seen.values()];
  const old = readFileSync('rooms.js', 'utf8');
  const had = (old.match(/^\[/gm) || []).length;
  console.log(`Found ${rooms.length} rooms, the site had ${had}`);
  // A broken or half-loaded page must never empty the site.
  if (rooms.length < 5 || rooms.length < had / 2) throw new Error('Too few rooms found, keeping the current list');
  writeFileSync('rooms.js', '// Written by sync.mjs from genesishaven.com. Change rooms there, not here.\n'
    + '// [type, area, price per week, "Available by" date, page on genesishaven.com/space/]\n'
    + 'const ROOMS=[\n' + rooms.map(r => JSON.stringify(r)).join(',\n') + '\n];\n');
}
if (process.argv[2] === 'run') await main();
