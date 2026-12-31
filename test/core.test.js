import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../lib/load.js';
import { clean } from '../lib/clean.js';
import {
  stats,
  apply,
  toCSV,
  reconcile,
  KINDS,
  ageing,
  chaseList,
  weekly,
  weakest,
  weekStart,
} from '../lib/analytics.js';
import { GET } from '../app/api/summary/route.js';
const D = load(),
  HEAD =
    'job_no,booking_date,branch,zone,salesperson,customer,mode,direction,origin,destination,revenue,cost,currency,invoice_date,payment_date,status';
const row = (o = {}) =>
  HEAD.split(',')
    .map(
      (k) =>
        ({
          job_no: 'T1',
          booking_date: '20/09/2026',
          branch: 'Pune',
          zone: 'West',
          salesperson: 'A B',
          customer: 'C',
          revenue: '100',
          cost: '80',
          currency: 'INR',
          status: 'Booked',
          ...o,
        })[k] ?? '',
    )
    .join(',');
const one = (o) => clean(`${HEAD}\n${row(o)}`).rows[0];

test('headline numbers', () => {
  const s = stats(D.live);
  assert.equal(s.jobs, 1385);
  assert.equal(Math.round(s.rev), 355105216);
  assert.equal(Math.round(s.gp), 54232176);
});
test('totals reconcile', () => reconcile(D).forEach(([name, ok]) => assert.ok(ok, name)));
test('exception counts', () =>
  assert.deepEqual(
    Object.values(KINDS).map((k) => D.live.filter(k[1]).length),
    [15, 175, 18],
  ));
test('ambiguous dates are flagged', () => {
  assert.equal(D.issues.ambiguous.length, 45);
  assert.ok(one({ booking_date: '10/09/2026' }).flags.includes('ambiguous'));
});
test('month/day date is read correctly', () =>
  assert.equal(one({ booking_date: '09/19/2026' }).booked, '2026-09-19'));
test('currency, typos and cancelled jobs', () => {
  assert.equal(one({ currency: 'USD' }).rev, 8800);
  assert.equal(one({ revenue: '1000' }).rev, 100);
  assert.ok(one({ status: 'Cancelled' }).flags.includes('cancelValue'));
});
test('quoted commas in the input', () =>
  assert.equal(one({ customer: '"Acme, India"' }).customer, 'Acme, India'));
test('CSV export is escaped', () =>
  assert.equal(toCSV([['a,b', 'say "x"', '=1+1', -5]]), `"a,b","say ""x""",'=1+1,-5`));
test('filters combine', () =>
  assert.ok(
    apply(D.live, { zone: 'West', mode: 'Air' }).every((r) => r.zone === 'West' && r.mode === 'Air'),
  ));
test('API rejects a mistyped filter', async () => {
  assert.equal(GET({ url: 'http://x/api/summary?zone=Wset' }).status, 400);
  assert.equal((await GET({ url: 'http://x/api/summary?zone=West' }).json()).jobs, 359);
});
test('ageing buckets add up to all unpaid invoices', () => {
  const b = ageing(D.live);
  assert.equal(b[2].invoices, 175);
  assert.equal(
    b.reduce((s, x) => s + x.invoices, 0),
    D.live.filter((r) => r.invoiced && !r.paid).length,
  );
});
test('chase list matches the overdue total', () => {
  const c = chaseList(D.live);
  assert.equal(c[0].customer, 'Monarch Foods Pvt Ltd');
  assert.equal(
    c.reduce((s, x) => s + x.invoices, 0),
    175,
  );
});
test('weeks start on Monday, add up, and part weeks are not compared', () => {
  assert.equal(weekStart('2026-09-06'), '2026-08-31');
  const w = weekly(D.live);
  assert.equal(
    w.reduce((s, x) => s + x.jobs, 0),
    D.live.length,
  );
  assert.ok(w[0].partial);
  assert.equal(w[1].change, null);
  assert.equal(w.at(-1).change, null);
});
test('close margins are reported as a tie', () =>
  assert.deepEqual(
    weakest(D.live, 'zone').map((z) => z.name),
    ['North', 'West'],
  ));
