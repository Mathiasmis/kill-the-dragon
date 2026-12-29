{

let cfg={v:3,hp:100,heal:1,retry:true,simp:false,lyd:true,k:{}};
for(const k in K)cfg.k[k]={on:true,egen:[...K[k].std],et:[k==='brok'?'pm':'vanlig']},settNiv(k,cfg.k[k],5);
try{const s=JSON.parse(localStorage.getItem('ktd-cfg'));if(s&&s.k){for(const k in K)Object.assign(cfg.k[k],s.k[k]);const{k:_,...r}=s;cfg.v=s.v;Object.assign(cfg,r);flytt(cfg)}}catch(e){}
let elev=null,test=null;
const lagre=()=>{if(elev)return;try{localStorage.setItem('ktd-cfg',JSON.stringify(cfg))}catch(e){}};

/* Lyd */
let ac;const pip=(f,t=.1,typ='square',n=0,til=f,v=.08)=>{if(!cfg.lyd)return;try{ac=ac||new AudioContext();ac.resume().catch(()=>{});const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+n;o.type=typ;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(til,s+t);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+t)}catch(e){}};

/* Innstillinger */
const aapne=new Set(['pluss']);
const vis1=q=>q.tekst||`${q.tips?`<span>${q.tips}:</span> `:''}${q.html}`;
const typeHtml=k=>{const m=K[k],c=cfg.k[k],E=c.niv==='egen',alle=E?egneTyper(k):m.typer,valgt=E?c.et:c.typer,tab=!E&&(k==='gange'||k==='dele')&&(valgt.some(t=>['tab','ukjent','rest'].includes(t))||valgt.includes('tekst')&&c.niv<5);
 return`<details data-d="${k}" ${aapne.has(k)?'open':''}><summary>Oppgavetyper: ${valgt.length} av ${alle.length} valgt</summary><div class="typer">${alle.map(([id,n,,fra])=>`<label for="ty-${k}-${id}"><input type="checkbox" id="ty-${k}-${id}" ${valgt.includes(id)?'checked':''}><span>${n}${id==='tekst'?`<small>Kort fortelling med ett regnestykke</small>`:`<small>${fra>c.niv?`Fra ${fra}. trinn: `:''}${nytt(cfg,k,'',id).html}</small>`}</span></label>`).join('')}</div>${tab?`<div class="tab"><span>${k==='gange'?'Hvilke gangetabeller?':'Dele på hvilke tall?'}</span>${TI.map(n=>`<button id="tb-${k}-${n}" data-tb="${n}" aria-pressed="${c.tab.includes(n)}">${n}</button>`).join('')}</div>`:''}<p class="minst" role="status"></p></details>`};
const katHtml=k=>{const m=K[k],c=cfg.k[k];return`<div class="k${c.on?'':' off'}" data-k="${k}" style="--c:${m.c}"><div class="topp"><label class="av" for="on-${k}"><span class="tegn">${m.tegn}</span><input type="checkbox" id="on-${k}" ${c.on?'checked':''}>${m.navn}</label><select id="niv-${k}" aria-label="Vanskelighetsgrad for ${m.navn.toLowerCase()}" ${c.on?'':'disabled'}>${m.niv.map((t,i)=>`<option value="${i+m.fra}" ${c.niv===i+m.fra?'selected':''}>${i+m.fra}. trinn: ${t}</option>`).join('')}<option value="egen" ${c.niv==='egen'?'selected':''}>Egen vanskelighetsgrad</option></select></div>${c.niv==='egen'?`<div class="egen">${m.felt.map((t,i)=>`<label for="e-${k}-${i}">${t}<input type="number" min="0" max="9999" inputmode="numeric" id="e-${k}-${i}" data-e="${i}" value="${c.egen[i]}"></label>`).join('')}</div>`:''}<div class="eks"></div>${typeHtml(k)}</div>`};
const eks=k=>{const e=document.querySelector(`[data-k=${k}] .eks`),q=nytt(cfg,k);e.innerHTML=q.tekst?`<div>Eksempel: ${q.tekst}</div>`:`<span>Eksempel:</span>${vis1(q)}`};
const anslag=()=>{const n=Math.max(1,Math.round(cfg.hp/10.5));$('anslag').textContent=`Terningen tar i snitt 10–11 liv, så klassen trenger omtrent ${n} ${n===1?'riktig':'riktige'} svar.`};
const trinnNaa=()=>{for(let t=1;t<8;t++)if(Object.keys(K).every(k=>cfg.k[k].on===(t>=K[k].fra)&&(!cfg.k[k].on||cfg.k[k].niv===t)))return t;return 0};
const merk=()=>{const t=trinnNaa();document.querySelectorAll('[data-alle]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.alle===t));const eget=t&&Object.keys(K).some(k=>cfg.k[k].on&&(cfg.k[k].typer+''!==stdTyper(k,t)+''||cfg.k[k].tab+''!==stdTab(t)+''));const av=Object.keys(K).filter(k=>t<K[k].fra).map(k=>K[k].navn.toLowerCase());$('trinninfo').textContent=!t?'Eget oppsett. Velg et klassetrinn for å stille alt på nytt.':av.length?`${t}. trinn. Av som standard: ${av.join(', ').replace(/, ([^,]*)$/,' og $1')}.`:`${t}. trinn. Alle kategorier er med.`;if(eget)$('trinninfo').textContent+=' Med dine egne valg av oppgavetyper.'};
const tegnOpp=()=>{merk();$('kats').innerHTML=Object.keys(K).map(katHtml).join('');Object.keys(K).forEach(eks);$('hp').value=cfg.hp;$('heal').value=cfg.heal;$('retry').checked=cfg.retry;$('simp').checked=cfg.simp;anslag();$('fortsett').hidden=!(st&&st.fase!=='seier');$('start').textContent=$('fortsett').hidden?'Start kampen':'Start ny kamp'};
const byttKat=k=>{document.querySelector(`[data-k=${k}]`).outerHTML=katHtml(k);eks(k);merk();lagre()};
/* Slår et valg av eller på og holder rekkefølgen. Det siste valget kan ikke slås av. */
const bytt=(c,f,v,orden)=>{const n=c[f].includes(v)?c[f].filter(x=>x!==v):orden.filter(x=>x===v||c[f].includes(x));if(!n.length)return false;c[f]=n;return true};
const minst=(k,t)=>document.querySelector(`[data-k=${k}] .minst`).textContent=t;
$('kats').addEventListener('toggle',e=>{const k=e.target.dataset.d;if(k)aapne[e.target.open?'add':'delete'](k)},true);
$('kats').addEventListener('click',e=>{const n=+e.target.dataset.tb;if(!n)return;const k=e.target.closest('.k').dataset.k,id=e.target.id;if(!bytt(cfg.k[k],'tab',n,TI))return minst(k,'Minst ett tall må være valgt.');byttKat(k);$(id).focus()});
$('kats').addEventListener('change',e=>{const k=e.target.closest('.k').dataset.k,c=cfg.k[k],id=e.target.id;$('feilm').textContent='';
 if(id.startsWith('on-'))c.on=e.target.checked;else if(id.startsWith('niv-')){if(e.target.value==='egen')c.niv='egen';else settNiv(k,c,+e.target.value);aapne.add(k)}else if(id.startsWith('ty-')){const t=id.split('-')[2],f=c.niv==='egen'?'et':'typer';if(!bytt(c,f,t,(c.niv==='egen'?egneTyper(k):K[k].typer).map(x=>x[0]))){e.target.checked=true;return minst(k,'Minst én oppgavetype må være valgt. Slå av hele kategorien øverst på kortet.')}}else return;byttKat(k);$(id).focus()});
$('kats').addEventListener('input',e=>{if(e.target.dataset.e){const k=e.target.closest('.k').dataset.k;cfg.k[k].egen[e.target.dataset.e]=Math.min(9999,Math.max(0,+e.target.value||0));eks(k);lagre()}});
const klem=(v,a,b,s)=>Number.isFinite(v)?Math.min(b,Math.max(a,Math.round(v))):s;
$('hp').oninput=e=>{if(e.target.value){cfg.hp=klem(+e.target.value,1,9999,100);anslag();lagre()}};$('hp').onchange=()=>$('hp').value=cfg.hp;
$('heal').oninput=e=>{if(e.target.value){cfg.heal=klem(+e.target.value,0,20,1);lagre()}};$('heal').onchange=()=>$('heal').value=cfg.heal;
$('retry').onchange=e=>{cfg.retry=e.target.checked;lagre()};$('simp').onchange=e=>{cfg.simp=e.target.checked;lagre()};
document.querySelectorAll('[data-hp]').forEach(b=>b.onclick=()=>{cfg.hp=klem(cfg.hp+ +b.dataset.hp,1,9999,100);$('hp').value=cfg.hp;anslag();lagre()});
document.querySelectorAll('[data-alle]').forEach(b=>b.onclick=()=>{settTrinn(cfg,+b.dataset.alle);tegnOpp();lagre()});

/* Kampen */
let st=null,runde=0,rulltimer,boblet,pangt;
const skjerm=s=>{document.body.dataset.s=s;scrollTo(0,0);if(s==='start')tegnOpp()};
const nesteQ=()=>{const a=Object.keys(K).filter(k=>cfg.k[k].on);st.q=nytt(cfg,V(a),st.q&&noekkel(st.q));st.fase='svar';st.txt=''};
const humor=()=>{const p=st?st.hp/st.max:1;return p<=0?'m3':p<=.25?'m2':p<=.5?'m1':'m0'};
const dragen=x=>$('drage').setAttribute('class',humor()+(x?' '+x:''));
const hud=()=>{$('fyll').style.width=st.hp/st.max*100+'%';$('hpt').textContent=`${st.hp} / ${st.max} liv`;$('bar').setAttribute('aria-label',`Dragen har ${st.hp} av ${st.max} liv`);$('tall').innerHTML=`<span>Riktige: ${st.ok}</span><span>Feil: ${st.feil}</span>${st.siste?`<span>Siste kast: ${st.siste}</span>`:''}`;$('lyd').textContent=cfg.lyd?'Lyd på':'Lyd av';$('lyd').setAttribute('aria-pressed',cfg.lyd)};
const si=t=>{clearTimeout(boblet);$('boble').textContent=t;$('boble').classList.add('vis');boblet=setTimeout(()=>$('boble').classList.remove('vis'),2800)};
const pang=(a,b)=>{clearTimeout(pangt);$('p1').textContent=a;$('p1').setAttribute('font-size',a.length>9?44:58);$('p2').textContent=b;$('pang').classList.add('vis');pangt=setTimeout(()=>$('pang').classList.remove('vis'),1700)};
const touch=matchMedia('(pointer:coarse)').matches;
const taster=q=>`<div id="taster">${['1','2','3','4','5','⌫',q.brok?'/':',','6','7','8','9','0',q.brok?' ':'−'].map(t=>`<button type="button" data-t="${t}" ${' ⌫'.includes(t)?'class="liten"':''}>${t===' '?'Mellom':t==='⌫'?'Slett':t}</button>`).join('')}<button type="button" class="liten" data-t="C">Tøm</button></div>`;
const panel=()=>{huskElev();const q=st.q,m=K[q.k],P=$('panel');P.style.setProperty('--k',st.fase==='seier'?'#7440b5':m.c);$('terning').hidden=!['kast','rull'].includes(st.fase);const kat=`<div class="b kat">${m.navn}</div>`;
 if(st.fase==='svar'){P.innerHTML=`${kat}${q.tekst?`<p class="oppg" id="oppg">${q.tekst}</p>`:''}${q.tips?`<p>${q.tips}</p>`:''}<form id="skjema" autocomplete="off"><label class="b regn" for="svar">${q.html}${q.etter?'':'<span>=</span>'}</label>${q.etter?`<span class="b regn etter">${q.etter}</span>`:''}<input id="svar" maxlength="12" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="${touch?'none':'text'}" enterkeyhint="send" aria-describedby="meld"><button class="stor">Angrip!</button></form><p id="meld" role="status">${q.brok?'Skriv brøk slik: 3/4. Blandet tall slik: 1 1/2':''}</p>${touch?taster(q):''}<button id="hopp">Hopp over og vis svaret</button>`;
  $('svar').value=st.txt||'';$('svar').oninput=e=>st.txt=e.target.value;if($('taster')){$('taster').onpointerdown=e=>e.preventDefault();$('taster').onclick=e=>{const t=e.target.dataset.t,i=$('svar');if(!t)return;i.value=t==='C'?'':t==='⌫'?i.value.slice(0,-1):i.value+t;i.value=i.value.slice(0,12);st.txt=i.value}}$('skjema').onsubmit=svar;$('hopp').onclick=()=>{st.fase='fasit';panel()};$('svar').focus({preventScroll:true})}
 else if(st.fase==='fasit'){P.innerHTML=`${kat}${q.tekst?`<p class="oppg">${q.tekst}</p>`:''}<div id="skjema"><div class="b regn">${q.html}${q.etter?'':`<span>=</span>${fasit(q)}`}</div>${q.etter?`<div class="b regn">${q.etter}${fasit(q)}</div>`:''}</div><button class="stor" id="neste">Neste stykke</button>`;knapp('neste',()=>{nesteQ();panel()})}
 else if(st.fase==='kast'||st.fase==='rull'){st.fase='kast';P.innerHTML=`${kat}<h2>Riktig!</h2><p>Terningen avgjør hvor mange liv dragen mister.</p><button class="stor" id="kast">Kast terningen</button>`;$('tn').textContent='20';knapp('kast',kast)}
 else{const per=Object.keys(st.per).map(k=>`<span>${K[k].navn}: ${st.per[k][0]} rett, ${st.per[k][1]} feil</span>`).join('');P.innerHTML=`<h2>Dragen er beseiret!</h2><p>Klassen klarte ${st.ok} stykker sammen. Beste terningkast: ${st.best}.</p><div class="res">${per}</div><div class="rad"><button class="stor" id="igjen">Ny kamp</button>${elev?'':'<button id="endre">Endre innstillinger</button>'}</div>`;knapp('igjen',ny);if($('endre'))$('endre').onclick=()=>skjerm('start')}};
/* Kort sperre, så et langt trykk på Enter ikke hopper over neste steg */
const knapp=(id,f)=>{const t=Date.now();$(id).onclick=()=>{if(Date.now()-t>350)f()};$(id).focus({preventScroll:true})};
const tell=i=>{const p=st.per[st.q.k]=st.per[st.q.k]||[0,0];p[i]++};
const svar=e=>{e.preventDefault();const q=st.q,s=$('svar').value,a=tolk(s,q.brok),M=t=>{$('meld').textContent=t;$('svar').focus();$('svar').select()};
 if(!s.trim())return M('Skriv inn et svar først.');
 if(!a)return M(q.brok?'Det kan jeg ikke lese. Skriv for eksempel 3/4, 1 1/2 eller 2.':'Skriv svaret som et tall, for eksempel 12 eller 3,5.');
 if(a.n*q.ans.d===q.ans.n*a.d){if(q.brok&&(q.forkort||cfg.simp)&&!a.kort)return M('Riktig verdi! Men brøken må forkortes helt.');
  st.ok++;tell(0);st.fase='kast';hud();panel();pip(520,.12);pip(780,.2,'square',.12);return}
 st.feil++;tell(1);const f=st.hp;st.hp=Math.min(st.max,st.hp+cfg.heal);const d=st.hp-f;hud();dragen('ild');setTimeout(()=>dragen(),1100);pip(300,.7,'sawtooth',0,60,.12);
 si(d?`Ha! Feil! Jeg får ${d} liv tilbake!`:'Ha! Feil! Jeg har fortsatt '+st.hp+' liv!');
 if(cfg.retry){st.txt='';M('Ikke riktig. Snakk sammen og prøv igjen!');$('svar').value='';$('svar').classList.remove('feil');void $('svar').offsetWidth;$('svar').classList.add('feil')}else{st.fase='fasit';panel()}};
const kast=()=>{if(st.fase!=='kast')return;st.fase='rull';$('kast').disabled=true;$('kast').textContent='Terningen ruller …';const r=runde,v=R(1,20);let n=0;$('terning').classList.add('rull');
 rulltimer=setInterval(()=>{$('tn').textContent=R(1,20);pip(R(180,420),.04);if(++n<14)return;clearInterval(rulltimer);$('terning').classList.remove('rull');$('tn').textContent=v;pip(660,.15);setTimeout(()=>{if(r===runde)treff(v)},900)},90)};
const treff=v=>{$('terning').hidden=true;st.siste=v;st.best=Math.max(st.best,v);st.hp=Math.max(0,st.hp-v);hud();dragen('treff');pang(v===20?'Kritisk treff!':v===1?'Plipp!':v<8?V(['Dask!','Klask!']):v<15?V(['Bang!','Smekk!']):V(['Kaboom!','Krasj!']),`−${v} liv`);pip(160,.4,'sawtooth',0,40,.18);
 if(st.hp<=0){st.fase='seier';[523,659,784,1047].forEach((f,i)=>pip(f,.25,'square',.4+i*.16));setTimeout(()=>dragen(),500);panel()}
 else{setTimeout(()=>dragen(),550);if(v===20)si('AUUU! Det var et supertreff!');else if(v===1)si('Hihi, det kilte!');nesteQ();panel()}};
const stopp=()=>{runde++;clearInterval(rulltimer);$('terning').classList.remove('rull')};
const vis2=()=>{skjerm('kamp');hud();dragen();panel()};
const ny=()=>{if(!Object.keys(K).some(k=>cfg.k[k].on)){$('feilm').textContent='Velg minst én kategori.';return}stopp();st={hp:cfg.hp,max:cfg.hp,ok:0,feil:0,best:0,siste:0,per:{}};nesteQ();vis2()};
$('start').onclick=ny;$('terning').onclick=()=>$('kast')&&$('kast').click();
$('fortsett').onclick=()=>{if(!Object.keys(K).some(k=>cfg.k[k].on)){$('feilm').textContent='Velg minst én kategori.';return}vis2()};
$('meny').onclick=()=>{if(test)return slutt();stopp();if(st.fase==='rull')st.fase='kast';skjerm('start')};
$('lyd').onclick=()=>{cfg.lyd=!cfg.lyd;lagre();hud();if($('svar'))$('svar').focus()};

/* Kode i lenken: k3-liv-heal-valg-gruppe-pluss-minus-gange-dele-brøk. Bare bokstaver, tall og bindestrek. */
const maske=(v,alle)=>alle.reduce((s,x,i)=>s+(v.includes(x)?2**i:0),0),avmaske=(n,alle)=>alle.filter((x,i)=>n>>i&1);
/* Kategori: 0 = av, ellers trinn eller e + egne tall, så t + oppgavetyper og m + tabeller som bitmasker */
const kode=(c,g)=>['k3',c.hp,c.heal,(c.retry?1:0)+(c.simp?2:0),g||'0',...Object.keys(K).map(k=>{const x=c.k[k],E=x.niv==='egen';return!x.on?'0':(E?'e'+x.egen.map(n=>klem(+n,0,9999,0)).join('x'):x.niv)+'t'+maske(E?x.et:x.typer,(E?egneTyper(k):K[k].typer).map(y=>y[0]))+(!E&&(k==='gange'||k==='dele')?'m'+maske(x.tab,TI):'')})].join('-');
/* Leser en lenke/QR-kode tilbake til innstillinger. p = ['k3'|'k2', liv, heal, valg, gruppe, ...én bolk per
   kategori, i samme rekkefølge som Object.keys(K)]. Antall segmenter (p.length) skal alltid være 5 faste
   felt + Object.keys(K).length kategori-bolker – det tallet følger K automatisk, så en ny kategori i K
   (lagt til sist, se regel 1 over K) krever ingen endring her. Alt som ikke er gjenkjennelig gir null
   (ugyldig lenke), aldri en krasjende feil – se også try/catch rundt hele funksjonen. */
const les=h=>{try{
 const p=h.split('-'),ks=Object.keys(K),gml=p[0]==='k2';if(!gml&&p[0]!=='k3'||p.length!==5+ks.length||![p[1],p[2],p[3]].every(x=>/^\d{1,4}$/.test(x)))return null;const c={v:gml?2:3,hp:klem(+p[1],1,9999,100),heal:klem(+p[2],0,20,1),retry:!!(p[3]&1),simp:!!(p[3]&2),lyd:true,k:{}};
 for(let i=0;i<ks.length;i++){const k=ks[i],m=K[k],o=c.k[k]={on:p[5+i]!=='0',egen:[...m.std],et:[egneTyper(k)[0][0]]};settNiv(k,o,Math.max(5,m.fra));if(!o.on)continue;
  let x=p[5+i];if(gml){if(x[0]==='e'&&k==='brok'){const n=x.split('x');o.art=['pm','g','d','av'][n.pop()];x=n.join('x')}x+='t1'}
  const r=/^(?:(\d)|e(\d{1,4}(?:x\d{1,4})*))t(\d{1,5})(?:m(\d{1,4}))?$/.exec(x);if(!r)return null;const E=!r[1],v=avmaske(+r[3],(E?egneTyper(k):m.typer).map(y=>y[0]));if(!v.length)return null;
  if(E){const n=r[2].split('x').map(Number);if(n.length!==m.std.length)return null;Object.assign(o,{niv:'egen',egen:n,et:v})}else{if(+r[1]<m.fra||+r[1]>7)return null;settNiv(k,o,+r[1]);o.typer=v;if(r[4]){const t=avmaske(+r[4],TI);if(!t.length)return null;o.tab=t}}}
 return ks.some(k=>c.k[k].on)?{c:flytt(c),g:p[4]}:null
}catch(e){return null}};
const GR={b:['Blå gruppe','#1769c9'],g:['Grønn gruppe','#19803f'],r:['Rød gruppe','#d02238'],l:['Lilla gruppe','#7440b5']};
/* Elevens kamp huskes på iPaden i tre timer, så en lukket fane ikke ødelegger */
function huskElev(){if(elev&&!test)try{localStorage.setItem('ktd-elev',JSON.stringify({kode:elev,st:{...st,fase:st.fase==='rull'?'kast':st.fase},t:Date.now()}))}catch(e){}}
const visElev=(h,proev)=>{stopp();const o=les(h);elev=h;test=proev||null;st=null;if(o)cfg=o.c;$('elevfeil').hidden=!!o;$('eskann').hidden=true;$('estart').hidden=!o;$('meny').textContent=test?'Avslutt test':'Lærer';$('meny').hidden=!test;$('etest').hidden=!test;
 const g=o&&GR[o.g];$('gr').hidden=!g;if(g){$('gr').textContent=g[0];$('gr').style.setProperty('--g',g[1])}
 $('efort').hidden=true;if(o&&!test)try{const m=JSON.parse(localStorage.getItem('ktd-elev'));if(m&&m.kode===h&&m.st.fase!=='seier'&&Date.now()-m.t<108e5){$('efort').hidden=false;$('efort').onclick=()=>{st=m.st;vis2()}}}catch(e){}
 $('del').hidden=true;$('drage').setAttribute('class','m0');skjerm('elev')};
const slutt=()=>{stopp();cfg=test.cfg;st=test.st;elev=test=null;$('meny').textContent='Lærer';skjerm('start');visDel()};
$('estart').onclick=ny;$('etest').onclick=slutt;

/* Deling */
const MODUS=document.querySelector('meta[name=modus]').content;
/* Nettadressen spillet selv ligger på, brukt som grunnlag for delings-lenken til elevene. */
const egen=()=>MODUS==='laerer'?new URL('./',location.href.split('#')[0]).href:location.href.split('#')[0];
let adr=egen();try{adr=localStorage.getItem('ktd-adr')||adr}catch(e){}
const tegnDel=()=>{const l=adr.split('#')[0]+'#'+kode(cfg,$('gruppe').value);$('lenke').value=l;const q=qrcode(0,'M');q.addData(l);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:16,scalable:true});$('qr').firstChild.setAttribute('role','img');$('qr').firstChild.setAttribute('aria-label','QR-kode til spillet');
 $('delinfo').textContent=adr.startsWith('https://claude.ai/')?'Første gang: Trykk Share på claude.ai og velg «Anyone with the link». Da kan elevene åpne spillet uten Claude-konto.':'';$('kopier').textContent='Kopier lenken'};
const visDel=()=>{if(!Object.keys(K).some(k=>cfg.k[k].on)){$('feilm').textContent='Velg minst én kategori.';return}$('adr').value=adr;tegnDel();$('del').hidden=false;$('lukk').focus({preventScroll:true})};
const lukk=()=>{$('del').hidden=true;$('delknapp').focus()};
$('delknapp').onclick=visDel;$('lukk').onclick=lukk;$('gruppe').onchange=tegnDel;$('del').onkeydown=e=>{if(e.key==='Escape')lukk()};
$('adr').onchange=e=>{const v=e.target.value.trim();adr=/^https?:\/\/\S+$/.test(v)?v:egen();e.target.value=adr;try{localStorage.setItem('ktd-adr',adr)}catch(e){}tegnDel()};
$('kopier').onclick=async()=>{try{await navigator.clipboard.writeText($('lenke').value);$('kopier').textContent='Kopiert!'}catch(e){$('lenke').select();$('kopier').textContent='Marker og kopier selv'}};
$('test').onclick=()=>visElev(kode(cfg,$('gruppe').value),{cfg,st});
const hash=()=>location.hash.slice(1);
addEventListener('hashchange',()=>{if(/^k\d/.test(hash()))MODUS==='elev'?aapneElev(hash()):visElev(hash())});
/* Elevsiden: husker siste kode på iPaden, og kan skanne en ny uten å forlate appen */
const EF=$('elevfeil').textContent;
const aapneElev=h=>{if(/^f\d/.test(h))return window.Felles&&window.Felles.bliMed(h);const ok=h&&les(h);if(ok)try{localStorage.setItem('ktd-kode',h)}catch(e){}visElev(h||'ingen');$('eskann').hidden=false;$('eskann').textContent=ok?'Skann ny QR-kode':'Skann QR-kode';$('elevfeil').textContent=h?EF:'Hei! Skann QR-koden læreren viser, så er du klar til kamp.'};
/* k\d = solo-lenke (sjekkes med les()), f\d = felles-kamp-kode (sjekkes av felles.js selv) */
const finnKode=t=>{const m=/#([kf]\d-[\w-]+)/.exec(t)||/^([kf]\d-[\w-]+)$/.exec(t.trim());if(!m)return null;return/^f\d/.test(m[1])?m[1]:les(m[1])?m[1]:null};
let strom=null,skanner=false;
const lukkSkann=()=>{skanner=false;if(strom)strom.getTracks().forEach(t=>t.stop());strom=null;$('film').srcObject=null;$('skann').hidden=true};
const brukKode=k=>{lukkSkann();history.replaceState(null,'','#'+k);aapneElev(k)};
const hentLeser=()=>window.jsQR?Promise.resolve():new Promise((ok,nei)=>{const x=document.createElement('script');x.src='jsQR.js';x.onload=ok;x.onerror=nei;document.body.append(x)});
const startSkann=async()=>{$('skann').hidden=false;$('limt').value='';$('skannmeld').textContent='Pek kameraet på lærerens QR-kode.';skanner=true;
 try{await hentLeser();const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});if(!skanner)return s.getTracks().forEach(t=>t.stop());strom=s;const v=$('film');v.srcObject=s;await v.play();const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  const se=()=>{if(!skanner)return;if(v.videoWidth){const m=Math.min(1,800/v.videoWidth);c.width=v.videoWidth*m;c.height=v.videoHeight*m;x.drawImage(v,0,0,c.width,c.height);const q=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:'dontInvert'});if(q){const k=finnKode(q.data);if(k)return brukKode(k);$('skannmeld').textContent='Dette er ikke en kode til spillet.'}}setTimeout(se,150)};se()}
 catch(e){$('skannmeld').textContent='Får ikke brukt kameraet. Gi appen lov til å bruke kamera, eller lim inn lenken fra læreren.'}};
$('eskann').onclick=startSkann;$('skannlukk').onclick=lukkSkann;
$('limt').oninput=e=>{const k=finnKode(e.target.value);if(k)brukKode(k);else if(e.target.value.length>12)$('skannmeld').textContent='Lenken virker ikke. Kopier hele lenken fra læreren.'};
if(MODUS&&'serviceWorker'in navigator&&/^http/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
/* Liten bro til felles.js: deler noen av solo-spillets presentasjonsfunksjoner (dragen,
   livsbaren, lyd, tallpanel) i stedet for at felles.js skal bygge opp alt dette på nytt.
   cfg/st/adr gis som gettere, så felles.js alltid leser de ferskeste verdiene – og setSt
   lar felles.js sette en helt ny kamp-tilstand (reassignment, ikke bare endring av felter). */
window.KTD={get cfg(){return cfg},get st(){return st},setSt:s=>{st=s},get adr(){return adr},touch,
 hud,dragen,pang,pip,si,vis1,taster,skjerm,knapp,klem};
const boot=d=>{if(MODUS==='elev'){let k=hash();if(!k)try{k=localStorage.getItem('ktd-kode')||''}catch(e){}return aapneElev(k)}if(/^k\d/.test(hash()))return visElev(hash());if(d&&d.cfg){cfg=flytt(d.cfg);st=d.st}if(d&&d.s==='kamp'&&st)vis2();else tegnOpp()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>test?{cfg:test.cfg,st:test.st,s:'start'}:{cfg,st,s:document.body.dataset.s});
hot?.ready?hot.ready(boot):boot(hot?.data);

}
