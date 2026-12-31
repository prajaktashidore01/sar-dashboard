# AI log
Tool: Claude. It wrote the code, the cleaning rules and these documents.

## Prompts
1. "[sheet link] study it carefully then do this assignment for me in one go efficiently." (with the brief attached)
2. The follow-up: uploading `shipments.csv`.

## Where it went wrong
1. **Dates.** The first profiling script swapped day and month only when the second part was over 12. That gave booking dates from January to December in a three-month file. Noticed from the min/max check and invoices dated before booking. Fixed with the date rules in `clean.js`.
2. **Layout.** The first dashboard put zone comparison below a long exceptions list, too far down for a two-minute read. Noticed in a browser screenshot and moved up.

## Also
The shared sheet link returned only its title, so Claude asked for the CSV rather than guess.

## Checks
Total revenue, GP and job count were recalculated separately in pandas and matched. A headless browser test covered a zone filter, adding an overdue enquiry, reload, and phone width.
