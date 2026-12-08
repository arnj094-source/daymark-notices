// Fails if announcements.json would not read exactly as written in every app.
// meridian-announcements.js is copied unchanged from the Meridian kit (web/, v1.3.0).
import fs from 'node:fs';
import * as A from './meridian-announcements.js';

const text = fs.readFileSync(new URL('../announcements.json', import.meta.url), 'utf8');
const fail = (m) => { console.error('announcements.json: ' + m); process.exit(1); };
if (Buffer.byteLength(text) > A.MAX_BYTES) fail(`over ${A.MAX_BYTES} bytes`);
let root;
try { root = JSON.parse(text); } catch (e) { fail('not valid JSON: ' + e.message); }
if (root.format !== A.FORMAT || root.version !== A.VERSION) fail('format or version is wrong');
if (!Array.isArray(root.items)) fail('items must be a list');
if (root.items.length > A.MAX_ITEMS) fail(`more than ${A.MAX_ITEMS} items`);
const kept = A.parse(text);
if (kept.length !== root.items.length) {
  const ok = new Set(kept.map((a) => a.id));
  fail('these items would be dropped by the apps: ' + root.items.filter((x) => !ok.has(x && x.id)).map((x) => (x && x.id) || '(no id)').join(', '));
}
for (const [i, a] of kept.entries()) {
  const raw = root.items[i];
  if (raw.title !== a.title || (raw.body ?? '') !== a.body) fail(`${a.id}: title or body has extra spaces or hidden characters`);
  if (/[!—]|\p{Extended_Pictographic}/u.test(a.title + ' ' + a.body + ' ' + a.linkLabel)) fail(`${a.id}: no exclamation marks, long dashes or emoji`);
}
console.log(`announcements.json is fine: ${kept.length} banner${kept.length === 1 ? '' : 's'}`);

// switches.json: every switch must be one the app knows, and read exactly as written.
import * as W from './meridian-switches.js';
const KNOWN = {
  folio: ['feeds', 'letters', 'body', 'time', 'habits', 'water', 'car', 'household', 'shelf', 'calendar', 'accounts', 'banners'],
  path: ['support', 'announcements', 'reminders', 'usage', 'tips', 'ask', 'plus', 'what-ifs', 'checkin-story'],
};
const st = fs.readFileSync(new URL('../switches.json', import.meta.url), 'utf8');
const sfail = (m) => { console.error('switches.json: ' + m); process.exit(1); };
if (!W.reads(st)) sfail('not a switches file (format, version 1 and apps are needed)');
const sroot = JSON.parse(st);
for (const [app, set] of Object.entries(sroot.apps)) {
  if (!KNOWN[app]) sfail(`${app} has no switches yet`);
  const got = W.parse(st, app);
  for (const [id, v] of Object.entries(set)) {
    if (!KNOWN[app].includes(id)) sfail(`${app} has no switch called ${id}`);
    if (got[id] !== v) sfail(`${app}.${id} must be true or false`);
  }
}
console.log(`switches.json is fine: ${Object.values(sroot.apps).reduce((n, s) => n + Object.keys(s).length, 0)} set`);
