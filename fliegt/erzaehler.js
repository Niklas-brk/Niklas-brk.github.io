// Erzähler für Werwolf: fertige Aufnahmen aus stimme/<m|w>/, läuft nur auf Handys, auf denen er an ist.
window.Erzaehler=(()=>{
'use strict';
const NAMEN='rolle1 rolle2 nacht1 nacht2 nacht3 nacht4 warten hexe1 hexe2 tot1 tot2 tot3 mehrere alle1 alle2 ist_w ist_s ist_h ist_j ist_d reden1 reden2 jaeger schuss wahl1 wahl2 stich urteil1 urteil2 treffer uneinig sieg_w sieg_d'.split(' ');
const STILLE='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const au=new Audio();au.preload='auto';au.setAttribute('playsinline','');
let wahl=null;try{wahl=localStorage.getItem('ddf-stimme')}catch(e){} // 'm', 'w', '0' oder null = Host an, Rest aus
let frei=false,stumm=false,reihe=[],letzte=[],szene='',totVor=0,timer=0,pause=0,blobs={},neu=()=>{},art='m';
const stimme=host=>wahl===null?(host?'m':'0'):wahl;
const url=(s,n)=>blobs[s+n]||`stimme/${s}/${n}.mp3`;
function laden(s){if(s==='0'||blobs['_'+s])return;blobs['_'+s]=1;
  // nacheinander, damit das Spiel selbst nicht warten muss
  NAMEN.reduce((p,n)=>p.then(()=>fetch(`stimme/${s}/${n}.mp3`)).then(r=>r.ok?r.blob():null).then(b=>{if(b)blobs[s+n]=URL.createObjectURL(b.type.startsWith('audio')?b:new Blob([b],{type:'audio/mpeg'}))}).catch(()=>{}),Promise.resolve());
}
function weiter(){
  clearTimeout(pause);const n=reihe.shift();if(!n)return;
  au.src=url(n[0],n[1]);const p=au.play();
  if(p)p.then(()=>{frei=true;if(stumm){stumm=false;neu()}}).catch(e=>{if(e.name==='NotAllowedError'){reihe.unshift(n);stumm=true;neu()}else if(e.name!=='AbortError')weiter()});
}
au.addEventListener('ended',()=>{if(reihe.length)pause=setTimeout(weiter,450)});
au.addEventListener('error',()=>{if(reihe.length)weiter()});
function sprich(s,l){clearTimeout(pause);au.pause();letzte=l.map(n=>[s,n]);reihe=[...letzte];pause=setTimeout(weiter,350)}
function halt(){clearTimeout(timer);clearTimeout(pause);reihe=[];letzte=[];szene='';totVor=0;stumm=false;if(frei)au.pause()}
// Muss direkt in einem Fingertipp laufen, sonst erlaubt das iPhone später keinen Ton
function tippen(){
  if(stumm){stumm=false;weiter();neu();return}
  if(frei||reihe.length)return;
  au.src=STILLE;const p=au.play();if(p)p.then(()=>{frei=true}).catch(()=>{});
}
function texte(V){
  const d=V.dead||[],w=(...a)=>a[V.k%a.length],P=i=>V.p.find(p=>p.i===i)||{},rolle=i=>P(i).ro?['ist_'+P(i).ro]:[];
  const alt=szene.split('|')[0],gleich=alt===V.ph+V.night,nach=V.ph==='wd'?[w('reden1','reden2')]:[];
  switch(V.ph){
    case'wr':return[w('rolle1','rolle2')];
    case'wn':return[V.night===1?'nacht1':['nacht2','nacht3','nacht4'][V.night%3]];
    case'wh':return[w('hexe1','hexe2')];
    case'wv':return[V.cand?'stich':w('wahl1','wahl2')];
    case'we':return[V.win==='w'?'sieg_w':'sieg_d'];
    case'wd':case'wx':{
      if(gleich)return d.length>totVor?['schuss',...rolle(d[d.length-1]),...nach]:nach;
      const j=V.hunt?['jaeger']:nach;
      if(V.ph==='wd')return d.length?[...(d.length>1?['mehrere']:[w('tot1','tot2','tot3'),...rolle(d[0])]),...j]:[w('alle1','alle2'),...j];
      return d.length?[w('urteil1','urteil2'),...(P(d[0]).ro==='w'?['treffer']:rolle(d[0])),...j]:['uneinig'];
    }
  }
  return[];
}
function zeige(V){
  if(V.g!=='wolf'||V.ph==='lobby'){if(szene)halt();return}
  const s=stimme(V.host===V.me),id=V.ph+V.night+'|'+(V.cand?1:0)+(V.dead||[]).length+(V.hunt?'j':'');
  if(s==='0'){szene=id;totVor=(V.dead||[]).length;return}
  laden(s);if(id===szene)return;
  const l=texte(V);szene=id;totVor=(V.dead||[]).length;clearTimeout(timer);
  if(l.length)sprich(s,l);
  if(V.ph==='wn')timer=setTimeout(()=>{if(!reihe.length&&au.paused)sprich(s,['warten'])},75000);
}
return{
  zeige,tippen,laden,stimme,
  stumm:()=>stumm,art:()=>art,beiAenderung:f=>{neu=f},
  setze(v,probe){wahl=v;try{localStorage.setItem('ddf-stimme',v)}catch(e){}
    if(v==='0'){const s=szene;halt();szene=s;return}
    art=v;laden(v);if(!probe){tippen();szene=''}else{reihe=[[v,'hexe1']];letzte=[...reihe];weiter()}},
  nochmal(){if(letzte.length){clearTimeout(pause);reihe=[...letzte];weiter()}},
  _t:()=>({szene,letzte,reihe,frei,stumm,src:au.src,paused:au.paused,blobs:Object.keys(blobs).length})
};
})();
