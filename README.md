<div align="center">

# 🚚 SAR Weekly Review

**Sales and operations numbers a zonal head can trust, plus an enquiry tracker for the sales team**

[**Live demo**](https://sar-dashboard-ochre.vercel.app) · [Data quality report](https://sar-dashboard-ochre.vercel.app/quality) · [Architecture](#architecture) · [Set up locally](#run-locally) · [AI log](AI_LOG.md)

![Next.js](https://img.shields.io/badge/Next.js-15-black) ![React](https://img.shields.io/badge/React-19-149eca) ![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ecf8e)

Built by Prajakta Shidore for the SAR Group AI Product Engineer Intern take-home

| **1,530** rows checked | **30** duplicates removed | **9** likely 10× typos caught | **₹4.70 Cr** overdue surfaced |
|:-:|:-:|:-:|:-:|

</div>

![Dashboard](docs/dashboard.png)

## Try it in 60 seconds
1. **Read the summary** at the top of the dashboard: weakest zone and branch, and money stuck over 60 days.
2. **Filter** by zone or month, then download the exceptions list.
3. **Check the numbers** on Data quality: each cleaning step, before and after.
4. **Log an enquiry** after signing in.

| Test login | |
|---|---|
| Email | demo.sar@example.com |
| Password | SarDemo-Review-26 |

## The problem
| In the branch spreadsheets | Risk in a review meeting | What this app does |
|---|---|---|
| Duplicate rows | Money counted twice | Keeps one copy |
| USD and AED mixed with INR | Totals are meaningless | Converts to INR |
| Amounts 10× too large | A job looks hugely profitable or loss-making | Corrects and flags for the branch |
| Mixed date formats | Jobs land in the wrong month | Repairs what can be detected |
| Names spelled several ways | One person ranked as many | Merges them |

## Features
| Area | What you get |
|---|---|
| Headline KPIs | Revenue, gross profit, GP %, jobs, average days to payment |
| Filters | Month, zone, branch, salesperson, mode, direction |
| Comparisons | Zones, branches and salespeople, each against the overall margin |
| Trend | Month on month revenue, GP and GP % |
| Action lists | Customers to chase first; negative margin, unpaid over 60 days, delivered but not invoiced; CSV download |
| Enquiry tracker | Add, edit, delete; New → Quoted → Won or Lost; overdue and due today |
| Login | Each salesperson sees only their own enquiries, enforced by the database |
| REST API | `GET /api/summary?zone=West&month=2026-11` |

## Architecture
```mermaid
flowchart LR
  CSV[(shipments.csv)] --> C[clean.js<br/>cleaning rules] --> A[analytics.js<br/>KPIs and exceptions]
  A --> D[Dashboard]
  A --> API[REST API]
  C --> Q[Data quality report]
  U((Salesperson)) --> E[Enquiry tracker] --> S[Supabase Auth] --> DB[(Postgres with<br/>row-level security)]
```

### How the numbers are cleaned
```mermaid
flowchart LR
  R["Raw sheet<br/>₹34.30 Cr"] --> B["Remove duplicates<br/>₹33.53 Cr"] --> F["Convert currency<br/>₹36.55 Cr"] --> X["Drop cancelled<br/>₹36.31 Cr"] --> T["Fix 10× typos<br/>₹35.51 Cr"]
```

| | Revenue | Gross profit |
|---|--:|--:|
| Raw sheet, summed as typed | ₹34.30 Cr | ₹4.86 Cr |
| Cleaned | ₹35.51 Cr | ₹5.42 Cr |

### How enquiries stay private
```mermaid
sequenceDiagram
  participant P as Salesperson
  participant App
  participant DB as Supabase
  P->>App: Sign in
  App->>DB: Email and password
  DB-->>App: Session token
  App->>DB: Read enquiries with token
  DB-->>App: Only rows where owner_id = this user
```

## Data quality report
![Data quality](docs/quality.png)

| Issue (rows after de-duplication) | Rows | Handling | Back to branch? |
|---|--:|---|---|
| Exact duplicates | 30 | Excluded | Yes |
| Booking date in month/day order | 57 | Fixed where detectable | Yes |
| Invoice dated before booking | 7 | Flagged | Yes |
| Salesperson spelling variants | 34 | Fixed | Yes |
| Pune under North zone | 6 | Moved to West | Yes |
| Revenue about 10× cost | 4 | Divided by 10 | Yes, urgent |
| Cost about 10× revenue | 5 | Divided by 10 | Yes, urgent |
| USD or AED amounts | 120 | Converted | Ask for rate |
| Cancelled, zero value | 105 | Excluded | No |
| Cancelled with value | 10 | Excluded | Yes |
| Delivered, not invoiced | 18 | Listed as exception | Yes |

Also open: customers appear under several salespeople, although the brief says each has an owner. Example rows for each issue are on the app's Data quality page.

## Key decisions and trade-offs
| Decision | Why | Trade-off |
|---|---|---|
| Fixed rates: USD ₹88, AED ₹23.96 | The file has no rates | Production needs invoice-date rates |
| Divide 10× outliers by 10 | Brings them back to a normal margin | An inference until the branch confirms |
| Age invoices as of 15 Dec 2026 | Latest date in the file | Not today's ageing |
| Privacy rule in the database | The screen can be bypassed | Needs Supabase set up |
| CSV read by the server | Simple and easy to check | No upload or live updates |

## What broke, and what changed
| Problem | Fix |
|---|---|
| The first date parser placed bookings from January to December in a three-month file | Added rules using the booking window and invoice date |
| Zone comparison sat below a long exceptions list | Moved it up |

## Checks
- Revenue, GP and job count were recalculated separately in pandas and matched.
- The production build passes.

## Evidence for each requirement
| Requirement | How to check it | Code |
|---|---|---|
| Correct headline numbers | Data quality > Check the numbers; `npm test` | `lib/analytics.js` |
| Cleaning rules | Data quality page | `lib/clean.js` |
| Exceptions | Dashboard > Jobs that need attention | `lib/analytics.js` |
| Private enquiries | Sign in with two accounts | `supabase/schema.sql` |
| REST API | `/api/summary?zone=West`; a mistyped zone returns 400 | `app/api/summary/route.js` |
| Health | `/api/health` | `app/api/health/route.js` |

## Tests and CI
`npm test` runs 10 tests covering the totals, cleaning rules, CSV export and API. GitHub Actions runs the tests and the build on every push.

## Data risks to know
- 45 booking dates can be read as day/month or month/day. Totals are unaffected, but for the 41 non-cancelled jobs, monthly revenue allocation may change by up to about ₹94.45 lakh.
- All 80 customers appear under several salespeople, so salesperson rankings show who is named on a job, not who owns the account.
- Exchange rates are fixed assumptions. Production should use invoice-date rates and store both the original and INR amounts for audit.

## Run locally
```bash
npm install
npm run dev     # http://localhost:3000
```
For login: run `supabase/schema.sql` in a Supabase project, then copy `.env.example` to `.env.local` and add the project URL and publishable key. Without them the tracker runs in demo mode.

## Project structure
```
app/        pages and API route
lib/        cleaning rules, calculations, Supabase client
data/       shipments.csv
supabase/   table and row-level security policy
```

## Limitations and next week
- The dashboard and API are open for review. Production needs login and zone-based access.
- Email confirmation is off for this demo, and anyone can create an account.
- Next: CSV upload with validation into Postgres, a branch issue queue, invoice-date rates, zonal-head roles and week-on-week trends.

## Known data limits
- 45 booking dates can be read two ways. They are read as day/month and flagged on the Data quality page.
- The demo login is shared, so everyone using it sees the same enquiries. Separate accounts cannot see each other's.
