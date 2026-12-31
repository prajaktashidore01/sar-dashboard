# SAR weekly review
Next.js (App Router), REST API, Supabase (Postgres, Auth, row-level security).

## Run
    npm install
    npm run dev

Without Supabase keys the enquiry tracker runs in demo mode (browser storage).
For login: create a Supabase project, run `supabase/schema.sql` in its SQL editor, and copy `.env.example` to `.env.local` with the project URL and anon key. Set the same two variables in Vercel.

## Layout
- `lib/clean.js` every cleaning rule; `lib/analytics.js` KPI and exception logic, shared by the dashboard and API
- `GET /api/summary?zone=West&month=2026-11` returns headline KPIs
- `/quality` is the data quality report: issues, examples, handling, before and after, and branch follow-ups

## Login and permissions
Each enquiry has an `owner_id`. Row-level security limits every read and write to the signed-in owner, in the database.
The dashboard and API are open for review and expose customer and salesperson data. In production both need login and zone-based access, and accounts would be by invitation.

## Decisions and trade-offs
- Cleaned totals: revenue ₹35.51 Cr, GP ₹5.42 Cr (raw sheet: ₹34.30 Cr, ₹4.86 Cr).
- Fixed rates USD ₹88, AED ₹23.96; 10× typos divided by 10 pending branch confirmation.
- Cancelled jobs excluded. Ageing is as of 15 Dec 2026, the latest date in the file.
- Data is a CSV read by the server. With another week: load it into Postgres with upload validation, invoice-date rates, zone-head roles and automated tests.

## Demo note
Email confirmation is off for this demo. Turn it on in production.
