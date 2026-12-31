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
