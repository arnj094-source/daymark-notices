// Daymark announcements for web apps (Path): the twin of MeridianAnnouncements.kt.
// Both pass tests/announcements.cases.json. The file is public, read-only and anonymous:
// fetch it with one plain GET (no identifiers, no cookies, no query string), at most every
// REFRESH_MS, keep the last good copy, and say nothing when it can't be reached.

export const FORMAT = 'daymark-announcements';
export const VERSION = 1;
export const APPS = ['folio', 'span', 'dawn', 'path'];
export const MAX_BYTES = 32768;
export const REFRESH_MS = 6 * 60 * 60 * 1000;
export const TIMEOUT_MS = 5000;
export const MAX_ITEMS = 20;
export const TITLE_MAX = 80;
export const BODY_MAX = 240;
export const LABEL_MAX = 24;
export const LINK_MAX = 300;
export const WINDOW_MAX_MS = 92 * 24 * 60 * 60 * 1000;
export const DEFAULT_LABEL = 'Read more';
export const TONES = ['news', 'info', 'fixed', 'warn'];

const ID = /^[a-z0-9-]{1,40}$/;
const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const LINK = /^https:\/\/[A-Za-z0-9.-]+(:\d{1,5})?(\/[^\s]*)?$/;
// Same characters as the Kotlin twin: C0, DEL and C1 controls, zero-width and direction marks.
const CONTROL = /[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁦-⁩]/g;
// Kotlin's \s (Java) without UNICODE_CHARACTER_CLASS is [ \t\n\x0B\f\r].
const SPACE = /[ \t\n\x0B\f\r]+/g;

const clean = (v) => (typeof v === 'string' ? v.replace(SPACE, ' ').replace(CONTROL, '').replace(SPACE, ' ').trim() : null);

function time(v) {
  if (typeof v !== 'string' || !TIME.test(v)) return null;
  const t = Date.parse(v);
  if (Number.isNaN(t)) return null;
  // Reject dates that don't exist (Date.parse rolls 31 February over); Instant.parse refuses them.
  return new Date(t).toISOString().slice(0, 19) + 'Z' === v ? t : null;
}

function item(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const { id } = raw;
  if (typeof id !== 'string' || !ID.test(id)) return null;
  if (!Array.isArray(raw.apps)) return null;
  const apps = [...new Set(raw.apps.filter((a) => typeof a === 'string' && APPS.includes(a)))];
  if (!apps.length) return null;
  const title = clean(raw.title);
  if (!title || title.length > TITLE_MAX) return null;
  const body = clean(raw.body) ?? '';
  if (body.length > BODY_MAX) return null;
  const link = typeof raw.link === 'string' && raw.link.trim() ? raw.link.trim() : null;
  if (link !== null && (link.length > LINK_MAX || !LINK.test(link))) return null;
  const label = clean(raw.linkLabel) || DEFAULT_LABEL;
  if (label.length > LABEL_MAX) return null;
  const startsAt = time(raw.startsAt);
  const endsAt = time(raw.endsAt);
  if (startsAt === null || endsAt === null) return null;
  if (endsAt <= startsAt || endsAt - startsAt > WINDOW_MAX_MS) return null;
  const tone = TONES.includes(raw.tone) ? raw.tone : 'info';
  return { id, apps, tone, title, body, link, linkLabel: link === null ? '' : label, startsAt, endsAt };
}

/** Every valid announcement in the file text, in file order. Anything wrong with the file as a whole gives none. */
export function parse(text) {
  if (typeof text !== 'string' || text.length > MAX_BYTES) return [];
  let root;
  try {
    root = JSON.parse(text);
  } catch {
    return [];
  }
  if (!root || typeof root !== 'object' || Array.isArray(root)) return [];
  if (root.format !== FORMAT || root.version !== VERSION || !Array.isArray(root.items)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of root.items.slice(0, MAX_ITEMS)) {
    const a = item(raw);
    if (a && !seen.has(a.id)) {
      seen.add(a.id);
      out.push(a);
    }
  }
  return out;
}

/** The one banner to show in `app` at `now`, or null. A warning comes first, then the newest. */
export function visible(items, app, now, dismissed = []) {
  const gone = new Set(dismissed);
  const list = items.filter((a) => a.apps.includes(app) && a.startsAt <= now && now < a.endsAt && !gone.has(a.id));
  list.sort(
    (x, y) =>
      Number(y.tone === 'warn') - Number(x.tone === 'warn') ||
      y.startsAt - x.startsAt ||
      (x.id < y.id ? -1 : x.id > y.id ? 1 : 0),
  );
  return list[0] ?? null;
}

/** Whether to fetch again, given when the last fetch was tried (0 for never). */
export const shouldRefresh = (lastTried, now) => lastTried <= 0 || now < lastTried || now - lastTried >= REFRESH_MS;

/** Dismissed ids still worth keeping: those still in the file. */
export function prune(dismissed, items) {
  const ids = new Set(items.map((a) => a.id));
  return [...new Set(dismissed)].filter((id) => ids.has(id));
}
