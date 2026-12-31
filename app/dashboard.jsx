'use client';
import { useState } from 'react';
import Table from './table.jsx';
import {
  FILTERS,
  KINDS,
  age,
  ageing,
  apply,
  chaseList,
  group,
  inr,
  num,
  stats,
  toCSV,
  unpaid,
  value,
  weakest,
  weekly,
} from '../lib/analytics.js';
import { ASOF, RATES } from '../lib/clean.js';

const title = (text) => text[0].toUpperCase() + text.slice(1);

function Filters({ rows, filters, onChange, onClear }) {
  return (
    <div className="row">
      {FILTERS.map((key) => (
        <label key={key}>
          {title(key)}
          <select
            value={filters[key] || ''}
            onChange={(e) => onChange({ ...filters, [key]: e.target.value })}
          >
            <option value="">All</option>
            {[...new Set(rows.map((r) => value(r, key)))].sort().map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      ))}
      <button onClick={onClear}>Clear filters</button>
    </div>
  );
}

function Weakest({ one, many, groups }) {
  if (!groups.length) return null;
  return (
    <>
      Lowest margin {groups.length > 1 ? many : one}: <b>{groups.map((g) => g.name).join(' and ')}</b> at{' '}
      {groups.map((g) => num(g.gpPct, '%')).join(' and ')}.{' '}
    </>
  );
}

function Summary({ rows, chase }) {
  const overdue = stats(rows.filter(KINDS.late[1])).rev;
  return (
    <div className="brief">
      <p>
        <Weakest one="zone" many="zones" groups={weakest(rows, 'zone')} />
        <Weakest one="branch" many="branches" groups={weakest(rows, 'branch')} />
        Overall: {num(stats(rows).gpPct, '%')}.
      </p>
      <p>
        <b className="bad">{inr(overdue)}</b> is unpaid for over 60 days
        {chase[0] && (
          <>
            ; the largest share by customer is <b>{chase[0].customer}</b> ({inr(chase[0].amount)})
          </>
        )}
        .
      </p>
    </div>
  );
}

function Kpis({ rows }) {
  const s = stats(rows);
  const items = [
    ['Revenue', inr(s.rev)],
    ['Gross profit', inr(s.gp)],
    ['GP %', num(s.gpPct, '%')],
    ['Jobs', s.jobs],
    ['Outstanding', inr(stats(unpaid(rows)).rev)],
    ['Avg days to payment (paid invoices only)', num(s.payDays)],
  ];
  return (
    <div className="kpis">
      {items.map(([label, shown]) => (
        <div key={label}>
          <span className="mute">{label}</span>
          <b>{shown}</b>
        </div>
      ))}
    </div>
  );
}

function Comparison({ rows, groupKey, heading, sort }) {
  const overall = stats(rows).gpPct;
  const body = group(rows, groupKey)
    .sort((a, b) => b[sort] - a[sort])
    .map((g) => {
      const gap = g.gpPct - overall;
      return [
        g.name,
        inr(g.rev),
        inr(g.gp),
        num(g.gpPct, '%'),
        <span className={gap < 0 ? 'bad' : ''}>
          {gap >= 0 ? '+' : ''}
          {num(gap, ' pts')}
        </span>,
        g.jobs,
        num(g.payDays),
      ];
    });
  return (
    <>
      <h2>{heading}</h2>
      <Table
        head={['Name', 'Revenue', 'Gross profit', 'GP %', 'vs overall', 'Jobs', 'Days to pay']}
        rows={body}
      />
    </>
  );
}

function Trends({ rows, period }) {
  const months = group(rows, 'month').sort((a, b) => a.name.localeCompare(b.name));
  const weeks = weekly(rows, period).reverse();
  return (
    <>
      <h2>Week on week</h2>
      <Table
        head={['Week starting', 'Revenue', 'Change', 'Gross profit', 'GP %', 'Jobs']}
        rows={weeks.map((w) => [
          w.partial ? `${w.start} (part week)` : w.start,
          inr(w.rev),
          w.change == null ? '–' : `${w.change >= 0 ? '+' : ''}${num(w.change, '%')}`,
          inr(w.gp),
          num(w.gpPct, '%'),
          w.jobs,
        ])}
      />
      <p className="mute">
        Weeks run Monday to Sunday by booking date. Ambiguous dates can move a job to another week.
      </p>
      <h2>Month on month</h2>
      <Table
        head={['Month', 'Revenue', 'Gross profit', 'GP %', 'Jobs']}
        rows={months.map((m) => [m.name, inr(m.rev), inr(m.gp), num(m.gpPct, '%'), m.jobs])}
      />
    </>
  );
}

function Collections({ rows, chase }) {
  return (
    <>
      <h2>Unpaid invoices by age</h2>
      <Table
        head={['Days since invoice', 'Invoices', 'Amount']}
        rows={ageing(rows).map((b) => [b.name, b.invoices, inr(b.amount)])}
      />
      <h2>Chase these customers first</h2>
      <Table
        head={[
          'Customer',
          'Over 60 days',
          'Invoices',
          'Oldest (days)',
          'Oldest job',
          'Salesperson',
          'Branch',
        ]}
        rows={chase
          .slice(0, 10)
          .map((c) => [
            c.customer,
            inr(c.amount),
            c.invoices,
            age(c.oldest),
            c.oldest.job_no,
            c.oldest.salesperson,
            c.oldest.branch,
          ])}
      />
    </>
  );
}

function Exceptions({ rows, kind, onKind }) {
  const flagged = rows
    .map((r) => ({ r, why: Object.keys(KINDS).filter((k) => KINDS[k][1](r)) }))
    .filter((x) => x.why.length && (kind === 'all' || x.why.includes(kind)))
    .sort((a, b) => b.r.rev - a.r.rev);
  const reasons = (why) => why.map((k) => KINDS[k][0]);

  function download() {
    const head = ['job_no', 'problem', 'branch', 'salesperson', 'customer', 'revenue_inr', 'gp_inr'];
    const body = flagged.map(({ r, why }) => [
      r.job_no,
      reasons(why).join('; '),
      r.branch,
      r.salesperson,
      r.customer,
      Math.round(r.rev),
      Math.round(r.gp),
    ]);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF' + toCSV([head, ...body])], { type: 'text/csv' }));
    link.download = 'exceptions.csv';
    link.click();
  }

  return (
    <>
      <h2>Jobs that need attention</h2>
      <div className="row">
        {Object.entries(KINDS).map(([k, [label, test]]) => (
          <button key={k} aria-pressed={kind === k} onClick={() => onKind(k)}>
            <b className="bad">{rows.filter(test).length}</b> {label}
          </button>
        ))}
        <button onClick={() => onKind('all')}>Show all</button>
        <button onClick={download}>Download list</button>
      </div>
      <Table
        head={['Job', 'Problem', 'Branch', 'Salesperson', 'Customer', 'Revenue', 'Gross profit']}
        rows={flagged.map(({ r, why }) => [
          r.job_no,
          reasons(why).join(', '),
          r.branch,
          r.salesperson,
          r.customer,
          inr(r.rev),
          inr(r.gp),
        ])}
      />
    </>
  );
}

export default function Dashboard({ rows }) {
  const [filters, setFilters] = useState({});
  const [kind, setKind] = useState('all');
  const [sort, setSort] = useState('rev');
  const shown = apply(rows, filters);
  const chase = chaseList(shown);

  return (
    <>
      <Filters
        rows={rows}
        filters={filters}
        onChange={setFilters}
        onClear={() => {
          setFilters({});
          setKind('all');
        }}
      />
      {shown.length > 0 && <Summary rows={shown} chase={chase} />}
      <Kpis rows={shown} />
      <p className="mute">
        Cancelled jobs excluded. Month is booking month; some booking dates are ambiguous (see Data quality).
        Ageing as of {ASOF}. USD ₹{RATES.USD}, AED ₹{RATES.AED}.
      </p>
      <div className="row">
        <label>
          Rank comparisons by
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="rev">Revenue</option>
            <option value="gp">Gross profit</option>
          </select>
        </label>
      </div>
      <Comparison rows={shown} groupKey="zone" heading="Zones" sort={sort} />
      <Comparison rows={shown} groupKey="branch" heading="Branches" sort={sort} />
      <Collections rows={shown} chase={chase} />
      <Exceptions rows={shown} kind={kind} onKind={setKind} />
      <Comparison rows={shown} groupKey="salesperson" heading="Salesperson ranking" sort={sort} />
      <Trends
        rows={shown}
        period={filters.month ? rows.filter((r) => value(r, 'month') === filters.month) : rows}
      />
    </>
  );
}
