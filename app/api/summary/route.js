import { load } from '../../../lib/load.js';
import { apply, stats, value, FILTERS } from '../../../lib/analytics.js';
const fail = (message) => Response.json({ error: { code: 'BAD_FILTER', message } }, { status: 400 });
export function GET(req) {
  const q = new URL(req.url).searchParams,
    rows = load().live,
    f = {};
  // a mistyped filter must not quietly return zero
  for (const [k, v] of q) {
    if (!FILTERS.includes(k)) return fail(`Unknown filter "${k}". Use: ${FILTERS.join(', ')}`);
    if (v && !rows.some((r) => value(r, k) === v)) return fail(`No jobs have ${k} "${v}"`);
    f[k] = v;
  }
  return Response.json({ filters: f, ...stats(apply(rows, f)) });
}
