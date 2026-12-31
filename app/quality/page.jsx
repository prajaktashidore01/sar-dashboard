import { load } from '../../lib/load.js';
import { inr, reconcile } from '../../lib/analytics.js';
import Table from '../table.jsx';
const DQ = {
  dup: ['Exact duplicate rows', 'Excluded, keeping one copy, so money is not counted twice.', 'Yes'],
  date: [
    'Booking dates in month/day order',
    'Fixed when the day is over 12, the date is outside Sep–Nov, or swapping resolves an earlier invoice date. Some swaps cannot be detected.',
    'Yes',
  ],
  early: ['Invoice dated before booking', 'Flagged, not changed: we cannot tell which date is wrong.', 'Yes'],
  name: [
    'Salesperson spelled several ways',
    'Fixed spacing and case; mapped Priya N and Rahul S to the matching Mumbai owners.',
    'Yes',
  ],
  zone: ['Pune booked under North', 'Fixed to West, matching the other Pune rows.', 'Yes'],
  tenRev: [
    'Revenue about 10× cost',
    'Revenue divided by 10. An inference the branch must confirm.',
    'Yes, urgent',
  ],
  tenCost: [
    'Cost about 10× revenue',
    'Cost divided by 10. An inference the branch must confirm.',
    'Yes, urgent',
  ],
  fx: [
    'Amounts in USD or AED',
    'Converted at fixed rates; finance should supply invoice-date rates.',
    'Ask for the rate',
  ],
  cancel: ['Cancelled with zero value', 'Excluded from all figures.', 'No'],
  cancelValue: ['Cancelled but carrying value', 'Excluded. Confirm no cancellation fee was billed.', 'Yes'],
  ambiguous: [
    'Ambiguous booking dates',
    'Not resolved: day/month and month/day both fit. Read as day/month, the common format in the file, and flagged. Totals are unaffected, but the month filter and trend may place these jobs in the wrong month.',
    'Yes, confirm the date',
  ],
  noInv: ['Delivered but not invoiced', 'Kept and listed as an exception.', 'Yes'],
};
export default function Quality() {
  const D = load();
  const amb = D.live.filter((r) => r.flags.includes('ambiguous'));
  const paid = D.live.filter((r) => r.paid && r.invoiced).length;
  const owners = Object.entries(
    D.live.reduce((m, r) => ((m[r.customer] ??= new Set()).add(r.salesperson), m), {}),
  )
    .map(([n, s]) => [n, s.size])
    .sort((a, b) => b[1] - a[1]);
  const shared = owners.filter((o) => o[1] > 1);
  return (
    <>
      <h2>Effect on headline numbers</h2>
      <Table
        head={['Step', 'Revenue', 'Gross profit']}
        rows={D.bridge.map((b) => [b.label, inr(b.rev), inr(b.gp)])}
      />
      <p>
        {D.raw.length} rows in the file, {D.rows.length} unique, {D.live.length} not cancelled.
      </p>
      <h2>Check the numbers</h2>
      <Table
        head={['Check, run on every build', 'Result']}
        rows={reconcile(D).map(([n, ok]) => [n, ok ? 'Pass' : <b className="bad">Fail</b>])}
      />
      {[
        'dup',
        'date',
        'ambiguous',
        ...Object.keys(DQ).filter((k) => !['dup', 'date', 'ambiguous'].includes(k)),
      ]
        .map((k) => [k, DQ[k]])
        .map(([k, [title, how, back]]) => {
          const v = D.issues[k] || [];
          return (
            <section key={k}>
              <h2>
                {title}: {v.length} rows
              </h2>
              <p>
                {how} <b>Send to branch:</b> {back}.
              </p>
              <Table
                head={[
                  'Job',
                  'Booked',
                  'Invoiced',
                  'Branch',
                  'Zone',
                  'Salesperson',
                  'Revenue',
                  'Cost',
                  'Currency',
                  'Status',
                ]}
                rows={v
                  .slice(0, 3)
                  .map((r) => [
                    r.job_no,
                    r.booking_date,
                    r.invoice_date,
                    r.branch,
                    r.zone,
                    r.salesperson,
                    r.revenue,
                    r.cost,
                    r.currency,
                    r.status,
                  ])}
              />
              {k === 'ambiguous' && (
                <>
                  <h2>Month impact of ambiguous dates</h2>
                  <p>
                    {amb.length} non-cancelled jobs, worth {inr(amb.reduce((t, r) => t + r.rev, 0))} in
                    revenue, could belong to a different month. Overall totals are unaffected, but monthly
                    revenue allocation may change by up to that amount.
                  </p>
                  <h2>
                    Customer ownership is unclear: {shared.length} of {owners.length} customers
                  </h2>
                  <p>
                    These customers appear under more than one salesperson (spelling variants already merged),
                    although the brief calls the salesperson the owner. Recorded names are kept. So the
                    salesperson ranking credits who is named on each job, not who is accountable for the
                    account. <b>Send to branch:</b> yes, agree one owner per customer.
                  </p>
                  <Table head={['Customer', 'Different salespeople']} rows={shared.slice(0, 5)} />
                </>
              )}
            </section>
          );
        })}
      <h2>Payment days denominator</h2>
      <p>
        Average days to payment uses only the {paid} paid invoices. Unpaid invoices are not in the average, so
        it can understate slow collection.
      </p>
    </>
  );
}
