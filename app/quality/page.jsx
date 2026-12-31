import {load} from '../../lib/load.js';import {inr} from '../../lib/analytics.js';import Table from '../table.jsx';
const DQ={
dup:['Exact duplicate rows','Excluded, keeping one copy, so money is not counted twice.','Yes'],
date:['Booking dates in month/day order','Fixed when the day is over 12, the date is outside Sep–Nov, or swapping resolves an earlier invoice date. Some swaps cannot be detected.','Yes'],
early:['Invoice dated before booking','Flagged, not changed: we cannot tell which date is wrong.','Yes'],
name:['Salesperson spelled several ways','Fixed spacing and case; mapped Priya N and Rahul S to the matching Mumbai owners.','Yes'],
zone:['Pune booked under North','Fixed to West, matching the other Pune rows.','Yes'],
tenRev:['Revenue about 10× cost','Revenue divided by 10. An inference the branch must confirm.','Yes, urgent'],
tenCost:['Cost about 10× revenue','Cost divided by 10. An inference the branch must confirm.','Yes, urgent'],
fx:['Amounts in USD or AED','Converted at fixed rates; finance should supply invoice-date rates.','Ask for the rate'],
cancel:['Cancelled with zero value','Excluded from all figures.','No'],
cancelValue:['Cancelled but carrying value','Excluded. Confirm no cancellation fee was billed.','Yes'],
noInv:['Delivered but not invoiced','Kept and listed as an exception.','Yes']};
export default function Quality(){const D=load();return <>
<h2>Effect on headline numbers</h2><Table head={['Step','Revenue','Gross profit']} rows={D.bridge.map(b=>[b.label,inr(b.rev),inr(b.gp)])}/>
<p>{D.raw.length} rows in the file, {D.rows.length} unique, {D.live.length} not cancelled.</p>
{Object.entries(DQ).map(([k,[title,how,back]])=>{const v=D.issues[k]||[];return <section key={k}><h2>{title}: {v.length} rows</h2><p>{how} <b>Send to branch:</b> {back}.</p>
<Table head={['Job','Booked','Invoiced','Branch','Zone','Salesperson','Revenue','Cost','Currency','Status']} rows={v.slice(0,3).map(r=>[r.job_no,r.booking_date,r.invoice_date,r.branch,r.zone,r.salesperson,r.revenue,r.cost,r.currency,r.status])}/></section>})}
<h2>Customer ownership is unclear</h2><p>Customers appear under several salespeople although the brief calls the salesperson the owner. Left as recorded. <b>Send to branch:</b> yes, agree one owner per customer.</p></>}
