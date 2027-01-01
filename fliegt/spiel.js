(()=>{
'use strict';
const API=window.TEST_API||'https://br-red-mode-bgeml2ps-lobby.compute.c-9.eu-central-1.aws.neon.tech/';
const URL_=location.origin+location.pathname;
const C=['#3d8fe0','#e8558f','#1fa3a8','#7d5bd0','#f0702e','#5b9e3a','#c9203a','#8b5a3c','#4a5fc4','#b84fc0','#6f7f8c','#d49a00'];
const HIT=['Die Finger lügen nicht.','Kopf hoch, Denken kommt vielleicht noch.','Das war meilenweit daneben.','Einmal schütteln, weiter gehts.'];
const OUT=['Guten Flug und schöne Grüße ans Weltall.','Bitte anschnallen, es wird holprig.','Abflug ohne Rückflugticket.','Immerhin: Mitstimmen darfst du noch.'];
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const NET=$('net').textContent;
let me=null,V=null,on=[],key='',lastK=-1,dl=0,tm=0,bar=0,fails=0,busy=false,draft='',seq=0,offen=false,gift='';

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
const SP={
  dumm:['Der Dümmste fliegt',3,'Fragen beantworten, dann abstimmen, wer ein Herz verliert.','Wer ein Herz verliert, trinkt einen Schluck. Wer rausfliegt, trinkt einen Shot.'],
  imp:['Imposter',3,'Alle kennen das geheime Wort, nur einer nicht. Findet ihn!','Wird der Imposter erwischt, trinkt er einen Shot. Sonst trinken alle, die falsch getippt haben, einen Schluck.'],
  wolf:['Werwolf',4,'Nachts schlagen die Wölfe zu, tags sucht das Dorf. Das Handy ist der Erzähler.','Wer stirbt, trinkt einen Schluck. Am Ende trinkt das Verliererteam einen Shot.'],
  eher:['Wer würde eher',3,'Alle stimmen ab, auf wen der Satz am besten passt.','Wer die meisten Stimmen hat, trinkt einen Schluck. Bei jedem dritten Mal einen Shot.'],
  nie:['Ich hab noch nie',2,'Tippt ehrlich an, was ihr schon gemacht habt.','Wer es schon gemacht hat, trinkt einen Schluck. Bist du der Einzige, wird es ein Shot.'],
  bluff:['Bluff',3,'Erfindet falsche Antworten und findet die echte.','Wer auf einen Bluff reinfällt, trinkt einen Schluck. Der Letzte am Ende trinkt einen Shot.'],
  wop:['Wahrheit oder Pflicht',2,'Reihum, mit fertigen Fragen und Aufgaben.','Wer kneift, trinkt einen Shot.']};
const RO={w:['Werwolf','Wähle nachts mit den anderen Wölfen ein Opfer. Tagsüber: lügen.'],s:['Seherin','Jede Nacht darfst du bei einer Person sehen, ob sie ein Werwolf ist.'],h:['Hexe','Du hast einen Heiltrank und einen Gifttrank, jeden nur einmal.'],j:['Jäger','Wenn du stirbst, nimmst du jemanden mit.'],d:['Dorfbewohner','Finde die Werwölfe und überzeuge die anderen.']};
const L=a=>{a=a.map((i,k)=>k&&i===V.me?'du':N(i));return a.length>1?a.slice(0,-1).join(', ')+' und '+a[a.length-1]:a[0]||''};
const trink=(a,m)=>V.cfg.dr&&a.length?`<p class="drink">${a.length===1&&a[0]===V.me?'Du trinkst':L(a)+(a.length>1?' trinken':' trinkt')} einen ${m}</p>`:'';
const Z=window.Erzaehler;
const erz=()=>{if(V.g!=='wolf')return'';const s=Z.stimme(isHost());return Z.stumm()?'<button class="go yes" data-a="ton">Erzähler einschalten</button>':`<div class="erz"><button class="txt" data-a="stimme" data-v="${s==='0'?Z.art():'0'}">${s==='0'?'Erzähler hier anschalten':'Erzähler aus'}</button>${s==='0'?'':'<button class="txt" data-a="nochmal">Nochmal sagen</button>'}</div>`};
const ende=()=>erz()+(isHost()?'<button class="txt" data-a="stop">Spiel beenden, zurück zur Lobby</button>':'');
const fehlt=l=>{const m=l.filter(p=>!V.voted.includes(p.i));return`<p class="c"><b>${V.voted.length} von ${l.length} fertig.</b> ${m.length?'Es fehlen: '+m.map(p=>p.i===V.me?'du':E(p.n)).join(', '):''}</p>${isHost()&&V.voted.length?'<button class="txt" data-a="tally">Nicht länger warten</button>':''}`};
const liste=(l,o)=>`<div class="list">${l.map(p=>`<button class="pl" data-a="${o.a||'vote'}" data-v="${p.i}" aria-pressed="${(o.m===undefined?V.mine:o.m)===p.i}" ${o.zu||(!o.ich&&p.i===V.me)?'disabled':''}>${bird(p,'ok')}<span><b>${E(p.n)}${p.i===V.me?' (du)':''}</b>${o.sub?o.sub(p):''}</span><span></span></button>`).join('')}</div>`;
const stimmen=v=>{const by={};Object.entries(v).forEach(([a,b])=>(by[b]=by[b]||[]).push(a));const e=Object.entries(by).sort((a,b)=>b[1].length-a[1].length),m=e.length?e[0][1].length:1;
  return`<h2>So habt ihr abgestimmt</h2><div class="card">${e.map(([i,w])=>`<div class="vr"><b>${E(P(i).n)}</b><span><i style="width:${w.length/m*100}%">${w.length}</i><small>von ${w.map(x=>E(P(x).n)).join(', ')}</small></span></div>`).join('')}</div>`};
const geheim=(zu,auf)=>`<button class="gh ${offen?'auf':''}" data-a="zeig">${offen?auf+'<small>Tippen zum Verstecken</small>':`<b>${zu}</b><small>Tippen zum Aufdecken. Niemand schaut mit!</small>`}</button>`;
const eingabe=(ph,b)=>`<form class="row" data-f="rat"><input id="ans" maxlength="70" autocomplete="off" autocorrect="off" enterkeyhint="send" aria-label="${ph}" placeholder="${ph}" value="${E(draft)}"><button class="yes">${b}</button></form><p class="err" id="gerr" role="alert"></p>`;
const konf=()=>Array.from({length:22},(_,i)=>`<i class="cf" style="left:${(i*37)%100}%;top:${(i*53)%90}%;background:${C[i%12]};animation-delay:-${(i*.61)%3.4}s"></i>`).join('');
const rangliste=()=>{const r=[...V.p].sort((a,b)=>b.s-a.s);return r};

const S={
  lobby(){
    const h=isHost(),g=SP[V.g],n=V.p.length,seg=(k,o)=>`<div class="seg">${o.map(([v,t])=>`<button data-a="cfg" data-k="${k}" data-v="${v}" aria-pressed="${V.cfg[k]===v}" ${h?'':'disabled'}>${t}</button>`).join('')}</div>`;
    const opt={dumm:()=>`<span>Schwierigkeit</span>${seg('d',[['leicht','Leicht'],['mittel','Mittel'],['schwer','Schwer']])}<span>Fragen pro Person</span>${seg('q',[[1,'1'],[2,'2'],[3,'3']])}<span>Sekunden pro Frage</span>${seg('t',[[0,'Aus'],[20,'20'],[30,'30'],[60,'60']])}`,
      imp:()=>`<span>Imposter${V.cfg.i===2&&n<5?' (zwei erst ab 5 Leuten)':''}</span>${seg('i',[[1,'1'],[2,'2']])}<span>Imposter bekommt einen Tipp</span>${seg('tipp',[[1,'Ja'],[0,'Nein']])}`,
      bluff:()=>`<span>Runden</span>${seg('r',[[3,'3'],[5,'5'],[8,'8']])}`}[V.g];
    return top_('Lobby')+`<div class="code">Code<b>${me.room}</b></div>
    <a class="btn go yes" href="https://wa.me/?text=${encodeURIComponent('Spieleabend! Komm in die Lobby: '+link())}" target="_blank" rel="noopener">In WhatsApp einladen</a>
    <button data-a="copy">Link kopieren</button>
    <h1 tabindex="-1" style="font-size:28px">${n===1?'Noch bist du allein hier':n+' Leute sind da'}</h1>
    <div class="list">${V.p.map(p=>`<div class="pl kl ${on.includes(p.i)?'':'off'}">${bird(p,p.i===V.me?'yo':'ok')}<span><b>${E(p.n)}${p.i===V.me?' (du)':''}</b></span>${p.i===V.host?'<span class="tag">Host</span>':h?`<button class="txt" data-a="kick" data-v="${p.i}" aria-label="${E(p.n)} entfernen">Raus</button>`:'<span></span>'}</div>`).join('')}</div>
    <h2>${h?'Was spielt ihr?':'Gespielt wird'}</h2>
    <div class="wahl">${Object.entries(SP).filter(([k])=>h||k===V.g).map(([k,x])=>`<button data-a="cfg" data-k="g" data-v="${k}" aria-pressed="${k===V.g}" ${h?'':'disabled'}><b>${x[0]}</b><small>${x[2]}</small></button>`).join('')}</div>
    <div class="set">${opt?opt():''}<span>Trinkspiel</span>${seg('dr',[[0,'Aus'],[1,'An']])}${V.g==='wolf'?`<span>Erzähler auf diesem Handy</span><div class="seg">${[['0','Aus'],['m','Er'],['w','Sie']].map(([v,t])=>`<button data-a="stimme" data-v="${v}" data-p="1" aria-pressed="${Z.stimme(h)===v}">${t}</button>`).join('')}</div>`:''}</div>
    ${V.g==='wolf'?'<p class="klein">Der Erzähler spricht laut durch Nacht und Tag. Am besten läuft er nur auf einem Handy, Lautstärke hoch. „Er“ oder „Sie“ antippen zum Probehören.</p>':''}
    ${V.cfg.dr?`<p class="drink">${g[3]}<small>Ob Schnaps, Saft oder Wasser entscheidet jeder selbst.</small></p>`:''}
    ${h?`<button class="go" data-a="start" ${n<g[1]?'disabled':''}>${n<g[1]?`Dafür braucht ihr ${g[1]} Leute`:g[0]+' starten'}</button>`:`<p class="c">${E(P(V.host).n)} wählt das Spiel und startet, sobald alle da sind.</p>`}<p class="err" id="gerr" role="alert"></p>`;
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
    ${rd?'<button class="txt" data-a="skip">Andere Frage nehmen</button>':`<p class="c">${E(P(V.rd).n)} sieht die Lösung und entscheidet.</p>${isHost()?`<button class="txt" data-a="take">${E(P(V.rd).n)} reagiert nicht? ${mine?'Jemand anderen nehmen':'Selbst entscheiden'}</button>`:''}`}`+S.last()+ende();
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
    ${trink([p.i],o?'Shot':'Schluck')}${wait(V.p.filter(x=>x.l>0).length===2?'Ab ins Finale':'Nächste Runde')}
    <h2>So habt ihr abgestimmt</h2><div class="card">${e.map(([i,w])=>`<div class="vr"><b>${E(P(i).n)}</b><span><i style="width:${w.length/m*100}%">${w.length}</i><small>von ${w.map(x=>E(P(x).n)).join(', ')}</small></span></div>`).join('')}</div>`;
  },
  fi(){
    const [a,b]=V.p.filter(p=>p.l>0);
    return top_('Finale')+`<div class="stage duo">${bird(a)}${bird(b)}</div><div class="c"><h1 tabindex="-1">${E(a.n)} gegen ${E(b.n)}</h1><p>Fünf Fragen für jeden, immer abwechselnd. Wer mehr weiß, gewinnt. Herzen zählen jetzt nicht mehr.</p></div>`+wait('Finale starten');
  },
  win(){
    const r=[...V.p.filter(p=>p.l>0),...[...V.out].reverse().map(P)],w=r[0];
    return top_('Spiel vorbei')+`<div class="stage">${bird(w,'yo')}${Array.from({length:22},(_,i)=>`<i class="cf" style="left:${(i*37)%100}%;top:${(i*53)%90}%;background:${C[i%12]};animation-delay:-${(i*.61)%3.4}s"></i>`).join('')}</div>
    <div class="c"><h1 tabindex="-1">${w.i===V.me?'Du gewinnst!':E(w.n)+' gewinnt!'}</h1><p>Offiziell nicht der Dümmste.</p></div>${r[1]?trink([r[1].i],'Shot'):''}
    ${wait('Zurück zur Lobby')}
    <div class="list">${r.map((p,i)=>`<div class="pl">${bird(p,i?'ko':'yo')}<span><b>${i+1}. ${E(p.n)}</b><small>${p.ok} von ${p.all} Fragen richtig</small></span><span></span></div>`).join('')}</div>`;
  },
  // ---- Punkte am Ende ----
  end(){
    const r=rangliste(),was={imp:'Punkte',bluff:'Punkte',eher:'mal gewählt',nie:'mal schon gemacht',wop:'geschafft'}[V.g],l=r[r.length-1];
    return top_(SP[V.g][0])+`<div class="stage">${bird(r[0],'yo')}${konf()}</div><div class="c"><h1 tabindex="-1">${{eher:'Am häufigsten gewählt: ',nie:'Am meisten erlebt: ',wop:'Am mutigsten: '}[V.g]||''}${E(r[0].n)}${V.g==='imp'||V.g==='bluff'?' gewinnt!':''}</h1></div>
    ${V.g==='bluff'&&r.length>1?trink([l.i],'Shot'):''}${wait('Zurück zur Lobby')}
    <div class="list">${r.map((p,i)=>`<div class="pl">${bird(p,i?'ok':'yo')}<span><b>${i+1}. ${E(p.n)}</b><small>${p.s} ${was}</small></span><span></span></div>`).join('')}</div>`;
  },
  // ---- Imposter ----
  wort(){return geheim('Dein Wort',V.p.find(p=>p.i===V.me).sp?'<b>Du steigst nächste Runde ein</b>':V.bin?`<b class="rot">Du bist der Imposter!</b>${V.tipp?`<span>Tipp: ${E(V.tipp)}</span>`:'<span>Kein Tipp für dich. Viel Glück.</span>'}`:`<b>${E(V.wort)}</b>`)},
  imp(){
    return top_(`Imposter, Runde ${V.rnd}`)+`<h1 tabindex="-1">Merk dir dein Wort</h1>`+S.wort()+`<p>${V.ni>1?'Zwei Leute kennen':'Eine Person kennt'} das Wort nicht. Sagt reihum laut ein Wort, das dazu passt. Nicht zu eindeutig, sonst weiß es der Imposter! Zwei Durchgänge reichen meistens.</p>
    <h2>Reihenfolge</h2><div class="card"><ol class="ord">${V.ord.map(i=>`<li>${N(i)}</li>`).join('')}</ol></div>
    ${isHost()?'<button class="go" data-a="weiter">Zur Abstimmung</button>':`<p class="c">${E(P(V.host).n)} startet die Abstimmung.</p>`}`+ende();
  },
  impv(){
    const l=V.p.filter(p=>!p.sp),c=l.filter(p=>!V.cand||V.cand.includes(p.i));
    return top_(V.cand?'Stichwahl':'Abstimmung')+`<h1 tabindex="-1">Wer ist der Imposter?</h1><p>${V.cand?'Gleichstand! Stimmt nochmal zwischen diesen ab. Wieder Gleichstand heißt: Der Imposter entkommt.':'Diskutiert und tippt dann an, wen ihr verdächtigt.'}</p>`+liste(c,{zu:P(V.me).sp})+fehlt(l)+S.wort()+ende();
  },
  impg(){
    const p=P(V.res.i),ich=p.i===V.me;
    return top_('Erwischt!')+`<div class="stage hit">${bird(p,'ko')}</div><div class="c"><h1 tabindex="-1">${ich?'Du wurdest erwischt':E(p.n)+' ist ein Imposter!'}</h1><p>${ich?'Letzte Chance: Wie heißt das Wort?':'Letzte Chance: Errät er das Wort, rettet er sich.'}</p></div>
    ${ich?eingabe('Das geheime Wort','Raten'):`<p class="c">${E(p.n)} tippt gerade.</p>`}${isHost()&&!ich?'<button class="txt" data-a="tally">Kein Rateversuch, weiter</button>':''}`+stimmen(V.res.v);
  },
  impr(){
    const r=V.res,win=!r.hit||r.ok,wer=L(V.im),falsch=Object.keys(r.v).filter(i=>!V.im.includes(i)&&!V.im.includes(r.v[i]));
    return top_(`Imposter, Runde ${V.rnd}`)+`<div class="stage ${win?'':'out'}">${bird(P(V.im[0]),win?'yo':'ko')}</div><div class="c"><h1 tabindex="-1">${win?(V.im.length>1?'Die Imposter gewinnen':'Der Imposter gewinnt'):'Imposter entlarvt!'}</h1>
    <p>${wer} ${V.im.length>1?'waren die Imposter':V.im[0]===V.me?'warst der Imposter':'war der Imposter'}. ${r.hit?'':r.i?`Die Runde hat ${r.i===V.me?"dich":E(P(r.i).n)} verdächtigt.`:'Ihr konntet euch nicht einigen.'}</p></div>
    <p class="ans"><small>Das Wort war</small>${E(V.wort)}${r.a?`<small>${E(P(r.i).n)} hat „${E(r.a)}“ geraten: ${r.ok?'richtig':'falsch'}</small>`:''}</p>
    ${isHost()&&r.a?`<button class="txt" data-a="zaehlt">${r.ok?'Doch nicht gelten lassen':'Doch gelten lassen'}</button>`:''}
    ${win?trink(falsch,'Schluck'):trink(V.im,'Shot')}${wait('Nächste Runde')}`+stimmen(r.v)+ende();
  },
  // ---- Werwolf ----
  karte(){const r=RO[V.ro],w=V.ro==='w'?V.p.filter(p=>p.ro==='w'&&p.i!==V.me):[];return geheim('Deine Rolle',r?`<b class="${V.ro==='w'?'rot':''}">${r[0]}</b><span>${r[1]}</span>${w.length?`<span>Mit dir: ${w.map(p=>E(p.n)).join(', ')}</span>`:''}${V.know&&V.know.length?`<span>${V.know.map(([i,b])=>`${E(P(i).n)}: ${b?'Werwolf!':'kein Werwolf'}`).join('<br>')}</span>`:''}`:'<b>Du schaust diese Runde zu</b>')},
  toter(){return`<p class="c"><b>${V.ro?'Du bist raus.':'Du schaust zu.'}</b> Du siehst alle Rollen, also psst!</p>`+S.alle()},
  alle(){return`<div class="list">${V.p.filter(p=>p.ro).map(p=>`<div class="pl kl ${p.a?'':'off'}">${bird(p,p.a?'ok':'ko')}<span><b>${E(p.n)}</b><small>${RO[p.ro][0]}${p.a?'':', tot'}</small></span><span></span></div>`).join('')}</div>`},
  wr(){
    const l=V.p.filter(p=>!p.sp),d=V.voted.includes(V.me),t=Object.entries(V.rollen).map(([r,n])=>`${n} ${n>1?{w:'Werwölfe',d:'Dorfbewohner'}[r]:RO[r][0]}`).join(', ');
    return top_('Werwolf')+`<h1 tabindex="-1">Schau dir deine Rolle an</h1>`+S.karte()+`<p>Im Spiel: ${t}.</p>${d||!V.ro?'':'<button class="go" data-a="ok">Ich kenne meine Rolle</button>'}`+fehlt(l)+ende();
  },
  wn(){
    const o={w:['Wen fresst ihr?','Einigt euch auf ein Opfer. Ihr seht, wen die anderen Wölfe antippen.'],s:['Wen willst du durchschauen?','Du siehst sofort, ob die Person ein Werwolf ist. Nur ein Versuch pro Nacht.']}[V.ro]||['Wer ist dir verdächtig?','Tipp jemanden an, damit niemand merkt, wer nachts etwas zu tun hat. Es passiert nichts.'];
    const zu={};V.p.forEach(p=>{if(p.zu)(zu[p.zu]=zu[p.zu]||[]).push(p.i)});
    const w=V.p.filter(p=>p.a&&!(V.ro==='w'&&p.ro==='w')&&p.i!==V.me);
    return top_(`Nacht ${V.night}`)+(V.lebt?`<h1 tabindex="-1">${o[0]}</h1><p>${o[1]}</p>`+liste(w,{zu:V.ro==='s'&&V.mine,sub:p=>V.ro==='s'?(V.know.filter(k=>k[0]===p.i).map(k=>`<small><b>${k[1]?'Ist ein Werwolf!':'Kein Werwolf'}</b></small>`)[0]||''):zu[p.i]?`<small>Wolf: ${zu[p.i].map(N).join(', ')}</small>`:''}):`<h1 tabindex="-1">Es ist Nacht</h1>`+S.toter())+`<p class="c">${V.mine?'Fertig. Warte, bis alle getippt haben.':'Sobald alle fertig sind, geht die Sonne auf.'}</p>${isHost()?'<button class="txt" data-a="tally">Jemand schläft wirklich? Nacht beenden</button>':''}`+ende();
  },
  wh(){
    const x=V.hexe;if(!x)return top_(`Nacht ${V.night}`)+`<h1 tabindex="-1">Die Hexe ist wach</h1><p>Sie überlegt, ob sie heilt oder vergiftet. Lasst euch nichts anmerken.</p>${V.lebt?'':S.toter()}${isHost()?'<button class="txt" data-a="tally">Nicht länger warten</button>':''}`;
    const h=x.heil&&x.vic;
    return top_(`Nacht ${V.night}`)+`<h1 tabindex="-1">Du bist die Hexe</h1><p>${x.vic?(x.heil?`Heute Nacht trifft es <b>${N(x.vic)==='Du'?'dich':N(x.vic)}</b>.`:'Es gibt ein Opfer, aber dein Heiltrank ist leer.'):'Heute Nacht hat es niemanden getroffen.'}</p>
    ${h?`<button class="yes" data-a="heil" aria-pressed="${gift==='heil'}">${gift==='heil'?'Heiltrank wird benutzt':'Heiltrank benutzen'}</button>`:''}
    ${x.gift?`<h2>Gifttrank</h2><p>Einmal im Spiel kannst du jemanden vergiften. Nochmal antippen hebt es auf.</p>`+liste(V.p.filter(p=>p.a&&p.i!==V.me&&(p.i!==x.vic||!x.heil)),{a:'gift',m:gift}):''}
    <button class="go" data-a="hexe">${gift==='heil'?'Heilen und schlafen':gift?E(P(gift).n)+' vergiften':'Nichts tun und schlafen'}</button>`;
  },
  jagd(){
    if(!V.hunt)return'';
    if(V.hunt!==V.me)return`<p class="drink">${E(P(V.hunt).n)} war der Jäger und nimmt gleich jemanden mit.</p>${isHost()?'<button class="txt" data-a="tally">Der Jäger schießt nicht, weiter</button>':''}`;
    return`<h2>Du bist der Jäger: Wen nimmst du mit?</h2>`+liste(V.p.filter(p=>p.a),{a:'jag',m:''});
  },
  tote(leer){
    const d=V.dead;return`<div class="stage ${d.length?'out':''}">${bird(d.length?P(d[0]):V.p.find(p=>p.a)||V.p[0],d.length?'ko':'yo')}</div><div class="c"><h1 tabindex="-1">${d.length?L(d)+(d.length>1?' sind tot':d[0]===V.me?' bist tot':' ist tot'):leer}</h1><p>${d.map(i=>`${E(P(i).n)} war ${P(i).ro?RO[P(i).ro][0]:'?'}.`).join(' ')}</p></div>`+trink(d,'Schluck');
  },
  wd(){
    return top_(`Tag ${V.night}`)+S.tote('Alle leben noch!')+S.jagd()+(V.hunt?'':`<p>Diskutiert: Wer ist ein Werwolf? Danach stimmt ihr ab.</p>${isHost()?'<button class="go" data-a="next">Zur Abstimmung</button>':`<p class="c">${E(P(V.host).n)} startet die Abstimmung.</p>`}`)+(V.lebt?S.karte():S.toter())+ende();
  },
  wv(){
    const l=V.p.filter(p=>p.a),c=l.filter(p=>!V.cand||V.cand.includes(p.i));
    return top_(V.cand?'Stichwahl':`Tag ${V.night}, Abstimmung`)+`<h1 tabindex="-1">Wer muss gehen?</h1><p>${V.cand?'Gleichstand! Nochmal zwischen diesen. Wieder Gleichstand heißt: Niemand geht.':'Tippt an, wen ihr für einen Werwolf haltet.'}</p>`+(V.lebt?liste(c,{})+fehlt(l)+S.karte():fehlt(l)+S.toter())+ende();
  },
  wx(){return top_(`Tag ${V.night}, Ergebnis`)+S.tote('Niemand muss gehen')+S.jagd()+(V.hunt?'':wait('Die Nacht bricht an'))+stimmen(V.res.v)+(V.lebt?S.karte():S.toter())+ende()},
  we(){
    const w=V.win==='w',s=V.p.filter(p=>p.ro&&(p.ro==='w')===w),v=V.p.filter(p=>p.ro&&(p.ro==='w')!==w);
    return top_('Werwolf vorbei')+`<div class="stage">${bird(s[0]||V.p[0],'yo')}${konf()}</div><div class="c"><h1 tabindex="-1">${w?'Die Werwölfe gewinnen!':'Das Dorf gewinnt!'}</h1></div>`+trink(v.map(p=>p.i),'Shot')+wait('Zurück zur Lobby')+S.alle();
  },
  // ---- Wer würde eher ----
  eh(){return top_(`Wer würde eher, Runde ${V.rnd}`)+`<div class="card"><h1 class="q" tabindex="-1">${E(V.satz)}</h1></div>`+liste(V.p,{ich:1})+fehlt(V.p)+(isHost()?'<button class="txt" data-a="skip">Anderer Satz</button>':'')+ende()},
  ehr(){
    const t=V.res.t,shot=t.filter(i=>P(i).s%3===0),sl=t.filter(i=>P(i).s%3);
    return top_(`Wer würde eher, Runde ${V.rnd}`)+`<div class="stage">${bird(P(t[0]),'ko')}</div><div class="c"><h1 tabindex="-1">${L(t)}!</h1><p>${E(V.satz)}</p></div>`+trink(sl,'Schluck')+trink(shot,'Shot')+wait('Nächster Satz')+stimmen(V.res.v)+ende();
  },
  // ---- Ich hab noch nie ----
  ni(){return top_(`Ich hab noch nie, Runde ${V.rnd}`)+`<div class="card"><h1 class="q" tabindex="-1">${E(V.satz)}</h1><div class="two"><button class="no" data-a="nie" data-v="1" aria-pressed="${V.mine===1}">Doch, schon</button><button class="yes" data-a="nie" data-v="0" aria-pressed="${V.mine===0}">Noch nie</button></div>${V.mine===undefined?'':`<p class="c">Du hast „${V.mine?'Doch, schon':'Noch nie'}“ getippt.</p>`}</div>`+fehlt(V.p)+(isHost()?'<button class="txt" data-a="skip">Anderer Satz</button>':'')+ende()},
  nir(){
    const {j,n}=V.res;
    return top_(`Ich hab noch nie, Runde ${V.rnd}`)+`<div class="card"><h1 class="q" tabindex="-1">${E(V.satz)}</h1><p><b>Schon gemacht:</b> ${j.length?L(j):'Niemand. Brav!'}</p><p><b>Noch nie:</b> ${n.length?L(n):'Niemand. Respekt.'}</p></div>`+trink(j,j.length===1?'Shot':'Schluck')+wait('Nächster Satz')+ende();
  },
  // ---- Bluff ----
  bl(){return top_(`Bluff, Runde ${V.rnd} von ${V.cfg.r}`)+`<div class="card"><h1 class="q" tabindex="-1">${E(V.q)}</h1>${V.mine?`<p class="said">Dein Bluff: <b>${E(V.mine)}</b></p>`:'<p>Erfinde eine falsche Antwort, auf die die anderen reinfallen:</p>'+eingabe('Dein Bluff','Fertig')}</div>`+fehlt(V.p)+(isHost()?'<button class="txt" data-a="skip">Andere Frage</button>':'')+ende()},
  blc(){return top_(`Bluff, Runde ${V.rnd} von ${V.cfg.r}`)+`<div class="card"><h1 class="q" tabindex="-1">${E(V.q)}</h1></div><p>Eine Antwort ist echt. Welche?</p><div class="list">${V.opt.map((o,i)=>`<button class="pl op" data-a="opt" data-v="${i}" aria-pressed="${V.mine===i}" ${o.ich?'disabled':''}><b>${E(o.t)}</b>${o.ich?'<small>Dein eigener Bluff</small>':''}</button>`).join('')}</div>`+fehlt(V.p)+ende()},
  blr(){
    const w=i=>Object.keys(V.res.v).filter(p=>V.res.v[p]===i),e=V.opt.findIndex(o=>!o.by),r=w(e),f=Object.keys(V.res.v).filter(p=>V.res.v[p]!==e);
    return top_(`Bluff, Runde ${V.rnd} von ${V.cfg.r}`)+`<h1 tabindex="-1" class="q">${E(V.q)}</h1><p class="ans"><small>Die echte Antwort</small>${E(V.opt[e].t)}<small>${r.length?'Gewusst: '+L(r):'Niemand hat sie gefunden'}</small></p>`+trink(f,'Schluck')+wait(V.rnd>=V.cfg.r?'Zur Siegerehrung':'Nächste Runde')+
    `<h2>Die Bluffs</h2><div class="list">${V.opt.map((o,i)=>o.by?`<div class="pl op"><b>${E(o.t)}</b><small>von ${o.by.length?L(o.by):'jemandem, der weg ist'}${w(i).length?`, reingefallen: ${L(w(i))}`:', niemand fiel drauf rein'}</small></div>`:'').join('')}</div><h2>Punkte</h2><div class="card">${rangliste().map(p=>`<div class="vr"><b>${E(p.n)}</b><span>${p.s}</span></div>`).join('')}</div>`+ende();
  },
  // ---- Wahrheit oder Pflicht ----
  wp(){
    const p=P(V.act),ich=V.act===V.me,d=ich||isHost(),l=V.last;
    return top_(`Wahrheit oder Pflicht, Runde ${V.rnd}`)+(l&&!l.ok?trink([l.i],'Shot')||`<p class="last">${N(l.i)} ${l.i===V.me?'hast':'hat'} gekniffen.</p>`:'')+`<div class="who">${bird(p)}<div><h1 tabindex="-1">${ich?'Du bist dran':E(p.n)+' ist dran'}</h1></div></div>`+
    (V.ch?`<div class="card"><p><b>${V.ch==='w'?'Wahrheit':'Pflicht'}</b></p><p class="q">${E(V.satz)}</p>${d?`<div class="two"><button class="no" data-a="done" data-v="0">Gekniffen</button><button class="yes" data-a="done" data-v="1">Geschafft</button></div>`:''}</div>${d&&!V.tausch?'<button class="txt" data-a="swap">Einmal tauschen</button>':''}`
      :`<div class="two gr"><button class="yes" data-a="ch" data-v="w" ${d?'':'disabled'}>Wahrheit</button><button class="no" data-a="ch" data-v="p" ${d?'':'disabled'}>Pflicht</button></div>${ich?'':`<p class="c">${E(p.n)} sucht aus.</p>`}`)+(isHost()?'<button class="txt" data-a="skip">Person überspringen</button>':'')+ende();
  }
};
function render(){
  if(!S[V.ph]){if(!sessionStorage.ddf){sessionStorage.ddf=1;location.reload()}return}
  const {left,...rest}=V;delete rest.v;delete rest.on;
  Z.zeige(V);if(V.g==='wolf'&&V.ph==='lobby')Z.laden(Z.stimme(isHost()));
  const nk=JSON.stringify([rest,offen,gift,Z.stimme(isHost()),Z.stumm(),V.ph==='lobby'||V.ph==='vote'?[...on].sort():0]);
  if(nk===key)return;
  // Tastatur am iPhone nicht zuklappen, solange jemand tippt
  if(V.k===lastK&&document.activeElement&&document.activeElement.id==='ans'&&!V.typed&&V.mine===undefined)return;
  key=nk;const neu=V.k!==lastK;
  if(neu){draft='';gift='';if(['imp','wr','wn','wv','wd','wx','impv'].includes(V.ph))offen=false;dl=V.left?performance.now()+V.left:0}
  $('home').classList.add('hid');$('game').classList.remove('hid');
  const y=scrollY;$('game').innerHTML=`<div class="w">${S[V.ph]()}</div>`;
  if(neu){scrollTo(0,0);const h=$('game').querySelector('h1');h&&h.focus({preventScroll:true})}else scrollTo(0,y);
  lastK=V.k;clearInterval(bar);
  if($('bar')&&V.cfg.t){const f=()=>{const b=$('bar'),x=Math.max(0,dl-performance.now())/(V.cfg.t*1000);if(!b)return clearInterval(bar);b.style.width=Math.min(1,x)*100+'%';if(!x)clearInterval(bar)};f();bar=setInterval(f,100)}
}
function take(o,s){
  if(s<seq)return;
  if(o.gone){home(o.e);return}
  if(o.e){const g=$('gerr');if(g)g.textContent=o.e;else{$('net').textContent=o.e;$('net').classList.remove('hid');setTimeout(()=>{$('net').classList.add('hid');$('net').textContent=NET},2500)}return}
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
  Z.zeige({g:''});clearTimeout(tm);clearInterval(bar);me=null;V=null;key='';lastK=-1;on=[];store.set('ddf-online',null);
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
$('game').addEventListener('submit',e=>{e.preventDefault();const a=$('ans').value.trim();if(a){$('ans').blur();const g=$('gerr');if(g)g.textContent='';send({op:e.target.dataset.f,a})}});
$('game').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;awake();
  const a=b.dataset.a,v=b.dataset.v;
  if(a==='stimme'){Z.setze(v,b.dataset.p);return render()}
  if(a==='nochmal')return Z.nochmal();
  if(V&&V.g==='wolf'&&Z.stimme(isHost())!=='0')Z.tippen();
  if(a==='ton')return render();
  if(a==='copy'){const ok=()=>{b.textContent='Kopiert'},no=()=>{b.textContent=link()};try{navigator.clipboard.writeText(link()).then(ok,no)}catch(x){no()}return}
  if(a==='zeig'){offen=!offen;return render()}
  if(a==='heil'||a==='gift'){const n=a==='heil'?'heil':v;gift=gift===n?'':n;return render()}
  if(a==='hexe')return send({op:'hexe',heil:gift==='heil',to:gift&&gift!=='heil'?gift:null});
  if(a==='leave'||a==='kick'||a==='stop'){const alt=b.textContent;if(!b.dataset.s){b.dataset.s=1;b.textContent='Sicher?';setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.textContent=alt}},3000);return}
    if(a==='leave'){const m=me;home('');call({op:'leave',...m}).catch(()=>{});return}return send(a==='stop'?{op:a}:{op:a,to:v})}
  if(a==='cfg')return send({op:'cfg',[b.dataset.k]:/^\d+$/.test(v)?+v:v});
  if(a==='done')return send({op:a,ok:v==='1'});
  if(a==='nie'||a==='opt')return send({op:'vote',to:+v});
  if(a==='ch'||a==='jag')return send({op:a,to:v});
  if(a==='judge')return send({op:'judge',ok:v==='1'});
  if(a==='vote'){$('game').querySelectorAll('[data-a=vote]').forEach(x=>x.setAttribute('aria-pressed',x===b));return send({op:'vote',to:v})}
  send({op:a});
});
for(const ev of['visibilitychange','pageshow','online','focus'])(ev==='visibilitychange'?document:window).addEventListener(ev,()=>{if(!document.hidden&&me){awake();poll()}});
Z.beiAenderung(()=>{if(V)render()});
$('name').value=store.get('ddf-name')||'';
const r=(new URLSearchParams(location.search).get('r')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4),old=store.get('ddf-online');
if(old&&old.tok&&(!r||r===old.room)){me=old;poll()}else invite(r.length===4?r:'');
})();
