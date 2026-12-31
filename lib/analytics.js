import {days,ASOF} from './clean.js';
export const FILTERS=['month','zone','branch','salesperson','mode','direction'];
export const value=(r,k)=>k==='month'?r.booked.slice(0,7):r[k];
export const apply=(rows,f)=>rows.filter(r=>FILTERS.every(k=>!f[k]||value(r,k)===f[k]));
export function stats(a){let rev=0,gp=0,d=0,p=0;for(const r of a){rev+=r.rev;gp+=r.gp;if(r.paid&&r.invoiced){p++;d+=days(r.invoiced,r.paid)}}
 return {jobs:a.length,rev,gp,gpPct:rev?100*gp/rev:null,payDays:p?d/p:null}}
export const group=(a,k)=>Object.entries(a.reduce((m,r)=>((m[value(r,k)]??=[]).push(r),m),{})).map(([name,v])=>({name,...stats(v)}));
export const KINDS={neg:['Negative margin',r=>r.gp<0],late:['Unpaid over 60 days',r=>Boolean(r.invoiced&&!r.paid&&days(r.invoiced,ASOF)>60)],noinv:['Delivered, no invoice',r=>r.status==='Delivered'&&!r.invoiced]};
export const inr=n=>{const a=Math.abs(n);return (n<0?'−':'')+'₹'+(a>=1e7?(a/1e7).toFixed(2)+' Cr':a>=1e5?(a/1e5).toFixed(2)+' L':Math.round(a).toLocaleString('en-IN'))};
export const num=(n,s='')=>n==null?'–':n.toFixed(1)+s;
// Quote fields for CSV, and stop spreadsheet programs running a text cell as a formula
export const toCSV=rows=>rows.map(r=>r.map(c=>{let v=String(c??'');if(typeof c==='string'&&/^[=+\-@\t\r]/.test(v))v="'"+v;return /[",\n\r]/.test(v)?`"${v.replace(/"/g,'""')}"`:v}).join(',')).join('\r\n');
// Totals must agree however the jobs are split
export function reconcile(D){const all=stats(D.live),same=(a,b)=>Math.abs(a-b)<1;
 const split=k=>{const g=group(D.live,k);return same(g.reduce((s,x)=>s+x.rev,0),all.rev)&&same(g.reduce((s,x)=>s+x.gp,0),all.gp)};
 const last=D.bridge.at(-1);
 return [['Zones add up to the total',split('zone')],['Branches add up to the total',split('branch')],['Salespeople add up to the total',split('salesperson')],['Months add up to the total',split('month')],
  ['Cleaning steps end at the dashboard figure',same(last.rev,all.rev)&&same(last.gp,all.gp)],['No job number counted twice',new Set(D.rows.map(r=>r.job_no)).size===D.rows.length]]}
