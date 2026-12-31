import { load } from '../../../lib/load.js';
import { reconcile } from '../../../lib/analytics.js';
export const dynamic = 'force-dynamic';
export function GET() {
  const D = load(),
    ok = reconcile(D).every((c) => c[1]);
  return Response.json({ ok, rows: D.raw.length, jobs: D.live.length }, { status: ok ? 200 : 500 });
}
