{
const $=i=>document.getElementById(i),R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),V=a=>a[R(0,a.length-1)];
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a)||1,F=(n,d=1)=>{const g=gcd(n,d);return{n:n/g,d:d/g}};
const no=x=>String(x).replace('.',','),fr=(n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const vis=f=>f.d===1?String(f.n):fr(f.n,f.d);
/* Klassetrinn 1–7. niv: første trinn kategorien hører til på, og hva stykkene inneholder på hvert trinn */
const A5=[1,2,3,4,5];
/* typer: id, navn, trinn der typen er huket av fra start, trinn typen vanligvis kommer inn */
/* VIKTIG – K er også fasiten for lenke-/QR-formatet lenger ned (se kommentaren over les()):
   1) Rekkefølgen på nøklene (pluss,minus,gange,dele,brok) brukes som posisjon i delte lenker.
      Ikke fjern eller flytt om på dem. En ny kategori skal legges til HELT SIST i objektet.
   2) Rekkefølgen i en kategoris "typer"-liste brukes som bit i en bitmaske (maske/avmaske).
      Ikke fjern eller flytt om på elementer. En ny oppgavetype skal legges til sist i lista.
   3) Antall tall i "std" (egne tallområder) må IKKE endres for en eksisterende kategori – gamle
      lenker med egen vanskelighetsgrad koder nøyaktig std.length tall for den kategorien.
   4) Gjør du noe av dette likevel (nytt format): gi lenken en ny prefix ('k4' i stedet for 'k3')
      med en egen lesegren i les(), så gamle delte lenker fortsatt tolkes med de gamle reglene
      i stedet for å bli lest feil eller avvist. */
const K={
 pluss:{navn:'Pluss',tegn:'+',c:'#1769c9',fra:1,niv:['tall til 20','tall til 100','tall til 1000','tall til 10 000','tall til 100 000','desimaltall','desimaltall og negative tall'],felt:['Første tall fra','til','Andre tall fra','til'],std:[1,50,1,50],
  typer:[['uten','Uten tierovergang',A5,1],['med','Med tierovergang',A5,1],['venner','Tiervenner og hundrevenner',[],1],['tre','Tre tall',[],1],['ukjent','Finn det ukjente tallet',[],1],['des','Desimaltall',[6,7],6],['neg','Negative tall',[7],7],['tekst','Tekstoppgaver',[],1]]},
 minus:{navn:'Minus',tegn:'−',c:'#d02238',fra:1,niv:['tall til 20','tall til 100','tall til 1000','tall til 10 000','tall til 100 000','desimaltall','desimaltall og negative tall'],felt:['Største tall fra','til','Trekk fra, fra','til'],std:[20,50,1,20],
  typer:[['uten','Uten veksling',A5,1],['med','Med veksling',A5,1],['hele','Fra hele tiere, hundrere og tusener',[],1],['ukjent','Finn det ukjente tallet',[],1],['des','Desimaltall',[6,7],6],['neg','Negative tall',[7],7],['tekst','Tekstoppgaver',[],1]]},
 gange:{navn:'Gange',tegn:'·',c:'#19803f',fra:3,niv:['de enkleste tabellene','hele gangetabellen','flersifret · ensifret','tosifret · tosifret, desimaltall','desimaltall · desimaltall'],felt:['Første tall fra','til','Andre tall fra','til'],std:[6,9,2,10],
  typer:[['tab','Gangetabellen',[3,4],3],['hel','Gange med 10, 100 og 1000',[],4],['fler','Flersifret · ensifret',[5],4],['to','Tosifret · tosifret',[6],5],['ukjent','Finn det ukjente tallet',[],3],['des','Desimaltall',[6,7],6],['tekst','Tekstoppgaver',[],3]]},
 dele:{navn:'Dele',tegn:':',c:'#b8186c',fra:3,niv:['de enkleste tabellene','hele deletabellen','flersifret : ensifret','svar med desimaler','dele med desimaltall'],felt:['Svaret fra','til','Del på, fra','til'],std:[2,10,6,9],
  typer:[['tab','Deletabellen',[3,4],3],['hel','Dele på 10, 100 og 1000',[],4],['fler','Flersifret : ensifret',[5],4],['rest','Finn resten',[],4],['ukjent','Finn det ukjente tallet',[],3],['desv','Hele tall, svar med desimaler',[6],6],['des','Desimaltall',[6,7],6],['tekst','Tekstoppgaver',[],3]]},
 brok:{navn:'Brøk',tegn:'½',c:'#c25200',fra:5,niv:['samme nevner, del av tall','ulik nevner, forkorting','ulik nevner, gange og dele'],felt:['Nevner fra','til'],std:[2,8],
  typer:[['samme','Pluss og minus, samme nevner',[5],5],['enkel','Pluss og minus, én nevner utvides',[6],6],['ulik','Pluss og minus, begge utvides',[7],7],['av','Del av et tall',[5],5],['forkort','Forkort brøken',[6],6],['utvid','Utvid brøken',[],6],['desi','Gjør om til desimaltall',[],6],['helt','Brøk ganger helt tall',[],6],['gange','Brøk ganger brøk',[7],7],['dele','Brøk delt på brøk',[7],7],['tekst','Tekstoppgaver',[],5]]}
};
const EGNE=[['vanlig','Vanlige stykker'],['ukjent','Finn det ukjente tallet'],['tekst','Tekstoppgaver']],EGNEB=[['pm','Pluss og minus'],['gange','Gange'],['dele','Dele'],['av','Del av et tall']];
const egneTyper=k=>k==='brok'?EGNEB:EGNE,TI=[1,2,3,4,5,6,7,8,9,10];
const stdTyper=(k,t)=>K[k].typer.filter(x=>x[2].includes(t)).map(x=>x[0]),stdTab=t=>t===3?[2,3,4,5,10]:TI.slice(1);
const settNiv=(k,c,t)=>{c.niv=t;c.typer=stdTyper(k,t);c.tab=stdTab(t)};
const settTrinn=(c,t)=>{for(const k in K){c.k[k].on=t>=K[k].fra;settNiv(k,c.k[k],Math.max(t,K[k].fra))}};
const ART=['pm','gange','dele','av'];
/* Oppsett lagret før klassetrinn kom, regnes om til nærmeste trinn */
const GML={pluss:[1,1,2,3,6],minus:[1,1,2,3,6],gange:[3,3,4,5,6],dele:[3,3,4,5,6],brok:[5,5,6,7,7]};
const flytt=c=>{if(!c.v){for(const k in K)if(c.k[k].niv!=='egen')c.k[k].niv=GML[k][c.k[k].niv-1]||K[k].fra;c.v=2}
 if(c.v===2){for(const k in K){const x=c.k[k],a=x.art;if(x.niv==='egen'){settNiv(k,x,Math.max(5,K[k].fra));x.niv='egen'}else settNiv(k,x,x.niv);x.et=k==='brok'?[{g:'gange',d:'dele',av:'av'}[a]||'pm']:['vanlig'];delete x.art}c.v=3}return c};
let cfg={v:3,hp:100,heal:1,retry:true,simp:false,lyd:true,k:{}};
for(const k in K)cfg.k[k]={on:true,egen:[...K[k].std],et:[k==='brok'?'pm':'vanlig']},settNiv(k,cfg.k[k],5);
try{const s=JSON.parse(localStorage.getItem('ktd-cfg'));if(s&&s.k){for(const k in K)Object.assign(cfg.k[k],s.k[k]);const{k:_,...r}=s;cfg.v=s.v;Object.assign(cfg,r);flytt(cfg)}}catch(e){}
let elev=null,test=null;
const lagre=()=>{if(elev)return;try{localStorage.setItem('ktd-cfg',JSON.stringify(cfg))}catch(e){}};

/* Oppgavegenerator: {k,html,ans:{n,d},brok,forkort,tips} */
const tall=(k,h,n,d=1)=>({k,html:h,ans:F(n,d)});
const pm=(n1,d1,n2,d2,op)=>{if(op==='−'&&n1*d2<n2*d1)[n1,d1,n2,d2]=[n2,d2,n1,d1];return{k:'brok',brok:true,html:`${fr(n1,d1)}<span>${op}</span>${fr(n2,d2)}`,ans:F(op==='+'?n1*d2+n2*d1:n1*d2-n2*d1,d1*d2)}};
const gd=(n1,d1,n2,d2,op)=>({k:'brok',brok:true,html:`${fr(n1,d1)}<span>${op}</span>${fr(n2,d2)}`,ans:op==='·'?F(n1*n2,d1*d2):F(n1*d2,d1*n2)});
const avTall=(a,b)=>{const d=R(a,b),n=R(1,d-1),m=d*R(2,10);return{k:'brok',brok:true,html:`${fr(n,d)}<span>av ${m}</span>`,ans:F(n*m/d)}};
const forkort=()=>{const d=R(2,6);let n;do n=R(1,d-1);while(gcd(n,d)>1);const f=R(2,5);return{k:'brok',brok:true,forkort:true,tips:'Forkort brøken så mye som mulig',html:fr(n*f,d*f),ans:F(n,d)}};
const P=d=>R(1,d-1);
const T=x=>no(x).replace('-','−'),ti=(a,b,m=10)=>R(a*m,b*m);
const des=(k,op,a,b,m)=>tall(k,`${no(a/m)} ${op} ${no(b/m)}`,op==='+'?a+b:a-b,m);
const mente=(a,b)=>{for(;a&&b;a=a/10|0,b=b/10|0)if(a%10+b%10>9)return true;return false},laan=(a,b)=>{for(;b;a=a/10|0,b=b/10|0)if(a%10<b%10)return true;return false};
const trekk=(f,ok)=>{let p,n=0;do p=f();while(!ok(...p)&&++n<4000);return p};
const MX=l=>[20,100,1000,10000,100000][Math.min(l,5)-1],LO=l=>[1,5,50,500,5000][Math.min(l,5)-1];
const pp=l=>{const a=R(LO(l),MX(l)-LO(l));return[a,R(LO(l),MX(l)-a)]},mp=l=>{const a=R(LO(l)*2,MX(l));return[a,R(LO(l),a-1)]};
const UK='<span class="ukj">?</span>';
const ukj=(k,a,op,b,c,m=1)=>{const v=R(0,1),x=n=>T(n/m);return{...tall(k,v?`${UK} ${op} ${x(b)} = ${x(c)}`:`${x(a)} ${op} ${UK} = ${x(c)}`,v?a:b,m),etter:`${UK}<span>=</span>`}};
const txt=(k,t,n,d=1)=>({...tall(k,'Svar',n,d),tekst:t});
const TX={
 pluss:(a,b)=>txt('pluss',V([`Ridderen har ${a} gullmynter og finner ${b} til. Hvor mange gullmynter har han nå?`,`Bueskytteren går ${a} skritt før lunsj og ${b} skritt etter lunsj. Hvor mange skritt går hun til sammen?`,`Det bor ${a} drager i nord og ${b} drager i sør. Hvor mange drager er det til sammen?`]),a+b),
 minus:(a,b)=>txt('minus',V([`Dragen vokter ${a} gullmynter. Heltene tar ${b} av dem. Hvor mange er igjen?`,`Det er ${a} skritt til slottet. Heltene har gått ${b}. Hvor mange skritt er igjen?`,`Ridderen har ${a} poeng, og trollmannen har ${b}. Hvor mange flere poeng har ridderen?`]),a-b),
 gange:(a,b)=>txt('gange',V([`Heltene finner ${a} kister med ${b} gullmynter i hver. Hvor mange gullmynter finner de?`,`Bueskytteren skyter ${b} piler hver dag i ${a} dager. Hvor mange piler skyter hun?`,`Én trylledrikk koster ${b} kroner. Hvor mange kroner koster ${a} trylledrikker?`]),a*b),
 dele:(s,b)=>txt('dele',V([`${b} helter deler ${s*b} gullmynter likt. Hvor mange gullmynter får hver?`,`Trollmannen har ${s*b} piler og legger ${b} piler i hver bunke. Hvor mange bunker blir det?`,`Heltene går ${s*b} kilometer på ${b} dager, like langt hver dag. Hvor mange kilometer går de per dag?`]),s)
};
const min2=(a,b)=>[Math.max(2,a),Math.max(2,b)];
const minT=(a,b)=>{[a,b]=min2(a,b);return a>b?[a,b]:[b+(a===b?2:0),a]};
const samme=()=>{const d=R(3,10);if(R(0,1)){const n=R(1,d-2);return pm(n,d,R(1,d-1-n),d,'+')}const n=R(2,d-1);return pm(n,d,R(1,n-1),d,'−')};
const fraTab=c=>[V(c.tab),R(1,10)];
const lag={
 pluss:{
  uten:l=>{const[a,b]=trekk(()=>pp(l),(a,b)=>!mente(a,b));return tall('pluss',`${a} + ${b}`,a+b)},
  med:l=>{const[a,b]=trekk(()=>pp(l),mente);return tall('pluss',`${a} + ${b}`,a+b)},
  venner:l=>{const[m,s]=V({1:[[10,1]],2:[[10,1],[20,1],[100,10]],3:[[100,1],[1000,100]]}[l]||[[100,1],[1000,10],[1000,1]]),a=R(1,m/s-1)*s;return{...tall('pluss',`${a} + ${UK} = ${m}`,m-a),etter:`${UK}<span>=</span>`}},
  tre:l=>{const m=MX(Math.min(l,4))/3|0,x=[0,0,0].map(()=>R(Math.max(1,m/20|0),m));return tall('pluss',x.join(' + '),x[0]+x[1]+x[2])},
  ukjent:l=>{if(l>5){const a=R(11,99),b=R(11,99);return ukj('pluss',a,'+',b,a+b,10)}const[a,b]=pp(l);return ukj('pluss',a,'+',b,a+b)},
  des:l=>{const m=l===7||!R(0,2)?100:10;return des('pluss','+',ti(1,20,m),ti(1,20,m),m)},
  neg:()=>{const a=R(2,20),b=R(2,20);return R(0,1)?tall('pluss',`−${a} + ${b}`,b-a):tall('pluss',`${a} + (−${b})`,a-b)},
  tekst:l=>TX.pluss(...min2(...pp(Math.min(l,4))))},
 minus:{
  uten:l=>{const[a,b]=trekk(()=>mp(l),(a,b)=>!laan(a,b));return tall('minus',`${a} − ${b}`,a-b)},
  med:l=>{const[a,b]=trekk(()=>mp(l),laan);return tall('minus',`${a} − ${b}`,a-b)},
  hele:l=>{const a=l===1?V([10,20]):l===2?10*R(2,10):l===3?100*R(1,10):1000*R(1,10);let b;do b=R(1,a-1);while(l>1&&b%10===0);return tall('minus',`${a} − ${b}`,a-b)},
  ukjent:l=>{if(l>5){const a=R(31,99),b=R(11,a-5);return ukj('minus',a,'−',b,a-b,10)}const[a,b]=mp(l);return ukj('minus',a,'−',b,a-b)},
  des:l=>{const m=l===7||!R(0,2)?100:10,a=ti(5,20,m);return des('minus','−',a,R(m,a-1),m)},
  neg:()=>{const a=R(1,15),b=R(1,15);return R(0,1)?tall('minus',`${a} − ${a+b}`,-b):tall('minus',`−${a} − ${b}`,-a-b)},
  tekst:l=>TX.minus(...minT(...mp(Math.min(l,4))))},
 gange:{
  tab:(l,c)=>{const[a,b]=fraTab(c);return tall('gange',`${a} · ${b}`,a*b)},
  hel:l=>{const m=V(l>3?[10,100,1000]:[10,100]);if(l>5){const a=R(11,999);return tall('gange',`${no(a/100)} · ${m}`,a*m,100)}const a=R(2,99);return tall('gange',`${a} · ${m}`,a*m)},
  fler:l=>{const[a,b]=l<4?[R(12,49),R(2,5)]:l===4?[R(12,99),R(3,9)]:[R(0,1)?R(12,99):R(101,499),R(3,9)];return tall('gange',`${a} · ${b}`,a*b)},
  to:()=>{const a=R(11,49),b=R(11,29);return tall('gange',`${a} · ${b}`,a*b)},
  ukjent:(l,c)=>{const[a,b]=fraTab(c);return ukj('gange',a,'·',b,a*b)},
  des:l=>{if(l<7){const a=R(11,99),b=R(2,9);return tall('gange',`${no(a/10)} · ${b}`,a*b,10)}const a=R(2,39),b=R(2,19);return tall('gange',`${no(a/10)} · ${no(b/10)}`,a*b,100)},
  tekst:(l,c)=>l<5?TX.gange(...min2(...fraTab(c))):TX.gange(R(3,9),R(12,99))},
 dele:{
  tab:(l,c)=>{const[b,s]=fraTab(c);return tall('dele',`${s*b} : ${b}`,s)},
  hel:l=>{const m=V(l>3?[10,100,1000]:[10,100]);if(l>5){const a=R(11,999),d=V([10,100]);return tall('dele',`${a} : ${d}`,a,d)}const s=R(2,99);return tall('dele',`${s*m} : ${m}`,s)},
  fler:l=>{const[s,b]=l<5?[R(11,30),R(2,5)]:[R(12,150),R(3,9)];return tall('dele',`${s*b} : ${b}`,s)},
  rest:(l,c)=>{const t=c.tab.filter(x=>x>1),b=V(t.length?t:[2,3,4,5]),x=R(1,l<5?10:30),q=R(1,b-1);return{...tall('dele',`${x*b+q} : ${b}`,q),etter:'<span>Rest =</span>',tips:'Hvor mye blir til rest?'}},
  ukjent:(l,c)=>{const[b,s]=fraTab(c);return ukj('dele',s*b,':',b,s)},
  desv:()=>{const b=V([2,4,5]);let a;do a=R(b+1,60);while(a%b===0);return tall('dele',`${a} : ${b}`,a,b)},
  des:l=>{let s,b;if(l<7){s=R(11,60);b=R(2,9);return tall('dele',`${no(s*b/10)} : ${b}`,s,10)}if(R(0,1)){s=R(2,12);b=V([2,3,4,5,6,7,8,9,12,15,25]);return tall('dele',`${no(s*b/10)} : ${no(b/10)}`,s)}s=R(101,499);b=R(2,6);return tall('dele',`${no(s*b/100)} : ${b}`,s,100)},
  tekst:(l,c)=>{if(l>4)return TX.dele(R(12,60),R(3,9));const[b,s]=fraTab(c);return TX.dele(...min2(s,b))}},
 brok:{samme,
  enkel:()=>{const d=R(2,5),D=d*R(2,3);return pm(P(d),d,P(D),D,V(['+','−']))},
  ulik:()=>{let a,b;do{a=R(2,9);b=R(3,9)}while(a%b===0||b%a===0);return pm(P(a),a,P(b),b,V(['+','−']))},
  av:()=>avTall(2,6),forkort,
  utvid:()=>{const d=R(2,9),n=P(d),f=R(2,6);return{...tall('brok',`${fr(n,d)}<span>=</span>${fr(UK,d*f)}`,n*f),etter:`${UK}<span>=</span>`}},
  helt:()=>{const d=R(2,8),n=P(d),h=R(2,6);return{k:'brok',brok:true,html:`${fr(n,d)}<span>· ${h}</span>`,ans:F(n*h,d)}},
  gange:()=>{const a=R(2,8),b=R(2,8);return gd(P(a),a,P(b),b,'·')},
  dele:()=>{const a=R(2,8),b=R(2,8);return gd(P(a),a,P(b),b,':')},
  tekst:l=>{if(R(0,1)){const d=R(3,6),n=P(d),m=d*R(2,10);return{...txt('brok',`Dragen har ${m} tenner og mister ${fr(n,d)} av dem. Hvor mange tenner mister den?`,n*m/d),brok:true}}
   const d=R(4,10),f=l>5?2:1,a=R(1,d-2),b=R(1,(d-1-a)*f);return{...txt('brok',`Heltene spiser ${fr(a,d)} av en pizza til lunsj og ${fr(b,d*f)} til middag. Hvor stor del av pizzaen spiser de?`,a*f+b,d*f),brok:true}}}
};
lag.brok.desi=l=>{const d=V(l<7?[2,4,5,10]:[4,5,20,25,50]),n=P(d);return{...tall('brok',fr(n,d),n,d),tips:'Skriv svaret som desimaltall'}};
/* Egen vanskelighetsgrad: tallene kommer fra lærerens egne områder */
const lagEgen=(k,t,e)=>{
 if(k==='brok'){const A=Math.max(2,e[0]),B=Math.max(2,e[1]),a=R(A,B),b=R(A,B);return t==='av'?avTall(A,B):t==='pm'?pm(P(a),a,P(b),b,V(['+','−'])):gd(P(a),a,P(b),b,t==='gange'?'·':':')}
 let a=R(e[0],e[1]),b=R(e[2],e[3]);if(k==='minus'&&b>a)[a,b]=[b,a];if(k==='dele')b=Math.max(1,b);if(t==='ukjent'&&(k==='gange'||k==='dele')){a=Math.max(1,a);b=Math.max(1,b)}
 if(t==='tekst')return TX[k](...(k==='minus'?minT(a,b):min2(a,b)));
 const op=K[k].tegn,v={pluss:a+b,minus:a-b,gange:a*b,dele:a}[k],x=k==='dele'?a*b:a;return t==='ukjent'?ukj(k,x,op,b,v):tall(k,`${x} ${op} ${b}`,v)};
const tusen=h=>h.replace(/\d{5,}/g,x=>x.replace(/(\d{3})$/,'\u00a0$1'));
const nytt=(k,unnga,type)=>{const c=cfg.k[k],e=c.egen.map(x=>Math.max(0,Math.round(+x)||0)),E=c.niv==='egen';for(let i=0;i<e.length;i+=2)if(e[i]>e[i+1])[e[i],e[i+1]]=[e[i+1],e[i]];let q,n=0;
 do{const t=type||V(E?c.et:c.typer);q=E?lagEgen(k,t,e):lag[k][t](c.niv,c);q.html=tusen(q.html);if(q.tekst)q.tekst=tusen(q.tekst)}while((noekkel(q)===unnga||(q.brok&&q.ans.n===0))&&++n<40);return q};
const noekkel=q=>(q.tekst||'')+q.html;

/* Svar: gir {n,d,raw} eller null når det ikke er et gyldig tall */
const tolk=(s,brok)=>{s=s.trim();const neg=!brok&&/^[-−–]/.test(s);if(neg)s=s.slice(1);if(!brok)s=s.replace(/\s/g,'');s=s.trim().replace(/\s*\/\s*/,'/').replace(/\s+/g,' ').replace('.',',');let m;
 if(m=/^(\d{1,9})(?:,(\d{1,5}))?$/.exec(s)){const p=10**(m[2]||'').length;const x=F(+(m[1]+(m[2]||'')),p);if(neg)x.n=-x.n;return{...x,kort:!m[2]}}
 if(brok&&(m=/^(?:(\d{1,5}) )?(\d{1,6})\/(\d{1,6})$/.exec(s))&&+m[3])return{...F(+(m[1]||0)*+m[3]+ +m[2],+m[3]),kort:gcd(+m[2],+m[3])===1&&+m[3]>1};return null};
const fasit=q=>{const a=q.ans;if(!q.brok)return tusen(T(a.n/a.d));if(a.d>1&&a.n>a.d)return`${fr(a.n,a.d)}<span>=</span><span>${Math.floor(a.n/a.d)}</span>${fr(a.n%a.d,a.d)}`;return vis(a)};

/* Lyd */
let ac;const pip=(f,t=.1,typ='square',n=0,til=f,v=.08)=>{if(!cfg.lyd)return;try{ac=ac||new AudioContext();ac.resume().catch(()=>{});const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+n;o.type=typ;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(til,s+t);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+t)}catch(e){}};

/* Innstillinger */
const aapne=new Set(['pluss']);
const vis1=q=>q.tekst||`${q.tips?`<span>${q.tips}:</span> `:''}${q.html}`;
const typeHtml=k=>{const m=K[k],c=cfg.k[k],E=c.niv==='egen',alle=E?egneTyper(k):m.typer,valgt=E?c.et:c.typer,tab=!E&&(k==='gange'||k==='dele')&&(valgt.some(t=>['tab','ukjent','rest'].includes(t))||valgt.includes('tekst')&&c.niv<5);
 return`<details data-d="${k}" ${aapne.has(k)?'open':''}><summary>Oppgavetyper: ${valgt.length} av ${alle.length} valgt</summary><div class="typer">${alle.map(([id,n,,fra])=>`<label for="ty-${k}-${id}"><input type="checkbox" id="ty-${k}-${id}" ${valgt.includes(id)?'checked':''}><span>${n}${id==='tekst'?`<small>Kort fortelling med ett regnestykke</small>`:`<small>${fra>c.niv?`Fra ${fra}. trinn: `:''}${nytt(k,'',id).html}</small>`}</span></label>`).join('')}</div>${tab?`<div class="tab"><span>${k==='gange'?'Hvilke gangetabeller?':'Dele på hvilke tall?'}</span>${TI.map(n=>`<button id="tb-${k}-${n}" data-tb="${n}" aria-pressed="${c.tab.includes(n)}">${n}</button>`).join('')}</div>`:''}<p class="minst" role="status"></p></details>`};
const katHtml=k=>{const m=K[k],c=cfg.k[k];return`<div class="k${c.on?'':' off'}" data-k="${k}" style="--c:${m.c}"><div class="topp"><label class="av" for="on-${k}"><span class="tegn">${m.tegn}</span><input type="checkbox" id="on-${k}" ${c.on?'checked':''}>${m.navn}</label><select id="niv-${k}" aria-label="Vanskelighetsgrad for ${m.navn.toLowerCase()}" ${c.on?'':'disabled'}>${m.niv.map((t,i)=>`<option value="${i+m.fra}" ${c.niv===i+m.fra?'selected':''}>${i+m.fra}. trinn: ${t}</option>`).join('')}<option value="egen" ${c.niv==='egen'?'selected':''}>Egen vanskelighetsgrad</option></select></div>${c.niv==='egen'?`<div class="egen">${m.felt.map((t,i)=>`<label for="e-${k}-${i}">${t}<input type="number" min="0" max="9999" inputmode="numeric" id="e-${k}-${i}" data-e="${i}" value="${c.egen[i]}"></label>`).join('')}</div>`:''}<div class="eks"></div>${typeHtml(k)}</div>`};
const eks=k=>{const e=document.querySelector(`[data-k=${k}] .eks`),q=nytt(k);e.innerHTML=q.tekst?`<div>Eksempel: ${q.tekst}</div>`:`<span>Eksempel:</span>${vis1(q)}`};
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
const nesteQ=()=>{const a=Object.keys(K).filter(k=>cfg.k[k].on);st.q=nytt(V(a),st.q&&noekkel(st.q));st.fase='svar';st.txt=''};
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
const aapneElev=h=>{const ok=h&&les(h);if(ok)try{localStorage.setItem('ktd-kode',h)}catch(e){}visElev(h||'ingen');$('eskann').hidden=false;$('eskann').textContent=ok?'Skann ny QR-kode':'Skann QR-kode';$('elevfeil').textContent=h?EF:'Hei! Skann QR-koden læreren viser, så er du klar til kamp.'};
const finnKode=t=>{const m=/#(k\d-[\w-]+)/.exec(t)||/^(k\d-[\w-]+)$/.exec(t.trim());return m&&les(m[1])?m[1]:null};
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
const boot=d=>{if(MODUS==='elev'){let k=hash();if(!k)try{k=localStorage.getItem('ktd-kode')||''}catch(e){}return aapneElev(k)}if(/^k\d/.test(hash()))return visElev(hash());if(d&&d.cfg){cfg=flytt(d.cfg);st=d.st}if(d&&d.s==='kamp'&&st)vis2();else tegnOpp()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>test?{cfg:test.cfg,st:test.st,s:'start'}:{cfg,st,s:document.body.dataset.s});
hot?.ready?hot.ready(boot):boot(hot?.data);

}
