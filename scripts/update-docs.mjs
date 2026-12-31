// Adds to README, AI log and package.json without overwriting your edits. Safe to run twice.
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''),write=(f,s)=>fs.writeFileSync(f,s);
const pkg=JSON.parse(read('package.json'));pkg.scripts.test='node --test';write('package.json',JSON.stringify(pkg,null,2)+'\n');
let r=read('README.md');
if(!r.includes('## Evidence for each requirement')){
 const add=`## Evidence for each requirement
| Requirement | How to check it | Code |
|---|---|---|
| Correct headline numbers | Data quality > Check the numbers; \`npm test\` | \`lib/analytics.js\` |
| Cleaning rules | Data quality page | \`lib/clean.js\` |
| Exceptions | Dashboard > Jobs that need attention | \`lib/analytics.js\` |
| Private enquiries | Sign in with two accounts | \`supabase/schema.sql\` |
| REST API | \`/api/summary?zone=West\`; a mistyped zone returns 400 | \`app/api/summary/route.js\` |
| Health | \`/api/health\` | \`app/api/health/route.js\` |

## Tests and CI
\`npm test\` runs 10 tests covering the totals, cleaning rules, CSV export and API. GitHub Actions runs the tests and the build on every push.

## Data risks to know
- 45 booking dates can be read as day/month or month/day. Totals are unaffected, but for the 41 non-cancelled jobs, monthly revenue allocation may change by up to about ₹94.45 lakh.
- All 80 customers appear under several salespeople, so salesperson rankings show who is named on a job, not who owns the account.
- Exchange rates are fixed assumptions. Production should use invoice-date rates and store both the original and INR amounts for audit.

`;
 const at=r.indexOf('## Run locally');r=at<0?r+'\n'+add:r.slice(0,at)+add+r.slice(at);write('README.md',r)}
let log=read('AI_LOG.md');
if(!log.includes('## Key prompts')){log+=`
## Key prompts
1. "study it carefully then do this assignment for me in one go efficiently." (brief and dataset)
2. "make it best and give everything in one go. use techstacks sar logistics prefer..."
3. "check & make necessary changes." (with an evaluator-style review)
4. "study this project carefully first... implement in ours to strengthen our project." (my earlier Twiggy Genie project: tests, CI and rules in code)
`;write('AI_LOG.md',log)}
console.log('Docs updated');
