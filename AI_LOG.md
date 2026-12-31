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

## Next.js version
Prompt: "make it best and give everything in one go. use techstacks sar logistics prefer..."
Claude moved the app to Next.js and Supabase. Its first write failed because the shell did not create the folders. It could not install packages, so it tested calculations and page rendering with stand-ins, not a real Next.js build or Supabase project.

I then ran the app with a real Supabase project, tested two accounts and ran the production build.

## Mistake found in review
The AI's first cleaning rules silently chose a reading for dates that could be day/month or month/day. An AI-style evaluator review raised it; the dates are now flagged.

## Key prompts
1. "study it carefully then do this assignment for me in one go efficiently." (brief and dataset)
2. "make it best and give everything in one go. use techstacks sar logistics prefer..."
3. "check & make necessary changes." (with an evaluator-style review)
4. "study this project carefully first... implement in ours to strengthen our project." (my earlier Twiggy Genie project: tests, CI and rules in code)
