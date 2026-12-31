// Gemeinsame Helfer für alle Spiele
export const err=t=>{throw new Error('!'+t)};
export const by=(S,i)=>S.p.find(p=>p.i===i);
export const rnd=a=>a[Math.random()*a.length|0];
export const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const uid=()=>crypto.randomUUID().replace(/-/g,'');
export const norm=s=>String(s??'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/^(der|die|das|ein|eine|einen)\s+/,'').replace(/[^a-z0-9]/g,'');
export const text=(s,n)=>String(s??'').trim().replace(/\s+/g,' ').slice(0,n);
export const mit=S=>S.p.filter(p=>!p.sp);
export const go=(S,ph)=>{S.ph=ph;S.k++};
export const wahl=(S,ph)=>{S.votes={};S.cand=null;go(S,ph)};
// zieht etwas aus einer Liste, Wiederholung erst wenn alles dran war
export function draw(S,x,key){
  if(Array.isArray(S.used))S.used={leicht:S.used};
  const l=x.db[key],u=S.used[key]=S.used[key]||[];let f=l.map((_,i)=>i).filter(i=>!u.includes(i));
  if(!f.length){u.length=0;f=l.map((_,i)=>i)}
  const i=rnd(f);u.push(i);return l[i];
}
// zählt Stimmen: [meiste, [wer]]
export function top(S){
  const c={};Object.values(S.votes).forEach(i=>c[i]=(c[i]||0)+1);
  const m=Math.max(0,...Object.values(c));if(!m)err('Es hat noch niemand abgestimmt.');
  return[m,Object.keys(c).filter(i=>c[i]===m)];
}
// Mehrheit mit einer Stichwahl; null = es wird nochmal gewählt, [] = wieder Gleichstand
export function stich(S){
  const [,t]=top(S);
  if(t.length>1&&!S.cand){S.cand=t;S.votes={};S.k++;return null}
  return t.length>1?[]:t;
}
export const alle=(S,l)=>l.length>0&&l.every(p=>S.votes[p.i]!==undefined);
