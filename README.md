# SAR weekly review
Sales and operations dashboard, data quality report and enquiry tracker. Plain HTML and JavaScript, no build step.

**Run:** open `index.html`, or `python3 -m http.server`. **Deploy:** GitHub Pages or any static host.
`shipments.csv` is the source; `data.js` is the same text wrapped for the browser; `clean.js` holds every cleaning rule.

## Headline effect of cleaning
| | Revenue | Gross profit |
|---|---|---|
| Raw sheet, summed as typed | ₹34.30 Cr | ₹4.86 Cr |
| Cleaned | ₹35.51 Cr | ₹5.42 Cr |

The net change hides offsetting errors. The step-by-step bridge, every issue, example rows, handling and what to send to branches are on the app's **Data quality** page.

## Decisions and trade-offs
- Cancelled jobs are excluded from all figures.
- Fixed rates (USD ₹88, AED ₹23.96) are assumptions; production should use invoice-date rates from finance.
- 10× amounts are corrected by dividing by 10. This is an inference pending branch confirmation.
- Ageing is measured as of 15 Dec 2026, the latest date in the file, not today.
- Filters and month use booking date. Cancelled jobs do not appear in exceptions.
- Static app: simple to check, but all data reaches the browser. Real company data needs a server and login.
- Splitting the CSV on commas is safe for this file (no quoted fields), not for arbitrary uploads.

## Enquiry tracker and login
Data is in `localStorage`, so it stays in one browser and is not shared. In production I would use Supabase (Postgres and Auth):
each enquiry gets an `owner_id`; row-level security allows select, insert and update only where `owner_id = auth.uid()`.
Zonal heads get a role whose policy covers their zone. The rule is enforced in the database, not just the screen.

## With another week
Server-side ingestion with validation at upload, an issue queue per branch, invoice-date exchange rates, week-on-week trends, automated tests and the login above.
