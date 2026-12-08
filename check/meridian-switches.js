// Daymark feature switches for web apps (Path): the twin of MeridianSwitches.kt, on tests/switches.cases.json.
// A switch never forces anything on: a missing id is available, and the file can only turn known ids off or on.
export const FORMAT = 'daymark-switches';
export const VERSION = 1;
export const MAX_BYTES = 16384;
export const MAX_SWITCHES = 100;
const ID = /^[a-z][a-z0-9-]{0,39}$/;

const root = (text) => {
  if (typeof text !== 'string' || text.length > MAX_BYTES) return null;
  let r;
  try {
    r = JSON.parse(text);
  } catch {
    return null;
  }
  if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
  if (r.format !== FORMAT || r.version !== VERSION) return null;
  if (!r.apps || typeof r.apps !== 'object' || Array.isArray(r.apps)) return null;
  return r;
};

/** The switches set for `app`, as { id: available }. Anything wrong with the file as a whole gives none. */
export function parse(text, app) {
  const r = root(text);
  if (!r) return {};
  const mine = r.apps[app];
  if (!mine || typeof mine !== 'object' || Array.isArray(mine)) return {};
  const out = {};
  let n = 0;
  for (const [k, v] of Object.entries(mine)) {
    if (n >= MAX_SWITCHES) break;
    if (ID.test(k) && typeof v === 'boolean') {
      if (!(k in out)) n++;
      out[k] = v;
    }
  }
  return out;
}

/** Whether feature `id` is available: true unless the file turns it off. */
export const available = (switches, id) => (Object.hasOwn(switches, id) ? switches[id] : true);

/** Whether the text is a switches file at all (so an empty one can replace the last copy). */
export const reads = (text) => root(text) !== null;
