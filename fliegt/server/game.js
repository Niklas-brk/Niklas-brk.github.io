// Lobby, Rechte und Spielauswahl. Zustand S liegt als JSON in Postgres.
import {err,by,uid,go,text} from './basis.js';
import dumm from './dumm.js';import wolf from './wolf.js';import {imp,eher,nie,bluff,wop} from './party.js';
const G={dumm,imp,wolf,eher,nie,bluff,wop};
const CFG={q:[1,2,3],t:[0,20,30,60],d:['leicht','mittel','schwer'],i:[1,2],tipp:[0,1],r:[3,5,8],dr:[0,1]};
const spiel=S=>G[S.g||'dumm'];
export function player(S,n){
  n=text(n,16)||err('Gib einen Namen ein.');
  if(S.p.length>=12)err('Die Lobby ist voll (12 Leute).');
  if(S.p.some(p=>p.n.toLowerCase()===n.toLowerCase()))err('Der Name ist schon vergeben.');
  const g=S.g||'dumm',mit=S.ph==='lobby'||['eher','nie','bluff','wop'].includes(g),c=[...Array(12).keys()].find(c=>!S.p.some(p=>p.c===c));
  const p={i:uid().slice(0,8),t:uid(),n,c,l:g!=='dumm'||mit?3:0,sp:!mit,ok:0,all:0,s:0,r:[]};
  S.p.push(p);return p;
}
export const fresh=()=>({k:0,ph:'lobby',g:'dumm',cfg:{q:2,t:30,d:'mittel',i:1,tipp:1,r:5,dr:0},p:[],rnd:0,used:{},votes:{},out:[]});
export const hostOf=(S,on)=>{const o=S.p.filter(p=>on.includes(p.i));return(o.find(p=>p.i===S.h)||o[0]||S.p[0])?.i};
function lobby(S){
  S.fin=false;S.last=null;S.out=[];S.votes={};S.res=null;S.hunt=null;
  S.p.forEach(p=>{Object.assign(p,{l:3,sp:false,r:[],s:0});delete p.ro;delete p.a});go(S,'lobby');
}
function remove(S,x,i){
  const p=by(S,i);S.p=S.p.filter(q=>q!==p);
  if(S.ph==='lobby'||S.ph==='end'||!S.p.length)return;
  delete S.votes[i];
  if(S.ph!=='blc')for(const v in S.votes)if(S.votes[v]===i)delete S.votes[v];
  if(S.cand){S.cand=S.cand.filter(c=>c!==i);if(S.cand.length<2)S.cand=null}
  if((S.g||'dumm')!=='dumm'&&S.g!=='wolf'&&S.p.length<spiel(S).min)return lobby(S);
  spiel(S).drop(S,x,i,p);
}
// Rückgabe false = nichts ändern. x: {db,on,now}
export function act(S,b,me,x){
  const host=hostOf(S,x.on)===me.i,h=()=>host||err('Das darf nur der Host.');
  if(b.op==='kick'){h();if(b.to===me.i||!by(S,b.to))return false;return remove(S,x,b.to)}
  if(b.op==='leave')return remove(S,x,me.i);
  if(b.op==='stop'){h();if(S.ph==='lobby')return false;
    if(S.ph!=='end'&&spiel(S).stop)spiel(S).stop(S);
    return S.ph!=='end'&&['imp','eher','nie','bluff','wop'].includes(S.g)&&S.p.some(p=>p.s)?go(S,'end'):lobby(S)}
  if(b.k!==S.k)return false;
  if(b.op==='next'&&['end','win','we'].includes(S.ph)){h();return lobby(S)}
  if(S.ph==='lobby'){
    if(b.op==='cfg'){h();if(G[b.g])S.g=b.g;for(const c in CFG)if(CFG[c].includes(b[c]))S.cfg[c]=b[c];return}
    if(b.op==='start'){h();const g=spiel(S);if(S.p.length<g.min)err(`Dafür braucht ihr mindestens ${g.min} Leute.`);
      S.p.forEach(p=>{p.sp=false;p.s=0;p.r=[]});return g.start(S,x)}
    return false;
  }
  return spiel(S).act(S,b,me,x,h);
}
export function view(S,me,x){
  const v={k:S.k,ph:S.ph,g:S.g||'dumm',cfg:S.cfg,rnd:S.rnd,fin:!!S.fin,me:me.i,host:hostOf(S,x.on),
    p:S.p.map(p=>({i:p.i,n:p.n,c:p.c,l:p.l,sp:p.sp,ok:p.ok,all:p.all,s:p.s||0,f:0}))};
  if(S.ph==='lobby'||S.ph==='end')return v;
  const geheim=S.g==='bluff'&&S.ph==='bl';
  Object.assign(v,{voted:Object.keys(S.votes),mine:geheim?undefined:S.votes[me.i],cand:S.cand});
  if(S.ph==='res')v.res=S.res;
  spiel(S).view(S,me,v,x);
  return v;
}
