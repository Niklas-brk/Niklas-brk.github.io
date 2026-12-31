import {act,view,player,fresh,hostOf} from './game.js';
// sql(text, params) -> rows ; loadQ() -> [[Frage, Antwort], ...]
export function api(sql,loadQ){
  const AB='ABCDEFGHJKLMNPRSTUVWXYZ',code=()=>Array.from({length:4},()=>AB[Math.random()*AB.length|0]).join('');
  const J=s=>typeof s==='string'?JSON.parse(s):s;
  const read=async(r,pid)=>{
    const [x]=await sql(`select v, state::text as s, (select coalesce(json_agg(pid),'[]')::text from seen where room=$1 and ts>now()-interval '30 seconds') as o from rooms where code=$1`,[r]);
    if(!x)throw new Error('!!Diese Lobby gibt es nicht (mehr).');
    const on=J(x.o);if(pid&&!on.includes(pid))on.push(pid);
    return{v:Number(x.v),S:J(x.s),on};
  };
  const ping=(r,p)=>sql(`insert into seen(room,pid) select $1,$2 where exists(select 1 from rooms where code=$1) on conflict(room,pid) do update set ts=now() where seen.ts<now()-interval '8 seconds'`,[r,p]);
  const auth=(S,b)=>S.p.find(p=>p.i===b.id&&p.t===b.tok)||(()=>{throw new Error('!!Du bist nicht mehr in dieser Lobby.')})();
  async function change(r,pid,fn){
    for(let n=0;n<12;n++){
      const {v,S,on}=await read(r,pid),res=fn(S,on);
      if(res===false)return{v,S,on};
      const u=await sql(`update rooms set state=$1::jsonb,v=v+1,ts=now() where code=$2 and v=$3 returning v`,[JSON.stringify(S),r,v]);
      if(u.length)return{v:v+1,S,on,res};
      await new Promise(r=>setTimeout(r,20+Math.random()*60*(n+1)));
    }
    throw new Error('!Gerade viel los, tipp nochmal.');
  }
  const out=(o,me)=>({v:o.v,on:o.on,...view(o.S,me,{on:o.on,now:Date.now()})});
  return async function(b){
    const r=String(b.room??'').toUpperCase().trim();
    if(b.op==='new'){
      await sql(`delete from rooms where ts<now()-interval '1 day'`,[]);
      const [{n}]=await sql('select count(*)::int as n from rooms',[]);
      if(Number(n)>2000)throw new Error('!Gerade sind zu viele Lobbys offen.');
      const S=fresh(),p=player(S,b.n);S.h=p.i;
      for(let i=0;i<6;i++){
        const c=code(),u=await sql(`insert into rooms(code,state) values($1,$2::jsonb) on conflict do nothing returning v`,[c,JSON.stringify(S)]);
        if(u.length){await ping(c,p.i);return{room:c,id:p.i,tok:p.t}}
      }
      throw new Error('!Hat nicht geklappt, nochmal bitte.');
    }
    if(!/^[A-Z]{4}$/.test(r))throw new Error('!Der Code hat vier Buchstaben.');
    if(b.op==='join'){
      const o=await change(r,null,S=>player(S,b.n));await ping(r,o.res.i);
      return{room:r,id:o.res.i,tok:o.res.t};
    }
    if(b.op==='poll'){
      const o=await read(r,b.id),me=auth(o.S,b);await ping(r,me.i);
      return b.v===o.v?{v:o.v,same:1,on:o.on,host:hostOf(o.S,o.on)}:out(o,me);
    }
    const qs=await loadQ();
    const o=await change(r,b.id,(S,on)=>act(S,b,auth(S,b),{qs,on,now:Date.now()}));
    const me=o.S.p.find(p=>p.i===b.id);
    return me?out(o,me):{gone:1};
  };
}
