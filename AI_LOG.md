# AI log
Tool: Claude. It wrote most of the code and documentation, and I wrote part of the code. I reviewed all of the work, tested it, found issues and suggested fixes. I also set up GitHub, Supabase and Vercel, ran the tests and build, and deployed.

## Key prompts
1. "Thoroughly analyze the assignment and dataset, then help me build a complete, high-quality solution based on my own problem-solving approach and architectural decisions, using AI-assisted development efficiently."
2. "Make the project exceptional by strengthening its architecture, implementation and engineering quality, prioritizing technologies and practices relevant to SAR Logistics."
3. "Critically evaluate my project like a senior engineer, identify weaknesses and implement necessary improvements while preserving my original design decisions."
4. "Study my personally conceptualized and developed Twiggy Genie MCP project, identify its strongest architectural and engineering patterns, and thoughtfully integrate relevant ideas into our current project."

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
