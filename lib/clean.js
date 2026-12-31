const RATES = { INR: 1, USD: 88, AED: 23.96 }; // fixed assumption, INR per unit
const ASOF = '2026-12-15'; // latest date in the extract
const NAMES = { 'priya n': 'Priya Nair', 'rahul s': 'Rahul Sharma' };
const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;
function iso(s, swap) {
  if (!s) return '';
  let [a, b, y] = s.split('/').map(Number);
  if (b > 12) [a, b] = [b, a];
  if (swap) [a, b] = [b, a];
  return `${y}-${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
}
// CSV reader that handles quoted commas, quotes and line breaks
function parseCSV(text) {
  const out = [];
  let row = [],
    v = '',
    q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c !== '"') v += c;
      else if (text[i + 1] === '"') {
        v += '"';
        i++;
      } else q = false;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(v);
      v = '';
    } else if (c === '\n') {
      row.push(v);
      out.push(row);
      row = [];
      v = '';
    } else if (c !== '\r') v += c;
  }
  if (v || row.length) {
    row.push(v);
    out.push(row);
  }
  return out.filter((r) => r.length > 1 || r[0]);
}
function clean(csv) {
  const [head, ...lines] = parseCSV(csv.replace(/^\uFEFF/, ''));
  const bad = lines.findIndex((l) => l.length !== head.length);
  if (bad >= 0) throw new Error(`CSV row ${bad + 2} has the wrong number of columns`);
  const raw = lines.map((l) => Object.fromEntries(l.map((v, i) => [head[i], v])));
  const issues = {},
    add = (k, r) => (issues[k] = issues[k] || []).push(r),
    seen = new Set(),
    rows = [];
  raw.forEach((o, i) => {
    const key = JSON.stringify(lines[i]);
    if (seen.has(key)) return add('dup', o);
    seen.add(key);
    const r = { ...o, flags: [] },
      mark = (k) => {
        add(k, o);
        r.flags.push(k);
      };
    r.booked = iso(o.booking_date);
    r.invoiced = iso(o.invoice_date);
    r.paid = iso(o.payment_date);
    const inWin = (d) => d >= '2026-09-01' && d < '2026-12-01',
      alt = iso(o.booking_date, true);
    const usFormat = +o.booking_date.split('/')[1] > 12;
    if (!inWin(r.booked) && inWin(alt)) {
      r.booked = alt;
      mark('date');
    } else if (r.invoiced && r.invoiced < r.booked && inWin(alt) && alt <= r.invoiced) {
      r.booked = alt;
      mark('date');
    } else if (usFormat) mark('date');
    if (r.invoiced && r.invoiced < r.booked) mark('early');
    const [first, second] = o.booking_date.split('/').map(Number),
      dmy = iso(o.booking_date),
      mdy = iso(o.booking_date, true);
    // both readings fit the window and the invoice date cannot rule one out
    if (
      first <= 12 &&
      second <= 12 &&
      first !== second &&
      inWin(dmy) &&
      inWin(mdy) &&
      (!r.invoiced || (dmy <= r.invoiced && mdy <= r.invoiced))
    )
      mark('ambiguous');
    const t = o.salesperson.trim().replace(/\s+/g, ' ').toLowerCase();
    r.salesperson = NAMES[t] || t.replace(/\b\w/g, (c) => c.toUpperCase());
    if (r.salesperson !== o.salesperson) mark('name');
    if (o.branch === 'Pune' && o.zone !== 'West') {
      r.zone = 'West';
      mark('zone');
    }
    let rev = +o.revenue,
      cost = +o.cost;
    if (o.status === 'Cancelled') {
      mark(rev || cost ? 'cancelValue' : 'cancel');
    } else {
      if (cost && rev / cost > 5) {
        rev /= 10;
        mark('tenRev');
      } else if (rev && rev / cost < 0.2) {
        cost /= 10;
        mark('tenCost');
      }
      if (o.currency !== 'INR') mark('fx');
      if (o.status === 'Delivered' && !r.invoiced) mark('noInv');
    }
    r.rev = rev * RATES[o.currency];
    r.cost_inr = cost * RATES[o.currency];
    r.gp = r.rev - r.cost_inr;
    rows.push(r);
  });
  const live = rows.filter((r) => r.status !== 'Cancelled');
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
    P = (label, a, f, g) => ({ label, rev: sum(a, f), gp: sum(a, f) - sum(a, g) });
  const fx = (k) => (r) => +r[k] * RATES[r.currency];
  const bridge = [
    P(
      'Raw sheet, summed as typed',
      raw,
      (r) => +r.revenue,
      (r) => +r.cost,
    ),
    P(
      'Exact duplicates removed',
      rows,
      (r) => +r.revenue,
      (r) => +r.cost,
    ),
    P('USD and AED converted to INR', rows, fx('revenue'), fx('cost')),
    P('Cancelled jobs removed', live, fx('revenue'), fx('cost')),
    P(
      '10× typos corrected (final)',
      live,
      (r) => r.rev,
      (r) => r.cost_inr,
    ),
  ];
  return { raw, rows, live, issues, bridge };
}
export { clean, days, ASOF, RATES };
