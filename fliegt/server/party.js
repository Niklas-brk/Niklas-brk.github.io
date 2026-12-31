import {err,by,rnd,mix,norm,text,mit,go,wahl,draw,top,stich,alle} from './basis.js';
const punkt=(S,i,n=1)=>{const p=by(S,i);if(p)p.s+=n};
const alleRein=S=>S.p.forEach(p=>p.sp=false);

// ---------- Imposter ----------
function impNeu(S,x){
  alleRein(S);S.rnd++;[S.wort,S.tipp]=draw(S,x,'imposter');
  const l=mix(S.p.map(p=>p.i));S.im=l.slice(0,S.cfg.i===2&&l.length>4?2:1);S.ord=mix(l);S.res=null;wahl(S,'imp');
}
function impZu(S){
  const t=stich(S);if(!t)return;
  const i=t[0]||null,hit=!!i&&S.im.includes(i);S.res={v:S.votes,i,hit};go(S,hit?'impg':'impr');
}
function impWert(S){
  const r=S.res;if(!r||r.fertig)return;r.fertig=1;
  if(!r.hit)S.im.forEach(i=>punkt(S,i,2));else if(r.ok)punkt(S,r.i);else S.p.forEach(p=>{if(!p.sp&&!S.im.includes(p.i))p.s++});
}
export const imp={
  min:3,start(S,x){S.rnd=0;impNeu(S,x)},
  act(S,b,me,x,h){
    const ph=S.ph;
    if(b.op==='weiter'){h();if(ph!=='imp')return false;return wahl(S,'impv')}
    if(b.op==='vote'&&ph==='impv'){const t=by(S,b.to);if(me.sp||!t||t.sp||t===me||S.cand&&!S.cand.includes(t.i))return false;S.votes[me.i]=t.i;if(alle(S,mit(S)))impZu(S);return}
    if(b.op==='tally'&&ph==='impv'){h();return impZu(S)}
    if(b.op==='rat'&&ph==='impg'&&me.i===S.res.i){const a=text(b.a,40);if(!a)return false;S.res.a=a;S.res.ok=norm(a)===norm(S.wort);return go(S,'impr')}
    if(b.op==='tally'&&ph==='impg'){h();return go(S,'impr')}
    if(b.op==='zaehlt'&&ph==='impr'){h();if(!S.res.a)return false;S.res.ok=!S.res.ok;return}
    if(b.op==='next'&&ph==='impr'){h();impWert(S);return impNeu(S,x)}
    return false;
  },
  stop:impWert,
  drop(S,x,i){
    S.im=S.im.filter(j=>j!==i);S.ord=S.ord.filter(j=>j!==i);
    if(S.ph==='impr')return;
    if(!S.im.length||mit(S).length<3)return impNeu(S,x);
    if(S.ph==='impv'&&alle(S,mit(S)))impZu(S);
  },
  view(S,me,v){
    const auf=S.ph==='impr',b=S.im.includes(me.i);
    Object.assign(v,{ord:S.ord,ni:S.im.length,bin:b,wort:auf||!b&&!me.sp?S.wort:undefined,tipp:auf||!b||S.cfg.tipp?S.tipp:undefined,im:auf?S.im:undefined});
    if(S.ph==='impg'||auf)v.res=S.res;
  }
};

// ---------- Wer würde eher ----------
const eherNeu=(S,x)=>{S.rnd++;S.satz=draw(S,x,'eher');S.res=null;wahl(S,'eh')};
const eherZu=S=>{const [m,t]=top(S);t.forEach(i=>punkt(S,i));S.res={v:S.votes,t,m};go(S,'ehr')};
export const eher={
  min:3,start(S,x){S.rnd=0;eherNeu(S,x)},
  act(S,b,me,x,h){
    if(S.ph==='eh'){
      if(b.op==='vote'){if(!by(S,b.to))return false;S.votes[me.i]=b.to;if(alle(S,S.p))eherZu(S);return}
      if(b.op==='tally'){h();return eherZu(S)}
      if(b.op==='skip'){h();return eherNeu(S,x)}
    }else if(b.op==='next'){h();return eherNeu(S,x)}
    return false;
  },
  drop(S){if(S.ph==='eh'&&alle(S,S.p))eherZu(S)},
  view(S,me,v){v.satz=S.satz;if(S.ph==='ehr')v.res=S.res}
};

// ---------- Ich hab noch nie ----------
const nieNeu=(S,x)=>{S.rnd++;S.satz=draw(S,x,'nie');S.res=null;wahl(S,'ni')};
const nieZu=S=>{const j=S.p.filter(p=>S.votes[p.i]===1).map(p=>p.i);j.forEach(i=>punkt(S,i));S.res={j,n:S.p.filter(p=>S.votes[p.i]===0).map(p=>p.i)};go(S,'nir')};
export const nie={
  min:2,start(S,x){S.rnd=0;nieNeu(S,x)},
  act(S,b,me,x,h){
    if(S.ph==='ni'){
      if(b.op==='vote'){S.votes[me.i]=b.to?1:0;if(alle(S,S.p))nieZu(S);return}
      if(b.op==='tally'){h();return nieZu(S)}
      if(b.op==='skip'){h();return nieNeu(S,x)}
    }else if(b.op==='next'){h();return nieNeu(S,x)}
    return false;
  },
  drop(S){if(S.ph==='ni'&&alle(S,S.p))nieZu(S)},
  view(S,me,v){v.satz=S.satz;if(S.ph==='nir')v.res=S.res}
};

// ---------- Bluff ----------
const blNeu=(S,x)=>{S.rnd++;S.cur=draw(S,x,'bluff');S.res=null;S.opt=null;wahl(S,'bl')};
function blMix(S){
  const o={};for(const [i,t] of Object.entries(S.votes))(o[norm(t)]=o[norm(t)]||{t,by:[]}).by.push(i);
  const l=Object.values(o);if(!l.length)err('Es hat noch niemand etwas geschrieben.');
  S.opt=mix([...l,{t:S.cur[1],by:null}]);wahl(S,'blc');
}
function blZu(S){
  for(const [i,n] of Object.entries(S.votes)){const o=S.opt[n];if(!o.by)punkt(S,i,2);else o.by.forEach(j=>punkt(S,j))}
  S.res={v:S.votes};go(S,'blr');
}
export const bluff={
  min:3,start(S,x){S.rnd=0;blNeu(S,x)},
  act(S,b,me,x,h){
    if(S.ph==='bl'){
      if(b.op==='rat'){const a=text(b.a,70);if(!a)return false;const n=norm(a),w=norm(S.cur[1]);
        if(!n)err('Schreib ein paar Buchstaben.');if(n===w||w.length>4&&n.includes(w))err('Das ist zu nah an der Wahrheit! Denk dir was anderes aus.');
        S.votes[me.i]=a;if(alle(S,S.p))blMix(S);return}
      if(b.op==='tally'){h();return blMix(S)}
      if(b.op==='skip'){h();return blNeu(S,x)}
    }
    if(S.ph==='blc'){
      if(b.op==='vote'){const o=S.opt[b.to];if(!o||o.by&&o.by.includes(me.i))return false;S.votes[me.i]=b.to;if(alle(S,S.p))blZu(S);return}
      if(b.op==='tally'){h();return blZu(S)}
    }
    if(S.ph==='blr'&&b.op==='next'){h();return S.rnd>=S.cfg.r?go(S,'end'):blNeu(S,x)}
    return false;
  },
  drop(S,x,i){
    if(S.opt)S.opt.forEach(o=>{if(o.by)o.by=o.by.filter(j=>j!==i)});
    if(S.ph==='bl'&&alle(S,S.p))blMix(S);else if(S.ph==='blc'&&alle(S,S.p))blZu(S);
  },
  view(S,me,v){
    v.q=S.cur[0];if(S.ph==='bl')v.mine=S.votes[me.i];
    if(S.ph==='blc')v.opt=S.opt.map(o=>({t:o.t,ich:!!o.by&&o.by.includes(me.i)}));
    if(S.ph==='blr'){v.opt=S.opt;v.res=S.res}
  }
};

// ---------- Wahrheit oder Pflicht ----------
function wpNeu(S){
  if(!S.reihe||!S.reihe.length)S.reihe=mix(S.p.map(p=>p.i));
  S.act=S.reihe.shift();if(!by(S,S.act))return wpNeu(S);
  S.rnd++;S.ch=null;S.satz=null;go(S,'wp');
}
export const wop={
  min:2,start(S){S.rnd=0;S.reihe=[];S.last=null;wpNeu(S)},
  act(S,b,me,x,h){
    if(me.i!==S.act)h();
    const zieh=()=>S.satz=draw(S,x,S.ch==='w'?'wahrheit':'pflicht');
    if(b.op==='ch'&&!S.ch&&['w','p'].includes(b.to)){S.ch=b.to;zieh();S.tausch=false;S.k++;return}
    if(b.op==='swap'&&S.ch&&!S.tausch){S.tausch=true;zieh();S.k++;return}
    if(b.op==='done'&&S.ch){S.last={i:S.act,ok:!!b.ok};if(b.ok)me.i&&punkt(S,S.act);return wpNeu(S)}
    if(b.op==='skip')return wpNeu(S);
    return false;
  },
  drop(S,x,i){S.reihe=S.reihe.filter(j=>j!==i);if(S.act===i)wpNeu(S)},
  view(S,me,v){Object.assign(v,{act:S.act,ch:S.ch,satz:S.satz,last:S.last,tausch:S.tausch})}
};
