'use client';
import {useState} from 'react';
import Table from './table.jsx';
import {FILTERS,value,apply,stats,group,KINDS,inr,num} from '../lib/analytics.js';
import {ASOF,RATES} from '../lib/clean.js';
export default function Dashboard({rows}){
 const [f,setF]=useState({}),[ex,setEx]=useState('all'),[sort,setSort]=useState('rev');
 const a=apply(rows,f),s=stats(a);
 const flagged=a.map(r=>({r,why:Object.keys(KINDS).filter(k=>KINDS[k][1](r))})).filter(x=>x.why.length&&(ex==='all'||x.why.includes(ex))).sort((x,y)=>y.r.rev-x.r.rev);
 const late=a.filter(KINDS.late[1]),chase=group(late,'customer').sort((x,y)=>y.rev-x.rev);
 const worst=k=>group(a,k).filter(g=>g.gpPct!=null).sort((x,y)=>x.gpPct-y.gpPct)[0];
 const z=worst('zone'),b=worst('branch');
 const compare=(key,title)=><><h2>{title}</h2><Table head={['Name','Revenue','Gross profit','GP %','vs overall','Jobs','Days to pay']} rows={group(a,key).sort((x,y)=>y[sort]-x[sort]).map(g=>{const d=g.gpPct-s.gpPct;return [g.name,inr(g.rev),inr(g.gp),num(g.gpPct,'%'),<span className={d<0?'bad':''}>{d>=0?'+':''}{num(d,' pts')}</span>,g.jobs,num(g.payDays)]})}/></>;
 const csv=()=>{const text=['job_no,problem,branch,salesperson,customer,revenue_inr,gp_inr',...flagged.map(({r,why})=>[r.job_no,why.map(k=>KINDS[k][0].replace(',','')).join('; '),r.branch,r.salesperson,r.customer,Math.round(r.rev),Math.round(r.gp)].join(','))].join('\n');
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));l.download='exceptions.csv';l.click()};
 return <>
 <div className="row">{FILTERS.map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)}<select value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})}><option value="">All</option>{[...new Set(rows.map(r=>value(r,k)))].sort().map(v=><option key={v}>{v}</option>)}</select></label>)}<button onClick={()=>{setF({});setEx('all')}}>Clear filters</button></div>
 {a.length>0&&<div className="brief"><p>Lowest margin zone: <b>{z?.name}</b> at {num(z?.gpPct,'%')}. Lowest margin branch: <b>{b?.name}</b> at {num(b?.gpPct,'%')}. Overall: {num(s.gpPct,'%')}.</p>
 <p><b className="bad">{inr(stats(late).rev)}</b> is unpaid for over 60 days{chase[0]&&<>; the largest share by customer is <b>{chase[0].name}</b> ({inr(chase[0].rev)})</>}.</p></div>}
 <div className="kpis">{[['Revenue',inr(s.rev)],['Gross profit',inr(s.gp)],['GP %',num(s.gpPct,'%')],['Jobs',s.jobs],['Avg days to payment',num(s.payDays)]].map(([k,v])=><div key={k}><span className="mute">{k}</span><b>{v}</b></div>)}</div>
 <p className="mute">Cancelled jobs excluded. Month is booking month; some booking dates are ambiguous (see Data quality). Payment days cover paid invoices only. Ageing as of {ASOF}. USD ₹{RATES.USD}, AED ₹{RATES.AED}.</p>
 <h2>Month on month</h2><Table head={['Month','Revenue','Gross profit','GP %','Jobs']} rows={group(a,'month').sort((x,y)=>x.name.localeCompare(y.name)).map(g=>[g.name,inr(g.rev),inr(g.gp),num(g.gpPct,'%'),g.jobs])}/>
 <div className="row"><label>Rank comparisons by<select value={sort} onChange={e=>setSort(e.target.value)}><option value="rev">Revenue</option><option value="gp">Gross profit</option></select></label></div>
 {compare('zone','Zones')}{compare('branch','Branches')}
 <h2>Chase these customers first</h2><Table head={['Customer','Overdue','Invoices']} rows={chase.slice(0,10).map(c=>[c.name,inr(c.rev),c.jobs])}/>
 <h2>Jobs that need attention</h2><div className="row">{Object.entries(KINDS).map(([k,[n,test]])=><button key={k} aria-pressed={ex===k} onClick={()=>setEx(k)}><b className="bad">{a.filter(test).length}</b> {n}</button>)}<button onClick={()=>setEx('all')}>Show all</button><button onClick={csv}>Download list</button></div>
 <Table head={['Job','Problem','Branch','Salesperson','Customer','Revenue','Gross profit']} rows={flagged.map(({r,why})=>[r.job_no,why.map(k=>KINDS[k][0]).join(', '),r.branch,r.salesperson,r.customer,inr(r.rev),inr(r.gp)])}/>
 {compare('salesperson','Salesperson ranking')}
 </>}
