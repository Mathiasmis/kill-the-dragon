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
/* Tar inn hvilket cfg-objekt (solo-spillerens egne innstillinger, ELLER et felles-rom sine
   innstillinger) oppgaven skal genereres fra, så denne filen ikke er bundet til én global cfg. */
const nytt=(cfgArg,k,unnga,type)=>{const c=cfgArg.k[k],e=c.egen.map(x=>Math.max(0,Math.round(+x)||0)),E=c.niv==='egen';for(let i=0;i<e.length;i+=2)if(e[i]>e[i+1])[e[i],e[i+1]]=[e[i+1],e[i]];let q,n=0;
 do{const t=type||V(E?c.et:c.typer);q=E?lagEgen(k,t,e):lag[k][t](c.niv,c);q.html=tusen(q.html);if(q.tekst)q.tekst=tusen(q.tekst)}while((noekkel(q)===unnga||(q.brok&&q.ans.n===0))&&++n<40);return q};
const noekkel=q=>(q.tekst||'')+q.html;

/* Svar: gir {n,d,raw} eller null når det ikke er et gyldig tall */
const tolk=(s,brok)=>{s=s.trim();const neg=!brok&&/^[-−–]/.test(s);if(neg)s=s.slice(1);if(!brok)s=s.replace(/\s/g,'');s=s.trim().replace(/\s*\/\s*/,'/').replace(/\s+/g,' ').replace('.',',');let m;
 if(m=/^(\d{1,9})(?:,(\d{1,5}))?$/.exec(s)){const p=10**(m[2]||'').length;const x=F(+(m[1]+(m[2]||'')),p);if(neg)x.n=-x.n;return{...x,kort:!m[2]}}
 if(brok&&(m=/^(?:(\d{1,5}) )?(\d{1,6})\/(\d{1,6})$/.exec(s))&&+m[3])return{...F(+(m[1]||0)*+m[3]+ +m[2],+m[3]),kort:gcd(+m[2],+m[3])===1&&+m[3]>1};return null};
const fasit=q=>{const a=q.ans;if(!q.brok)return tusen(T(a.n/a.d));if(a.d>1&&a.n>a.d)return`${fr(a.n,a.d)}<span>=</span><span>${Math.floor(a.n/a.d)}</span>${fr(a.n%a.d,a.d)}`;return vis(a)};
