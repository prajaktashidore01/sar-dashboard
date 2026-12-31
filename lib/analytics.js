import { days, ASOF } from './clean.js';
export const FILTERS = ['month', 'zone', 'branch', 'salesperson', 'mode', 'direction'];
export const value = (r, k) => (k === 'month' ? r.booked.slice(0, 7) : r[k]);
export const apply = (rows, f) => rows.filter((r) => FILTERS.every((k) => !f[k] || value(r, k) === f[k]));
export function stats(a) {
  let rev = 0,
    gp = 0,
    d = 0,
    p = 0;
  for (const r of a) {
    rev += r.rev;
    gp += r.gp;
    if (r.paid && r.invoiced) {
      p++;
      d += days(r.invoiced, r.paid);
    }
  }
  return { jobs: a.length, rev, gp, gpPct: rev ? (100 * gp) / rev : null, payDays: p ? d / p : null };
}
// Object.groupBy is missing in older browsers and Node versions, so group by hand
const bucket = (rows, keyOf) => rows.reduce((m, r) => ((m[keyOf(r)] ??= []).push(r), m), {});
export const group = (a, k) =>
  Object.entries(bucket(a, (r) => value(r, k))).map(([name, v]) => ({
    name,
    ...stats(v),
  }));
export const KINDS = {
  neg: ['Negative margin', (r) => r.gp < 0],
  late: ['Unpaid over 60 days', (r) => Boolean(r.invoiced && !r.paid && days(r.invoiced, ASOF) > 60)],
  noinv: ['Delivered, no invoice', (r) => r.status === 'Delivered' && !r.invoiced],
};
// Days since invoice date, for invoices with no payment yet
export const age = (r) => days(r.invoiced, ASOF);
export const unpaid = (rows) => rows.filter((r) => r.invoiced && !r.paid);

const BUCKETS = [
  ['0 to 30 days', 0, 30],
  ['31 to 60 days', 31, 60],
  ['Over 60 days', 61, Infinity],
];
export const ageing = (rows) =>
  BUCKETS.map(([name, min, max]) => {
    const list = unpaid(rows).filter((r) => age(r) >= min && age(r) <= max);
    return { name, invoices: list.length, amount: stats(list).rev };
  });

// One line per customer with invoices over 60 days old, largest amount first
export const chaseList = (rows) =>
  Object.values(bucket(rows.filter(KINDS.late[1]), (r) => r.customer))
    .map((list) => {
      const oldest = list.reduce((a, b) => (age(b) > age(a) ? b : a));
      return { customer: oldest.customer, amount: stats(list).rev, invoices: list.length, oldest };
    })
    .sort((a, b) => b.amount - a.amount);

// Monday of the week a date falls in
export const weekStart = (date) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);

// Booking weeks, oldest first. A week is partial if it runs past the first or last booking
// date in `period` (the selected month), so it is not compared as a full week.
export function weekly(rows, period = rows) {
  const dates = period.map((r) => r.booked).sort();
  const first = dates[0];
  const last = dates.at(-1);
  const weeks = Object.entries(bucket(rows, (r) => weekStart(r.booked)))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([start, list]) => ({
      start,
      partial: start < first || addDays(start, 6) > last,
      ...stats(list),
    }));
  return weeks.map((week, i) => {
    const prev = weeks[i - 1];
    const comparable = prev && !week.partial && !prev.partial && addDays(prev.start, 7) === week.start;
    return { ...week, change: comparable ? (100 * (week.rev - prev.rev)) / prev.rev : null };
  });
}

// The two lowest-margin groups count as tied when they are within half a point
export const weakest = (rows, key) => {
  const [low, next] = group(rows, key)
    .filter((g) => g.gpPct != null)
    .sort((a, b) => a.gpPct - b.gpPct);
  return next && next.gpPct - low.gpPct < 0.5 ? [low, next] : low ? [low] : [];
};

export const inr = (n) => {
  const a = Math.abs(n);
  return (
    (n < 0 ? '−' : '') +
    '₹' +
    (a >= 1e7
      ? (a / 1e7).toFixed(2) + ' Cr'
      : a >= 1e5
        ? (a / 1e5).toFixed(2) + ' L'
        : Math.round(a).toLocaleString('en-IN'))
  );
};
export const num = (n, s = '') => (n == null ? '–' : n.toFixed(1) + s);
// Quote fields for CSV, and stop spreadsheet programs running a text cell as a formula
export const toCSV = (rows) =>
  rows
    .map((r) =>
      r
        .map((c) => {
          let v = String(c ?? '');
          if (typeof c === 'string' && /^[=+\-@\t\r]/.test(v)) v = "'" + v;
          return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
        })
        .join(','),
    )
    .join('\r\n');
// Totals must agree however the jobs are split
export function reconcile(D) {
  const all = stats(D.live),
    same = (a, b) => Math.abs(a - b) < 1;
  const split = (k) => {
    const g = group(D.live, k);
    return (
      same(
        g.reduce((s, x) => s + x.rev, 0),
        all.rev,
      ) &&
      same(
        g.reduce((s, x) => s + x.gp, 0),
        all.gp,
      )
    );
  };
  const last = D.bridge.at(-1);
  return [
    ['Zones add up to the total', split('zone')],
    ['Branches add up to the total', split('branch')],
    ['Salespeople add up to the total', split('salesperson')],
    ['Months add up to the total', split('month')],
    ['Cleaning steps end at the dashboard figure', same(last.rev, all.rev) && same(last.gp, all.gp)],
    ['No job number counted twice', new Set(D.rows.map((r) => r.job_no)).size === D.rows.length],
  ];
}
