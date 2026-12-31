# Architecture

## Data flow
1. The server reads `data/shipments.csv`.
2. `lib/clean.js` parses it, removes duplicates, repairs what it can and records every issue.
3. `lib/analytics.js` calculates KPIs, comparisons, exceptions and reconciliation checks.
4. The dashboard, data quality page and API use those same results.

Filtering runs in the browser on the cleaned rows, which is fast at about 1,400 jobs.

## Enquiries
| Column | Purpose |
|---|---|
| `owner_id` | Set by the database to the signed-in user |
| `customer`, `contact`, `mode`, `origin`, `destination`, `volume` | The enquiry |
| `follow_up` | Drives due today and overdue |
| `stage` | New, Quoted, Won or Lost, checked by the database |

The browser talks to Supabase directly with the publishable key. Row-level security limits each user to their own rows.

## At a larger scale
Load uploads into Postgres with validation, calculate summaries in SQL, require login for the dashboard and API, and keep an audit trail of every correction.
