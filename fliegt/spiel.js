(()=>{
'use strict';
const API=window.TEST_API||'https://br-red-mode-bgeml2ps-lobby.compute.c-9.eu-central-1.aws.neon.tech/';
const URL_=location.origin+location.pathname;
const C=['#3d8fe0','#e8558f','#1fa3a8','#7d5bd0','#f0702e','#5b9e3a','#c9203a','#8b5a3c','#4a5fc4','#b84fc0','#6f7f8c','#d49a00'];
const HIT=['Die Finger lügen nicht.','Kopf hoch, Denken kommt vielleicht noch.','Das war meilenweit daneben.','Einmal schütteln, weiter gehts.'];
const OUT=['Guten Flug und schöne Grüße ans Weltall.','Bitte anschnallen, es wird holprig.','Abflug ohne Rückflugticket.','Immerhin: Mitstimmen darfst du noch.'];
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let me=null,V=null,on=[],key='',lastK=-1,dl=0,tm=0,bar=0,fails=0,busy=false,draft='',seq=0;

async function call(b){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{const r=await fetch(API,{method:'POST',body:JSON.stringify(b),signal:c.signal});if(!r.ok)throw new Error(r.status);return await r.json()}
  finally{clearTimeout(t)}
}
const bird=(p,m)=>`<svg class="v" viewBox="0 0 100 116" style="color:${C[p.c%12]}" aria-hidden="true"><use href="#b"/><use href="#${m||'ok'}"/></svg>`;
const heart='<path d="M10 17C4 12 1 9 1 5.5 1 2.5 3 1 5.3 1 7.3 1 9 2 10 4c1-2 2.7-3 4.7-3C17 1 19 2.5 19 5.5c0 3.5-3 6.5-9 11.5Z"/>';
const lives=p=>p.sp?'<small>schaut zu</small>':`<span class="lv" role="img" aria-label="${p.l} von 3 Herzen">${[0,1,2].map(i=>`<svg viewBox="0 0 20 18" class="${i<p.l?'':'x'}">${heart}</svg>`).join('')}</span>`;
const P=i=>V.p.find(p=>p.i===i)||{n:'Jemand',c:10,l:0,r:[]};
const N=i=>i===V.me?'Du':E(P(i).n);
const isHost=()=>V.host===V.me;
const link=()=>URL_+'?r='+me.room;
const top_=t=>`<div class="top"><span>${t}</span><button class="txt" data-a="leave">Verlassen</button></div>`;
const wait=(t)=>isHost()?`<button class="go" data-a="next">${t}</button>`:`<p class="c">Gleich gehts weiter, ${E(P(V.host).n)} drückt auf Weiter.</p>`;

const S={
  lobby(){
    const h=isHost(),seg=(k,o)=>`<div class="seg">${o.map(([v,t])=>`<button data-a="cfg" data-k="${k}" data-v="${v}" aria-pressed="${V.cfg[k]===v}" ${h?'':'disabled'}>${t}</button>`).join('')}</div>`;
    return top_('Lobby')+`<div class="code">Code<b>${me.room}</b></div>
    <a class="btn go yes" href="https://wa.me/?text=${encodeURIComponent('Der Dümmste fliegt! Komm in die Lobby: '+link())}" target="_blank" rel="noopener">In WhatsApp einladen</a>
    <button data-a="copy">Link kopieren</button>
    <h1 tabindex="-1" style="font-size:28px">${V.p.length===1?'Noch bist du allein hier':V.p.length+' Leute sind da'}</h1>
    <div class="list">${V.p.map(p=>`<div class="pl ${on.includes(p.i)?'':'off'}">${bird(p,p.i===V.me?'yo':'ok')}<span><b>${E(p.n)}${p.i===V.me?' (du)':''}</b>${lives(p)}</span>${p.i===V.host?'<span class="tag">Host</span>':h?`<button class="txt" data-a="kick" data-v="${p.i}" aria-label="${E(p.n)} entfernen">Raus</button>`:'<span></span>'}</div>`).join('')}</div>
    <div class="set"><span>Fragen pro Person und Runde</span>${seg('q',[[1,'1'],[2,'2'],[3,'3']])}<span>Sekunden pro Frage</span>${seg('t',[[0,'Aus'],[20,'20'],[30,'30'],[60,'60']])}</div>
    ${h?`<button class="go" data-a="start" ${V.p.length<3?'disabled':''}>${V.p.length<3?'Ab drei Leuten gehts los':'Spiel starten'}</button>`:`<p class="c">${E(P(V.host).n)} startet das Spiel, sobald alle da sind.</p>`}<p class="err" id="gerr" role="alert"></p>`;
  },
  last(){
    const l=V.last;if(!l)return'';
    return`<div class="last">${N(l.i)}: ${E(l.q)} <b>${l.ok?'Richtig':'Falsch'}, ${E(l.a)}</b>${l.by===V.me?`<br><button class="txt" data-a="flip">Vertippt, war ${l.ok?'falsch':'richtig'}</button>`:''}</div>`;
  },
  q(){
    const p=P(V.act),mine=V.act===V.me,rd=V.rd===V.me;
    return top_(V.fin?`Finale, Frage ${V.ti+1}`:`Runde ${V.rnd}, Frage ${V.ti+1} von ${V.n}`)+
    `<div class="who">${bird(p)}<div><h1 tabindex="-1">${mine?'Du bist dran':E(p.n)+' ist dran'}</h1>${V.fin?`<p>${V.p.filter(x=>x.l>0).map(x=>`${E(x.n)} ${x.f}`).join(', ')}</p>`:lives(p)}</div></div>
    <div class="card"><p class="q">${E(V.q)}</p>${V.cfg.t?'<div class="bar"><i id="bar"></i></div>':''}
    ${mine?(V.typed?`<p class="said">Deine Antwort: <b>${E(V.typed)}</b></p>`:`<p>Sag deine Antwort laut oder schreib sie:</p><form class="row" data-f="typed"><input id="ans" maxlength="60" autocomplete="off" autocorrect="off" enterkeyhint="send" aria-label="Deine Antwort" value="${E(draft)}"><button class="yes">Senden</button></form>`)
      :V.typed?`<p class="said">${E(p.n)} schreibt: <b>${E(V.typed)}</b></p>`:''}
    ${rd?`<p class="ans"><small>Nur du siehst die Lösung</small>${E(V.a)}</p><div class="two"><button class="no" data-a="judge" data-v="0">Falsch</button><button class="yes" data-a="judge" data-v="1">Richtig</button></div>`:''}</div>
    ${rd?'<button class="txt" data-a="skip">Andere Frage nehmen</button>':`<p class="c">${E(P(V.rd).n)} sieht die Lösung und entscheidet.</p>${isHost()?`<button class="txt" data-a="take">${E(P(V.rd).n)} reagiert nicht? ${mine?'Jemand anderen nehmen':'Selbst entscheiden'}</button>`:''}`}`+S.last();
  },
  vote(){
    const c=V.p.filter(p=>p.l>0&&(!V.cand||V.cand.includes(p.i))),miss=V.p.filter(p=>!V.voted.includes(p.i)&&(p.l>0||on.includes(p.i)));
    return top_(V.cand?'Stichwahl':`Runde ${V.rnd}, Abstimmung`)+`<h1 tabindex="-1">Wer war der Dümmste?</h1>
    <p>${V.cand?'Gleichstand! Stimmt nochmal zwischen diesen ab.':'Tipp an, wer ein Herz verlieren soll. Deine Stimme bleibt geheim, bis alle fertig sind.'}</p>
    <div class="list">${c.map(p=>`<button class="pl" data-a="vote" data-v="${p.i}" aria-pressed="${V.mine===p.i}" ${p.i===V.me?'disabled':''}>${bird(p,p.w.length?p.w.length===p.m?'ko':'ok':'yo')}<span><b>${E(p.n)}${p.i===V.me?' (du)':''}</b>${lives(p)}<small>${p.w.length?'Nicht gewusst: '+p.w.map(x=>`${E(x[0])} ${x[3]?`Sagte „${E(x[3])}“, richtig: ${E(x[1])}.`:`(${E(x[1])})`}`).join(' '):'Alles richtig'}</small></span><span></span></button>`).join('')}</div>
    <p class="c"><b>${V.voted.length} ${V.voted.length===1?'Stimme':'Stimmen'} da.</b> ${miss.length?'Es fehlen: '+miss.map(p=>p.i===V.me?'du':E(p.n)).join(', '):''}</p>
    ${isHost()&&V.voted.length?'<button class="txt" data-a="tally">Nicht länger warten, jetzt auswerten</button>':''}`+S.last();
  },
  res(){
    const r=V.res,p=P(r.i),o=!p.l,by={};Object.entries(r.v).forEach(([a,b])=>(by[b]=by[b]||[]).push(a));
    const e=Object.entries(by).sort((a,b)=>b[1].length-a[1].length),m=e.length?e[0][1].length:1;
    return top_(`Runde ${V.rnd}, Ergebnis`)+`<div class="stage ${o?'out':'hit'}">${bird(p,'ko')}</div><div class="c"><h1 tabindex="-1">${p.i===V.me?(o?'Du fliegst!':'Du verlierst ein Herz'):E(p.n)+(o?' fliegt!':' verliert ein Herz')}</h1><p>${r.lot?'Wieder Gleichstand, das Los hat entschieden. ':''}${o?'':p.l===1?'Nur noch ein Herz übrig. ':`Noch ${p.l} Herzen übrig. `}${(o?OUT:HIT)[V.k%4]}</p></div>
    ${wait(V.p.filter(x=>x.l>0).length===2?'Ab ins Finale':'Nächste Runde')}
    <h2>So habt ihr abgestimmt</h2><div class="card">${e.map(([i,w])=>`<div class="vr"><b>${E(P(i).n)}</b><span><i style="width:${w.length/m*100}%">${w.length}</i><small>von ${w.map(x=>E(P(x).n)).join(', ')}</small></span></div>`).join('')}</div>`;
  },
  fi(){
    const [a,b]=V.p.filter(p=>p.l>0);
    return top_('Finale')+`<div class="stage duo">${bird(a)}${bird(b)}</div><div class="c"><h1 tabindex="-1">${E(a.n)} gegen ${E(b.n)}</h1><p>Fünf Fragen für jeden, immer abwechselnd. Wer mehr weiß, gewinnt. Herzen zählen jetzt nicht mehr.</p></div>`+wait('Finale starten');
  },
  win(){
    const r=[...V.p.filter(p=>p.l>0),...[...V.out].reverse().map(P)],w=r[0];
    return top_('Spiel vorbei')+`<div class="stage">${bird(w,'yo')}${Array.from({length:22},(_,i)=>`<i class="cf" style="left:${(i*37)%100}%;top:${(i*53)%90}%;background:${C[i%12]};animation-delay:-${(i*.61)%3.4}s"></i>`).join('')}</div>
    <div class="c"><h1 tabindex="-1">${w.i===V.me?'Du gewinnst!':E(w.n)+' gewinnt!'}</h1><p>Offiziell nicht der Dümmste.</p></div>
    ${isHost()?'<button class="go" data-a="next">Nochmal spielen</button>':`<p class="c">${E(P(V.host).n)} kann eine neue Runde öffnen.</p>`}
    <div class="list">${r.map((p,i)=>`<div class="pl">${bird(p,i?'ko':'yo')}<span><b>${i+1}. ${E(p.n)}</b><small>${p.ok} von ${p.all} Fragen richtig</small></span><span></span></div>`).join('')}</div>`;
  }
};
function render(){
  const {left,...rest}=V;delete rest.v;delete rest.on;
  const nk=JSON.stringify([rest,V.ph==='lobby'||V.ph==='vote'?[...on].sort():0]);
  if(nk===key)return;
  // Tastatur am iPhone nicht zuklappen, solange jemand tippt
  if(V.k===lastK&&document.activeElement&&document.activeElement.id==='ans'&&!V.typed)return;
  key=nk;const neu=V.k!==lastK;
  if(neu){draft='';dl=V.left?performance.now()+V.left:0}
  $('home').classList.add('hid');$('game').classList.remove('hid');
  const y=scrollY;$('game').innerHTML=`<div class="w">${S[V.ph]()}</div>`;
  if(neu){scrollTo(0,0);const h=$('game').querySelector('h1');h&&h.focus({preventScroll:true})}else scrollTo(0,y);
  lastK=V.k;clearInterval(bar);
  if($('bar')&&V.cfg.t){const f=()=>{const b=$('bar'),x=Math.max(0,dl-performance.now())/(V.cfg.t*1000);if(!b)return clearInterval(bar);b.style.width=Math.min(1,x)*100+'%';if(!x)clearInterval(bar)};f();bar=setInterval(f,100)}
}
function take(o,s){
  if(s<seq)return;
  if(o.gone){home(o.e);return}
  if(o.e){const g=$('gerr');if(g)g.textContent=o.e;return}
  if(V&&o.v<V.v)return;
  on=o.on||on;
  if(o.same){if(V)V.host=o.host}else V=o;
  if(V)render();
}
async function poll(){
  clearTimeout(tm);if(!me||document.hidden)return;
  const s=seq,m=me;
  try{const o=await call({op:'poll',v:V?V.v:0,...m});if(m!==me)return;fails=0;$('net').classList.add('hid');take(o,s)}
  catch(e){if(++fails>2)$('net').classList.remove('hid')}
  clearTimeout(tm);if(me)tm=setTimeout(poll,V&&V.ph==='lobby'?1600:1200);
}
async function send(b){
  if(busy||!me)return;busy=true;const s=++seq,m=me;
  try{const o=await call({k:V.k,...b,...m});if(m===me)take(o,s)}
  catch(e){$('net').classList.remove('hid');fails=3}
  busy=false;poll();
}
function home(msg){
  clearTimeout(tm);clearInterval(bar);me=null;V=null;key='';lastK=-1;on=[];store.set('ddf-online',null);
  $('game').classList.add('hid');$('game').innerHTML='';$('home').classList.remove('hid');$('err').textContent=msg||'';$('net').classList.add('hid');invite('');
}
function invite(r){
  $('inv').textContent=r?`Du bist in die Lobby ${r} eingeladen.`:'';$('inv').classList.toggle('hid',!r);
  $('code').value=r;$('joinbox').classList.toggle('hid',!!r);$('bnew').textContent=r?'Mitspielen':'Lobby erstellen';$('bnew').dataset.r=r;
  try{history.replaceState(null,'',r?'?r='+r:location.pathname)}catch(e){}
}
async function enter(r){
  const n=$('name').value.trim();$('err').textContent='';
  if(!n){$('err').textContent='Gib zuerst deinen Namen ein.';$('name').focus();return}
  if(busy)return;busy=true;$('bnew').disabled=$('bjoin').disabled=true;store.set('ddf-name',n);
  try{
    const o=await call(r===null?{op:'new',n}:{op:'join',room:r,n});
    if(o.e)$('err').textContent=o.e;
    else{me={room:o.room,id:o.id,tok:o.tok};store.set('ddf-online',me);try{history.replaceState(null,'','?r='+o.room)}catch(e){}$('name').blur();awake()}
  }catch(e){$('err').textContent='Keine Verbindung. Probier es gleich nochmal.'}
  busy=false;$('bnew').disabled=$('bjoin').disabled=false;if(me)poll();
}
let lock=null;
async function awake(){try{if(navigator.wakeLock&&(!lock||lock.released))lock=await navigator.wakeLock.request('screen')}catch(e){}}
$('bnew').onclick=()=>enter($('bnew').dataset.r||null);
$('bjoin').onclick=()=>enter($('code').value);
$('code').onkeydown=e=>{if(e.key==='Enter')enter($('code').value)};
$('game').addEventListener('input',e=>{if(e.target.id==='ans')draft=e.target.value});
$('game').addEventListener('submit',e=>{e.preventDefault();const a=$('ans').value.trim();if(a){$('ans').blur();send({op:'typed',a})}});
$('game').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;awake();
  const a=b.dataset.a,v=b.dataset.v;
  if(a==='copy'){const ok=()=>{b.textContent='Kopiert'},no=()=>{b.textContent=link()};try{navigator.clipboard.writeText(link()).then(ok,no)}catch(x){no()}return}
  if(a==='leave'||a==='kick'){if(!b.dataset.s){b.dataset.s=1;b.textContent='Sicher?';setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.textContent=a==='kick'?'Raus':'Verlassen'}},3000);return}
    if(a==='leave'){const m=me;home('');call({op:'leave',...m}).catch(()=>{});return}return send({op:'kick',to:v})}
  if(a==='cfg')return send({op:'cfg',[b.dataset.k]:+v});
  if(a==='judge')return send({op:'judge',ok:v==='1'});
  if(a==='vote'){$('game').querySelectorAll('[data-a=vote]').forEach(x=>x.setAttribute('aria-pressed',x===b));return send({op:'vote',to:v})}
  send({op:a});
});
for(const ev of['visibilitychange','pageshow','online','focus'])(ev==='visibilitychange'?document:window).addEventListener(ev,()=>{if(!document.hidden&&me){awake();poll()}});
$('name').value=store.get('ddf-name')||'';
const r=(new URLSearchParams(location.search).get('r')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4),old=store.get('ddf-online');
if(old&&old.tok&&(!r||r===old.room)){me=old;poll()}else invite(r.length===4?r:'');
})();
