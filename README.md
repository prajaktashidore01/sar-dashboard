<div align="center">

# 🚚 SAR Weekly Review

**Numbers a zonal head can trust in two minutes, and an enquiry tracker the sales team can act on**

[**Live demo**](https://sar-dashboard-ochre.vercel.app) · [Data quality](https://sar-dashboard-ochre.vercel.app/quality) · [Enquiries](https://sar-dashboard-ochre.vercel.app/enquiries) · [Architecture](docs/ARCHITECTURE.md) · [AI log](AI_LOG.md)

[![CI](https://github.com/prajaktashidore01/sar-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/prajaktashidore01/sar-dashboard/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-black) ![React](https://img.shields.io/badge/React-19-149eca) ![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ecf8e)

Built by Prajakta Shidore · SAR Group AI Product Engineer Intern take-home

| ₹35.51 Cr | ₹5.42 Cr | ₹20.85 Cr | ₹4.70 Cr | 45 |
|:-:|:-:|:-:|:-:|:-:|
| cleaned revenue | gross profit | invoiced, not yet paid | of which over 60 days | unclear dates flagged, not hidden |

</div>

![Dashboard with summary, KPIs, outstanding amount and zone comparison](docs/dashboard.png)

## Contents
[Try it](#try-it) · [What the data says](#what-the-data-says) · [Features](#features) · [Screens](#screens) · [Tech stack](#tech-stack) · [Architecture](#architecture) · [Data quality](#data-quality) · [Security](#login-and-security) · [Evidence](#evidence-for-each-requirement) · [Run locally](#run-locally) · [Limitations](#limitations-and-next-week)

## Try it
| Demo login | |
|---|---|
| Email | `demo.sar@example.com` |
| Password | `SarDemo-Review-26` |

The dashboard and data quality report need no login. The demo account is shared, so everyone using it sees the same enquiries.

## What the data says
| Question | Answer |
|---|---|
| Which zones have the lowest margin? | North (14.8%) and West (14.9%), practically tied, against 15.3% overall |
| Which branches? | Jaipur (13.9%) and Ahmedabad (14.3%) |
| How much money is stuck? | ₹20.85 Cr across 800 unpaid invoices; ₹4.70 Cr of it (175 invoices) is over 60 days |
| Whom to chase first? | Monarch Foods Pvt Ltd, ₹23.37 L overdue |
| What else needs action? | 15 negative-margin jobs, 18 delivered jobs not invoiced |

| Days since invoice (as of 15 Dec 2026) | Unpaid invoices | Amount |
|---|--:|--:|
| 0 to 30 | 353 | ₹9.00 Cr |
| 31 to 60 | 272 | ₹7.15 Cr |
| Over 60 | 175 | ₹4.70 Cr |

## Features
| Area | What you get |
|---|---|
| Summary | Weakest zones and branches, and overdue money, in two sentences |
| Collections | Total outstanding, invoice age buckets, chase list with owner of the oldest invoice |
| Trends | Week on week and month on month |
| KPIs | Revenue, gross profit, GP %, jobs, average days to payment, all in INR |
| Filters | Month, zone, branch, salesperson, mode, direction |
| Comparisons | Zones, branches and salespeople against the overall margin |
| Action lists | Customers to chase, exception jobs, CSV export |
| Data quality | Every issue with example rows, a before and after bridge, live reconciliation checks |
| Enquiry tracker | Add, edit, delete, New → Quoted → Won or Lost, overdue and due today |
| Login | Each salesperson sees only their own enquiries |
| API | `/api/summary` with filters, `/api/health` |
| Quality | 14 automated tests and a build on every push to `main` and every pull request |

## Screens
| Invoice ageing, customers to chase and exceptions | Data quality report |
|:-:|:-:|
| ![Invoice ageing, overdue customers and jobs needing attention](docs/exceptions.png) | ![Before and after bridge and checks](docs/quality.png) |

### Enquiry tracker
![Enquiry tracker with an overdue and a due-today follow-up](docs/enquiries.png)

Local demo mode with made-up enquiries. The live site asks you to sign in first.

## Tech stack
| Layer | Used |
|---|---|
| App | Next.js 15, React 19 |
| Login and database | Supabase Auth, Postgres with row-level security |
| Tests and CI | Node test runner, GitHub Actions |
| Hosting | Vercel |

## Architecture
```mermaid
flowchart LR
  CSV[("shipments.csv")] --> CLEAN["clean.js<br/>cleaning rules"]
  CLEAN --> AN["analytics.js<br/>KPIs, exceptions, checks"]
  AN --> DASH["Dashboard"]
  AN --> QUAL["Data quality"]
  AN --> API["REST API"]
  USER(["Salesperson"]) --> ENQ["Enquiry tracker"]
  ENQ --> AUTH["Supabase Auth"]
  ENQ --> DB[("Postgres with<br/>row-level security")]
```

One set of rules feeds the dashboard, the report and the API, so they cannot disagree. More in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### API example
`GET /api/summary?zone=North` returns:

```json
{
  "filters": {
    "zone": "North"
  },
  "jobs": 343,
  "rev": 87877481.55919999,
  "gp": 12995268.426800003,
  "gpPct": 14.787939067240503,
  "payDays": 42.56190476190476
}
```

## Data quality
```mermaid
flowchart LR
  A["Raw sheet<br/>₹34.30 Cr"] --> B["Duplicates removed<br/>₹33.53 Cr"]
  B --> C["Currency converted<br/>₹36.55 Cr"]
  C --> D["Cancelled removed<br/>₹36.31 Cr"]
  D --> E["10× typos fixed<br/>₹35.51 Cr"]
```

| | Revenue | Gross profit |
|---|--:|--:|
| Raw sheet, summed as typed | ₹34.30 Cr | ₹4.86 Cr |
| After cleaning | ₹35.51 Cr | ₹5.42 Cr |

| Issue | Rows | Handling | Send to branch |
|---|--:|---|---|
| Exact duplicates | 30 | Excluded | Yes |
| Month/day booking dates | 57 | Fixed where detectable | Yes |
| Ambiguous booking dates | 45 | Read as day/month, flagged | Confirm the date |
| Invoice before booking | 7 | Flagged | Yes |
| Salesperson spelling variants | 34 | Merged | Yes |
| Pune under North | 6 | Moved to West | Yes |
| Revenue about 10× cost | 4 | Divided by 10 | Urgent |
| Cost about 10× revenue | 5 | Divided by 10 | Urgent |
| USD or AED amounts | 120 | Converted | Ask for the rate |
| Cancelled, zero value | 105 | Excluded | No |
| Cancelled with value | 10 | Excluded | Yes |
| Delivered, not invoiced | 18 | Listed as exception | Yes |

Also checked, with no problems found: stray leading or trailing spaces, port codes against Air or Sea, Import or Export against the route, one zone per branch apart from Pune, and customer name spellings.

**Business risks**
- All 80 customers appear under several salespeople, so rankings show who is named on a job, not who owns the account.
- Of the ambiguous dates, 41 are live jobs: up to about ₹94.45 lakh of revenue could belong to a different month. Overall totals do not change.

Example rows for each issue are on the [Data quality page](https://sar-dashboard-ochre.vercel.app/quality).

## Login and security
```mermaid
sequenceDiagram
  participant S as Salesperson
  participant A as App
  participant D as Supabase
  S->>A: Sign in
  A->>D: Email and password
  D-->>A: Session token
  A->>D: Read enquiries with token
  D-->>A: Only rows where owner_id matches the user
```

- The database enforces ownership with row-level security, so it does not depend on the screen.
- The dashboard and API are open for review. In production they need login and zone-based access.
- Email confirmation is off for this demo.
- For production I would keep Supabase Postgres with row-level security for enquiries, turn email confirmation on and make accounts invite-only.

## Key decisions
| Decision | Why | Trade-off |
|---|---|---|
| Fixed rates: USD ₹88, AED ₹23.96 | The file has no rates | Production needs invoice-date rates, keeping original and INR amounts |
| Divide 10× outliers by 10 | Restores a normal margin | An inference until the branch confirms |
| Age invoices as of 15 Dec 2026 | Latest date in the file | Not today's ageing |
| CSV read by the server | Simple and easy to audit | No upload or live updates |

## Evidence for each requirement
| Requirement | How to check | Code |
|---|---|---|
| Correct numbers | Data quality → Check the numbers | [analytics.js](lib/analytics.js) |
| Cleaning rules | `npm test` | [clean.js](lib/clean.js), [tests](test/core.test.js) |
| Dashboard and exceptions | Live demo | [dashboard.jsx](app/dashboard.jsx) |
| Enquiry tracker | Sign in and add one | [enquiries](app/enquiries/page.jsx) |
| Private data | Use two separate accounts | [schema.sql](supabase/schema.sql) |
| API validation | `/api/summary?zone=Wset` returns 400 | [route.js](app/api/summary/route.js) |

## Run locally
Use Node 22, the version CI runs.

```bash
npm install
npm test
npm run dev   # http://localhost:3000
```
For login, run `supabase/schema.sql` and then `supabase/002_limits.sql` in a Supabase project, and copy `.env.example` to `.env.local` with the project URL and publishable key. Without them the tracker runs in demo mode.

## Project structure
```
app/        pages and API routes
lib/        cleaning rules and calculations
data/       shipments.csv
supabase/   table, security policy, input limits
test/       automated tests
docs/       architecture and screenshots
```

## Limitations and next week
- CSV upload with validation into Postgres
- A branch queue to confirm or correct flagged rows
- Invoice-date exchange rates
- Zonal-head roles and invite-only accounts
