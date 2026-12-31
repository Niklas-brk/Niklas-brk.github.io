// Spielregeln: reine Funktionen auf dem Raum-Zustand S
const err=t=>{throw new Error('!'+t)};
const by=(S,i)=>S.p.find(p=>p.i===i);
const alive=S=>S.p.filter(p=>p.l>0);
const rnd=a=>a[Math.random()*a.length|0];
const uid=()=>crypto.randomUUID().replace(/-/g,'');
const name=n=>{n=String(n??'').trim().replace(/\s+/g,' ').slice(0,16);return n||err('Gib einen Namen ein.')};
export function player(S,n){
  n=name(n);
  if(S.p.length>=12)err('Die Lobby ist voll (12 Leute).');
  if(S.p.some(p=>p.n.toLowerCase()===n.toLowerCase()))err('Der Name ist schon vergeben.');
  const play=S.ph==='lobby',c=[...Array(12).keys()].find(c=>!S.p.some(p=>p.c===c));
  const p={i:uid().slice(0,8),t:uid(),n,c,l:play?3:0,sp:!play,ok:0,all:0,r:[]};
  S.p.push(p);return p;
}
export const fresh=()=>({k:0,ph:'lobby',cfg:{q:2,t:30},p:[],rnd:0,used:[],votes:{},out:[]});
function ask(S,x){
  const a=S.turns[S.ti];let f=x.qs.map((_,i)=>i).filter(i=>!S.used.includes(i));
  if(!f.length){S.used=[];f=x.qs.map((_,i)=>i)}
  const i=rnd(f);S.used.push(i);S.cur=x.qs[i];S.typed='';S.at=x.now;S.ph='q';S.k++;reader(S,x,a);
}
function reader(S,x,a,not){
  const o=S.p.filter(p=>p.i!==a),on=o.filter(p=>x.on.includes(p.i)&&p.i!==not),l=on.length?on:o;
  S.rr=(S.rr||0)+1;S.rd=l.length?l[S.rr%l.length].i:null;
}
function round(S,x,fin){
  S.fin=fin;S.ti=0;S.turns=[];S.last=null;S.p.forEach(p=>p.r=[]);
  if(!fin)S.rnd++;
  for(let j=0;j<(fin?5:S.cfg.q);j++)S.turns.push(...alive(S).map(p=>p.i));
  ask(S,x);
}
function end(S,x){
  if(!S.fin){S.ph='vote';S.votes={};S.cand=null;S.k++;return}
  const a=alive(S),s=a.map(p=>p.r.filter(r=>r[2]).length);
  if(a.length>1&&s[0]===s[1]){S.turns.push(...a.map(p=>p.i));return ask(S,x)}
  if(a.length>1){const v=a[s[0]<s[1]?0:1];v.l=0;S.out.push(v.i)}
  S.ph='win';S.k++;
}
function tally(S){
  const c={};Object.values(S.votes).forEach(i=>c[i]=(c[i]||0)+1);
  const m=Math.max(0,...Object.values(c));if(!m)err('Es hat noch niemand abgestimmt.');
  const top=Object.keys(c).filter(i=>c[i]===m);
  if(top.length>1&&!S.cand){S.cand=top;S.votes={};S.k++;return}
  const i=rnd(top),p=by(S,i);p.l--;if(!p.l)S.out.push(i);
  S.res={v:S.votes,i,lot:top.length>1};S.ph='res';S.k++;
}
function done(S,x){
  const need=S.p.filter(p=>p.l>0||x.on.includes(p.i));
  if(need.length&&need.every(p=>S.votes[p.i]))tally(S);
}
function after(S,x){const n=alive(S).length;n<2?(S.ph='win',S.k++):n===2?(S.ph='fi',S.k++):round(S,x,false)}
export const hostOf=(S,on)=>{const o=S.p.filter(p=>on.includes(p.i));return(o.find(p=>p.i===S.h)||o[0]||S.p[0])?.i};
function remove(S,x,i){
  const cur=S.ph==='q'&&S.turns[S.ti]===i,ing=S.ph!=='lobby'&&S.ph!=='win',was=by(S,i).l>0;
  S.p=S.p.filter(p=>p.i!==i);S.out=S.out.filter(o=>o!==i);
  delete S.votes[i];for(const v in S.votes)if(S.votes[v]===i)delete S.votes[v];
  if(S.cand){S.cand=S.cand.filter(c=>c!==i);if(S.cand.length<2)S.cand=null}
  if(!ing||!S.p.length)return;
  if(alive(S).length<2){S.ph='win';S.k++;return}
  if(S.ph==='fi'||S.ph==='res')return;
  if(was&&alive(S).length===2&&!S.fin){S.ph='fi';S.k++;return}
  if(S.ph==='vote')return done(S,x);
  S.turns=S.turns.filter((t,j)=>j<S.ti||t!==i);
  if(cur)S.ti<S.turns.length?ask(S,x):end(S,x);
  else if(S.rd===i)reader(S,x,S.turns[S.ti]);
}
// b: Anfrage, me: Spieler, x: {qs,on,now}. Rückgabe false = nichts ändern
export function act(S,b,me,x){
  const host=hostOf(S,x.on)===me.i,h=()=>host||err('Das darf nur der Host.');
  if(b.op==='kick'){h();if(b.to===me.i||!by(S,b.to))return false;return remove(S,x,b.to)}
  if(b.op==='leave')return remove(S,x,me.i);
  if(b.k!==S.k)return false;
  const active=S.ph==='q'&&S.turns[S.ti],judge=me.i===S.rd;
  switch(b.op){
    case'cfg':h();if(S.ph!=='lobby')return false;if([1,2,3].includes(b.q))S.cfg.q=b.q;if([0,20,30,60].includes(b.t))S.cfg.t=b.t;return;
    case'start':h();if(S.ph!=='lobby')return false;if(S.p.length<3)err('Ihr braucht mindestens drei Leute.');
      S.rnd=0;S.out=[];S.res=null;S.p.forEach(p=>Object.assign(p,{l:3,sp:false,ok:0,all:0}));return round(S,x,false);
    case'typed':if(active!==me.i)return false;S.typed=String(b.a??'').trim().slice(0,60);return;
    case'judge':{if(!active||!judge)return false;const p=by(S,active),ok=!!b.ok;
      p.r.push([S.cur[0],S.cur[1],ok,S.typed]);p.all++;p.ok+=ok;S.last={i:active,q:S.cur[0],a:S.cur[1],ok,by:me.i};S.ti++;
      return S.ti<S.turns.length?ask(S,x):end(S,x)}
    case'skip':if(!active||!judge)return false;return ask(S,x);
    case'take':h();if(!active)return false;if(active===me.i)reader(S,x,active,S.rd);else S.rd=me.i;S.k++;return;
    case'flip':{if(!S.last||S.last.by!==me.i||!['q','vote'].includes(S.ph))return false;const p=by(S,S.last.i);if(!p)return false;
      const r=p.r[p.r.length-1];S.last.ok=r[2]=!r[2];p.ok+=r[2]?1:-1;return}
    case'vote':{if(S.ph!=='vote')return false;const t=by(S,b.to);
      if(!t||t.l<1||t.i===me.i||S.cand&&!S.cand.includes(t.i))return false;S.votes[me.i]=t.i;return done(S,x)}
    case'tally':h();return S.ph==='vote'?tally(S):false;
    case'next':h();if(S.ph==='res')return after(S,x);if(S.ph==='fi')return round(S,x,true);
      if(S.ph==='win'){S.ph='lobby';S.fin=false;S.last=null;S.out=[];S.p.forEach(p=>Object.assign(p,{l:3,sp:false,r:[]}));S.k++;return}return false;
  }
  return false;
}
export function view(S,me,x){
  const v={k:S.k,ph:S.ph,cfg:S.cfg,rnd:S.rnd,fin:!!S.fin,me:me.i,host:hostOf(S,x.on),
    p:S.p.map(p=>({i:p.i,n:p.n,c:p.c,l:p.l,sp:p.sp,ok:p.ok,all:p.all,f:S.fin?p.r.filter(r=>r[2]).length:0,...(S.ph==='vote'?{w:p.r.filter(r=>!r[2]),m:p.r.length}:{})}))};
  if(S.ph==='q')Object.assign(v,{act:S.turns[S.ti],ti:S.ti,n:S.turns.length,q:S.cur[0],a:me.i===S.rd?S.cur[1]:undefined,rd:S.rd,typed:S.typed,left:S.cfg.t?S.at+S.cfg.t*1000-x.now:0});
  if(S.ph==='q'||S.ph==='vote')v.last=S.last;
  if(S.ph==='vote')Object.assign(v,{voted:Object.keys(S.votes),mine:S.votes[me.i],cand:S.cand});
  if(S.ph==='res')v.res=S.res;
  if(S.ph==='win')v.out=S.out;
  return v;
}
