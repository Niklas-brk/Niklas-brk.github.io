import {err,by,rnd,mix,mit,go,wahl,stich} from './basis.js';
// Rollen: w Werwolf, s Seherin, h Hexe, j Jäger, d Dorfbewohner. p.ro Rolle, p.a lebt
const leb=(S,r)=>S.p.filter(p=>p.a&&(!r||p.ro===r));
const wach=(S,l)=>l.length>0&&l.every(p=>S.votes[p.i]!==undefined);
function tot(S,i){const p=by(S,i);if(!p||!p.a)return;p.a=false;S.dead.push(i);S.grab.push(i);if(p.ro==='j')S.hunt=i}
function sieg(S){
  const w=leb(S,'w').length,n=leb(S).length;
  if(w&&w<n-w)return false;
  S.win=w?'w':'d';go(S,'we');return true;
}
function nacht(S){S.night++;S.vic=null;S.dead=[];S.res=null;wahl(S,'wn')}
function opfer(S,zwang){
  const w=leb(S,'w').map(p=>S.votes[p.i]).filter(Boolean);
  if(new Set(w).size>1&&!zwang)return false;
  S.vic=w.length?rnd(w):null;
  const h=leb(S,'h')[0];
  if(h&&(S.heil&&S.vic||S.gift))return go(S,'wh'),true;
  morgen(S);return true;
}
function morgen(S,to){if(S.vic)tot(S,S.vic);if(to)tot(S,to);S.vic=null;go(S,'wd')}
function lynch(S){
  const t=stich(S);if(!t)return;
  S.dead=[];S.res={v:S.votes,i:t[0]||null};if(t[0])tot(S,t[0]);go(S,'wx');
}
function pruef(S){
  if(S.ph==='wr'&&wach(S,mit(S)))nacht(S);
  else if(S.ph==='wn'&&wach(S,leb(S)))opfer(S);
  else if(S.ph==='wv'&&wach(S,leb(S)))lynch(S);
}
export default{
  min:4,
  start(S){
    const n=S.p.length,r=[...Array(n>10?3:n>6?2:1).fill('w'),'s'];if(n>4)r.push('h');if(n>6)r.push('j');while(r.length<n)r.push('d');
    const m=mix(r);S.p.forEach((p,i)=>{p.ro=m[i];p.a=true});
    Object.assign(S,{night:0,heil:true,gift:true,know:[],grab:[],dead:[],hunt:null,win:null,res:null});wahl(S,'wr');
  },
  act(S,b,me,x,h){
    const t=by(S,b.to),ph=S.ph;
    if(b.op==='jag'&&S.hunt===me.i){if(!t||!t.a)return false;S.hunt=null;tot(S,t.i);S.k++;return}
    if(b.op==='ok'&&ph==='wr'){if(me.sp)return false;S.votes[me.i]=1;return pruef(S)}
    if(b.op==='vote'&&me.a&&t&&t.a&&t!==me){
      if(ph==='wn'){
        if(me.ro==='w'&&t.ro==='w')return false;
        if(me.ro==='s'){if(S.votes[me.i])return false;S.know.push([t.i,t.ro==='w'])}
        S.votes[me.i]=t.i;return pruef(S);
      }
      if(ph==='wv'){if(S.cand&&!S.cand.includes(t.i))return false;S.votes[me.i]=t.i;return pruef(S)}
      return false;
    }
    if(b.op==='hexe'&&ph==='wh'&&me.a&&me.ro==='h'){
      if(b.heil&&S.heil&&S.vic){S.heil=false;S.vic=null}
      let g=null;if(b.to&&S.gift){if(!t||!t.a||t===me)return false;S.gift=false;g=t.i}
      return morgen(S,g);
    }
    if(b.op==='tally'){h();
      if(S.hunt){S.hunt=null;S.k++;return}
      if(ph==='wr')return nacht(S);
      if(ph==='wn'){opfer(S,true);return}
      if(ph==='wh')return morgen(S);
      if(ph==='wv')return lynch(S);
      return false}
    if(b.op==='next'){h();if(S.hunt)return false;
      if(ph==='wd')return sieg(S)?undefined:wahl(S,'wv');
      if(ph==='wx')return sieg(S)?undefined:nacht(S)}
    return false;
  },
  drop(S,x,i){
    if(S.ph==='we')return;
    if(S.hunt===i)S.hunt=null;if(S.vic===i)S.vic=null;
    if(!leb(S,'w').length||leb(S).length<2)return sieg(S);
    if(S.ph==='wh'&&!leb(S,'h').length)return morgen(S);
    pruef(S);
  },
  view(S,me,v){
    const auf=S.ph==='we'||me.sp||!me.a;
    v.p.forEach((q,j)=>{const p=S.p[j];q.a=!!p.a;
      if(auf||p===me||!p.a||me.ro==='w'&&p.ro==='w')q.ro=p.ro;
      if(S.ph==='wn'&&me.ro==='w'&&p.ro==='w')q.zu=S.votes[p.i]});
    const rn={};S.p.forEach(p=>{if(p.ro)rn[p.ro]=(rn[p.ro]||0)+1});
    Object.assign(v,{ro:me.ro,lebt:!!me.a,night:S.night,dead:S.dead,hunt:S.hunt,rollen:rn});
    if(me.ro==='s')v.know=S.know;
    if(S.ph==='wh')v.hexe=me.ro==='h'&&me.a?{vic:S.vic,heil:S.heil,gift:S.gift}:null;
    if(S.ph==='wx')v.res=S.res;
    if(S.ph==='we'){v.win=S.win;v.grab=S.grab}
    if(S.ph==='wn'){v.voted=[];if(!me.a)v.mine=undefined} // nachts nicht verraten, wer noch wach ist
  }
};
