import {load} from '../../../lib/load.js';import {apply,stats,FILTERS} from '../../../lib/analytics.js';
export function GET(req){const q=new URL(req.url).searchParams;
 const f=Object.fromEntries(FILTERS.map(k=>[k,q.get(k)||'']));
 return Response.json({filters:f,...stats(apply(load().live,f))})}
