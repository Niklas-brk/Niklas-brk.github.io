import {api} from './api.js';
const D=process.env.DATABASE_URL,U='https://'+new URL(D).hostname.replace(/^[^.]+\./,'api.')+'/sql';
const sql=async(query,params)=>{
  const r=await fetch(U,{method:'POST',headers:{'Neon-Connection-String':D},body:JSON.stringify({query,params})});
  const j=await r.json();if(!r.ok)throw new Error('db '+j.message);return j.rows;
};
const hol=f=>fetch('https://niklas-brk.github.io/fliegt/'+f).then(r=>r.json());
let q;const loadQ=()=>q??=Promise.all([hol('fragen.json'),hol('inhalte.json')]).then(([leicht,rest])=>({leicht,...rest})).catch(e=>{q=null;throw e});
const run=api(sql,loadQ),H={'access-control-allow-origin':'*','cache-control':'no-store','content-type':'application/json'};
export default {async fetch(req){
  if(req.method!=='POST')return new Response('{"ok":1}',{headers:H});
  let o;
  try{const t=await req.text();if(t.length>2000)throw new Error('!Zu lang.');o=await run(JSON.parse(t))}
  catch(e){const m=String(e.message);if(m[0]!=='!'){console.error(e);o={e:'Der Server hakt kurz.'}}else o=m[1]==='!'?{e:m.slice(2),gone:1}:{e:m.slice(1)}}
  return new Response(JSON.stringify(o),{headers:H});
}};
