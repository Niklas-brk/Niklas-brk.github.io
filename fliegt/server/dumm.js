import {err,by,rnd,go,draw,top} from './basis.js';
const alive=S=>S.p.filter(p=>p.l>0);
function ask(S,x){
  const a=S.turns[S.ti];S.cur=draw(S,x,S.cfg.d||'leicht');S.typed='';S.at=x.now;go(S,'q');reader(S,x,a);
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
  if(!S.fin){S.votes={};S.cand=null;return go(S,'vote')}
  const a=alive(S),s=a.map(p=>p.r.filter(r=>r[2]).length);
  if(a.length>1&&s[0]===s[1]){S.turns.push(...a.map(p=>p.i));return ask(S,x)}
  if(a.length>1){const v=a[s[0]<s[1]?0:1];v.l=0;S.out.push(v.i)}
  go(S,'win');
}
function tally(S){
  const [,t]=top(S);
  if(t.length>1&&!S.cand){S.cand=t;S.votes={};S.k++;return}
  const i=rnd(t),p=by(S,i);p.l--;if(!p.l)S.out.push(i);
  S.res={v:S.votes,i,lot:t.length>1};go(S,'res');
}
function done(S,x){
  const n=S.p.filter(p=>p.l>0||x.on.includes(p.i));
  if(n.length&&n.every(p=>S.votes[p.i]))tally(S);
}
export default{
  min:3,
  start(S,x){S.rnd=0;S.out=[];S.res=null;S.p.forEach(p=>Object.assign(p,{l:3,ok:0,all:0}));round(S,x,false)},
  act(S,b,me,x,h){
    const active=S.ph==='q'&&S.turns[S.ti],judge=me.i===S.rd;
    switch(b.op){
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
      case'next':h();if(S.ph==='res'){const n=alive(S).length;return n<2?go(S,'win'):n===2?go(S,'fi'):round(S,x,false)}
        return S.ph==='fi'?round(S,x,true):false;
    }
    return false;
  },
  drop(S,x,i,p){
    const cur=S.ph==='q'&&S.turns[S.ti]===i;S.out=(S.out||[]).filter(o=>o!==i);
    if(S.ph==='win')return;
    if(alive(S).length<2)return go(S,'win');
    if(S.ph==='fi'||S.ph==='res')return;
    if(p.l>0&&alive(S).length===2&&!S.fin)return go(S,'fi');
    if(S.ph==='vote')return done(S,x);
    S.turns=S.turns.filter((t,j)=>j<S.ti||t!==i);
    if(cur)S.ti<S.turns.length?ask(S,x):end(S,x);
    else if(S.rd===i)reader(S,x,S.turns[S.ti]);
  },
  view(S,me,v,x){
    v.p.forEach((q,j)=>{const p=S.p[j];if(S.fin)q.f=p.r.filter(r=>r[2]).length;if(S.ph==='vote'){q.w=p.r.filter(r=>!r[2]);q.m=p.r.length}});
    if(S.ph==='q')Object.assign(v,{act:S.turns[S.ti],ti:S.ti,n:S.turns.length,q:S.cur[0],a:me.i===S.rd?S.cur[1]:undefined,rd:S.rd,typed:S.typed,left:S.cfg.t?S.at+S.cfg.t*1000-x.now:0});
    if(S.ph==='q'||S.ph==='vote')v.last=S.last;
    if(S.ph==='win')v.out=S.out;
  }
};
