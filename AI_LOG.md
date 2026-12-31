# AI log
Tool: Claude. It wrote most of the code and documentation. I set up GitHub, Supabase and Vercel, ran the tests and build, and deployed.

## Key prompts
1. "study it carefully then do this assignment for me in one go efficiently." (with the brief and dataset)
2. "make it best and give everything in one go. use techstacks sar logistics prefer..."
3. "check & make necessary changes." (with an evaluator-style review of the project)
4. "study this project carefully first... implement in ours to strengthen our project." (my earlier Twiggy Genie project)

## Where AI helped
Profiling the data, writing the cleaning rules and app, the database access policy, tests and CI.

## Where AI got it wrong
| Mistake | How it was noticed | Fix |
|---|---|---|
| The first date parser placed bookings from January to December in a three-month file | Min and max date check, and invoices dated before booking | Rules using the booking window and invoice date |
| Ambiguous day/month dates were read one way without saying so | An evaluator-style review | 45 dates are now flagged |
| Zone comparison sat below a long exceptions list | Browser screenshot | Moved it up |
| The first Next.js file write failed because folders were not created | The command output | Created the folders and rewrote the files |
| CSV export did not escape commas or quotes | Evaluator-style review | Proper escaping, covered by a test |
| The new chase list and weekly view used `Object.groupBy`, which older browsers and Node versions do not support | A code review I asked Claude for before submitting | Replaced with a small grouping function |
| The customer ownership note sat inside the ambiguous dates section of the quality page | The same review | Gave it its own section |

## Later changes
After a review, Claude added invoice ageing, a fuller chase list, a week on week view, tie wording for close margins, tests and code formatting.
