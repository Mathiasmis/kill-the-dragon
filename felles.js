/* Delt flerspiller-modus («felles kamp»): hele klassen kjemper sammen mot én felles drage,
 * med delt liv i Firebase Realtime Database. Hver elev får sitt eget regnestykke – akkurat
 * som i solo-modus, generert lokalt med samme oppgaver.js – men et riktig svar gjør skade på
 * ÉN felles drage som vises på lærerens tavle. Dette unngår flaskehalsen med at alle må
 * svare på nøyaktig det samme stykket før klassen kan gå videre.
 *
 * Rekkefølgen filene lastes i betyr noe:
 *  qrcode-generator.js, oppgaver.js, felles.js, spill.js
 * felles.js må lastes FØR spill.js, fordi spill.js sin boot() kaller window.Felles.bliMed()
 * synkront helt til slutt i egen kjøring. felles.js sine egne funksjoner henter derimot
 * window.KTD (broen fra spill.js) først når de faktisk blir kalt, altså lenge etter at
 * spill.js er ferdig lastet – se spill.js for hva broen inneholder og hvorfor den trengs
 * (spill.js sine indre variabler lever i en blokk og er usynlige utenfra).
 *
 * Romformat i Firebase, under /rom/<kode>:
 *  { cfg:{k:{...som cfg.k i spill.js}, retry, simp, heal}, max, hp, ok, feil, fase:'kamp'|'ferdig' }
 * Lenkeformat til elevene: #f1-<kode> (fire tegn, samme stil som k3-lenkene i spill.js).
 *
 * Firebase-konfigurasjonen (FIREBASE_CONFIG) kommer fra firebase-config.js, som læreren
 * fyller ut med sitt eget, gratis Firebase-prosjekt (se oppsettsinstruksjonene). Helt til
 * det er gjort, virker fortsatt alt annet i spillet som før – det er bare «Start felles
 * kamp» og det å bli med via en #f1-lenke som trenger Firebase.
 */
(function(){
'use strict';

const OPPSATT=typeof FIREBASE_CONFIG!=='undefined'&&FIREBASE_CONFIG&&FIREBASE_CONFIG.databaseURL&&!/DITT-PROSJEKT/.test(FIREBASE_CONFIG.databaseURL);
if(typeof firebase!=='undefined'&&OPPSATT){try{firebase.initializeApp(FIREBASE_CONFIG)}catch(e){}}

const romRef=kode=>firebase.database().ref('rom/'+kode);
const ROMTEGN='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // uten 0/O/1/I/L, så en kode er lett å lese/skrive av fra tavlen
const nyKode=()=>Array.from({length:4},()=>ROMTEGN[R(0,ROMTEGN.length-1)]).join('');
const romCfgFra=c=>({k:JSON.parse(JSON.stringify(c.k)),retry:!!c.retry,simp:!!c.simp,heal:c.heal});
const ingenFirebase=()=>{const P=$('panel');if(P)P.innerHTML='<p>Felles kamp krever at læreren setter opp et gratis Firebase-prosjekt først. Se oppsettsinstruksjonene som fulgte med spillet.</p>'};

/* ---------- Vert (lærerens tavle) ---------- */
let vertKode=null,vertRef=null,vertSisteHp=null,vertPoll=null,vertFerdigVist=false;

const startFelles=()=>{
 if(!OPPSATT)return ingenFirebase();
 const c=KTD.cfg;
 if(!Object.keys(K).some(k=>c.k[k].on)){$('feilm').textContent='Velg minst én kategori.';return}
 vertKode=nyKode();vertRef=romRef(vertKode);vertSisteHp=null;vertFerdigVist=false;
 KTD.setSt({hp:c.hp,max:c.hp,ok:0,feil:0,best:0,siste:0,per:{}});
 KTD.skjerm('kamp');document.body.dataset.vert='join';$('panel').innerHTML='<p>Oppretter felles kamp …</p>';
 vertRef.set({cfg:romCfgFra(c),max:c.hp,hp:c.hp,ok:0,feil:0,fase:'kamp',start:Date.now()})
  .then(()=>{
   vertRef.on('value',snap=>vertOppdater(snap.val()));
   /* Sikkerhetsnett: skulle den vanlige sanntidslytteren over noen gang slutte å oppdatere
      seg (f.eks. etter en kortvarig nettverks-hikke på klasseromswifien), henter dette inn
      og retter opp riktig tilstand i løpet av noen sekunder – tavla skal aldri kunne bli
      stående fast for alltid på et gammelt bilde. Harmløst å kalle vertOppdater på nytt med
      samme data den allerede har vist. */
   vertPoll=setInterval(()=>{if(vertRef)vertRef.once('value').then(snap=>vertOppdater(snap.val())).catch(()=>{})},2000);
  })
  .catch(()=>{$('panel').innerHTML='<p>Fikk ikke kontakt med Firebase. Sjekk nettet og at Firebase-prosjektet er satt opp riktig.</p>'});
};

const vertOppdater=rom=>{
 if(!rom)return;
 /* Når dragen først er vist som beseiret på tavla, skal den ALDRI kunne gå tilbake til å vise
    en pågående kamp igjen, uansett hva en senere oppdatering fra Firebase skulle si – en elev
    sin enhet skal uansett ikke kunne la tavla «hente seieren tilbake» midt i en runde. */
 if(vertFerdigVist)return;
 const st=KTD.st;
 st.hp=rom.hp;st.max=rom.max;st.ok=rom.ok;st.feil=rom.feil;
 KTD.hud();
 /* forrigeHp/altVarSeierFor fanges opp FØR vi skriver over dem, slik at den egentlige
    tilstanden (vertSisteHp, st.fase, og – viktigst – selve panelet under) alltid blir
    riktig oppdatert med én gang, uansett hva som skjer i animasjons-/lydkoden lenger ned.
    Den koden er bare pynt (treff-animasjon, smell-lyd, seiersfanfare); skulle noe uventet
    der kaste en feil, skal det aldri kunne la tavla fryse fast på et gammelt bilde. */
 const forrigeHp=vertSisteHp,altVarSeierFor=st.fase==='seier';
 vertSisteHp=rom.hp;
 if(rom.fase==='ferdig')st.fase='seier';
 tegnVertPanel(rom);
 try{
  if(forrigeHp!==null&&rom.hp<forrigeHp){
   const skade=forrigeHp-rom.hp;
   st.siste=skade;st.best=Math.max(st.best,skade);
   KTD.dragen('treff');
   KTD.pang(skade>=20?'Kritisk treff!':skade<8?V(['Dask!','Klask!']):skade<15?V(['Bang!','Smekk!']):V(['Kaboom!','Krasj!']),`−${skade} liv`);
   KTD.pip(160,.4,'sawtooth',0,40,.18);
   setTimeout(()=>{try{KTD.dragen()}catch(e){}},550);
  }else if(forrigeHp!==null&&rom.hp>forrigeHp){
   KTD.dragen('ild');setTimeout(()=>{try{KTD.dragen()}catch(e){}},1100);KTD.pip(300,.7,'sawtooth',0,60,.12);
  }
  if(rom.fase==='ferdig'&&!altVarSeierFor){[523,659,784,1047].forEach((f,i)=>KTD.pip(f,.25,'square',.4+i*.16));setTimeout(()=>{try{KTD.dragen()}catch(e){}},500)}
 }catch(e){/* se kommentaren over - tilstanden er allerede korrekt uansett */}
};

const tegnVertPanel=rom=>{
 const st=KTD.st,P=$('panel');
 if(rom.fase==='ferdig'){
  vertFerdigVist=true;
  document.body.dataset.vert='ferdig';
  P.innerHTML=`<h2>Dragen er beseiret!</h2><p>Klassen klarte ${st.ok} riktige svar sammen (${st.feil} feil underveis).</p><button class="stor" id="vny">Ny felles kamp</button>`;
  KTD.knapp('vny',()=>{stoppFelles();startFelles()});
  return;
 }
 if(!$('vert-qr')){
  const lenke=KTD.adr.split('#')[0]+'#f1-'+vertKode;
  P.innerHTML=`<div id="vert-join"><div id="vert-qr"></div><div id="vert-join-txt"><div class="b kat">Bli med!</div><p>Skann QR-koden, eller gå til <b>${KTD.adr.split('#')[0].replace(/^https?:\/\//,'')}</b> og skriv inn koden <b>${vertKode}</b>.</p></div></div><button id="vert-avslutt">Avslutt felles kamp</button>`;
  const q=qrcode(0,'M');q.addData(lenke);q.make();$('vert-qr').innerHTML=q.createSvgTag({cellSize:5,margin:12,scalable:true});
  $('vert-qr').firstChild.setAttribute('role','img');$('vert-qr').firstChild.setAttribute('aria-label','QR-kode elevene skanner for å bli med');
  $('vert-avslutt').onclick=stoppFelles;
 }
 /* Riktige/feil vises allerede i den vanlige HUD-linjen øverst (KTD.hud() over) – ingen
    grunn til å gjenta tallene her nede også, det ga bare bortkastet høyde i panelet. */
};

const stoppFelles=()=>{if(vertRef)vertRef.off();vertRef=null;vertKode=null;vertSisteHp=null;vertFerdigVist=false;if(vertPoll)clearInterval(vertPoll);vertPoll=null;delete document.body.dataset.vert;KTD.skjerm('start')};

/* ---------- Elev (spiller med egen enhet) ---------- */
let elevKode=null,elevRef=null,elevCfg=null,elevSpm=null,elevFeil=0,elevPoll=null,elevStart=null,elevFerdigVist=false;

const bliMed=h=>{
 const m=/^f1-([A-Z0-9]{4})$/.exec(h);
 if(!OPPSATT)return ingenFirebase();
 if(!m){$('elevfeil').hidden=false;$('elevfeil').textContent='Denne koden virker ikke. Be læreren om å vise QR-koden på nytt.';$('estart').hidden=true;$('eskann').hidden=false;return KTD.skjerm('elev')}
 elevKode=m[1];elevRef=romRef(elevKode);
 $('estart').hidden=true;$('eskann').hidden=false;$('etest').hidden=true;$('gr').hidden=true;$('efort').hidden=true;$('elevfeil').hidden=true;
 KTD.skjerm('elev');
 elevRef.once('value').then(snap=>{
  const rom=snap.val();
  if(!rom){$('elevfeil').hidden=false;$('elevfeil').textContent='Fant ingen felles kamp med denne koden. Be læreren om å vise en ny QR-kode.';return}
  elevCfg=rom.cfg;elevStart=rom.start||null;
  KTD.setSt({hp:rom.hp,max:rom.max,ok:rom.ok,feil:rom.feil,best:0,siste:0,per:{}});
  KTD.skjerm('kamp');
  if(rom.fase==='ferdig')tegnElevFerdig(rom);else nyttSporsmaalElev();
  elevRef.on('value',snap=>tegnElevHp(snap.val()));
  /* Samme sikkerhetsnett som på lærerens tavle (se startFelles): skulle den vanlige
     sanntidslytteren over noen gang slutte å oppdatere seg, henter dette inn og retter opp
     riktig tilstand i løpet av noen sekunder i stedet for at eleven blir sittende fast. */
  elevPoll=setInterval(()=>{if(elevRef)elevRef.once('value').then(snap=>tegnElevHp(snap.val())).catch(()=>{})},2000);
 }).catch(()=>{$('elevfeil').hidden=false;$('elevfeil').textContent='Fikk ikke kontakt med Firebase. Sjekk nettet og prøv igjen.'});
};

const tegnElevHp=rom=>{
 if(!rom)return;
 /* Når seiers-popupen først er vist, skal INGENTING fra Firebase kunne endre skjermen mer -
    verken hp-linjen øverst eller noe annet - se forklaringen ved vertFerdigVist (tavla har
    samme beskyttelse). */
 if(elevFerdigVist)return;
 const st=KTD.st;
 st.hp=rom.hp;st.max=rom.max;st.ok=rom.ok;st.feil=rom.feil;
 KTD.hud();
 if(rom.fase==='ferdig')tegnElevFerdig(rom);
};

const tegnElevFerdig=rom=>{
 if(elevRef){elevRef.off();elevRef=null}
 if(elevPoll){clearInterval(elevPoll);elevPoll=null}
 /* Vist én gang - og aldri fjernet eller tegnet om igjen etter dette, same hva en senere,
    forsinket oppdatering fra Firebase skulle si. Regnestykket eleven holdt på med blir
    stående urørt bak overlegget (se #felles-seier i stil.css) - det er bare ikke lenger
    mulig å svare på det, siden kampen er over. */
 if(elevFerdigVist)return;
 elevFerdigVist=true;
 const st=KTD.st;
 /* elevSvar sitt eget .then() kaller hit direkte (uten å gå veien om tegnElevHp over) når
    akkurat DENNE elevens svar var det dødelige - da har st.ok ellers ikke rukket å bli
    oppdatert med det aller siste, friske tallet fra rom ennå. rom er alltid med når det
    finnes (her og fra tegnElevHp over); bare bliMed sitt aller første, direkte kall ved en
    elev som kommer til en allerede avsluttet kamp mangler det, og da er st allerede satt
    riktig rett over av KTD.setSt(). */
 if(rom){st.ok=rom.ok;st.feil=rom.feil}
 const sek=elevStart?Math.max(0,Math.round((Date.now()-elevStart)/1000)):null;
 const tid=sek===null?'':sek<60?`${sek} sek`:`${Math.floor(sek/60)} min ${sek%60} sek`;
 const div=document.createElement('div');
 div.id='felles-seier';
 div.innerHTML=`<div class="kort"><h2>🐉 Dragen er beseiret!</h2><div class="stats">${tid?`<span>⏱️ ${tid}</span>`:''}<span>✅ ${st.ok} ${st.ok===1?'oppgave':'oppgaver'} løst sammen</span></div><button class="stor" id="felles-lukk">Lukk fane</button><p class="lukk">Du kan nå lukke denne fanen.</p></div>`;
 document.body.appendChild(div);
 /* window.close() virker bare i noen nettlesere/sammenhenger (en side kan vanligvis bare
    lukke en fane den selv åpnet med skript) - derfor står «Du kan nå lukke denne fanen»
    uansett, som den egentlige, pålitelige instruksjonen. */
 $('felles-lukk').onclick=()=>{try{window.close()}catch(e){}};
};

const nyttSporsmaalElev=()=>{
 /* Denne kalles bl.a. fra en setTimeout 1,1 sek etter et riktig svar (se elevSvar). Er kampen
    avgjort av NOEN ANDRE i løpet av de 1,1 sekundene, har tegnElevFerdig() allerede tegnet om
    hele #panel til seiersskjermen og satt elevRef=null – uten denne sjekken ville denne
    forsinkede kallet likevel tegne et helt nytt regnestykke OVER seiersskjermen et par
    sekunder senere, og eleven ville sitte igjen med et dødt skjema (ethvert forsøk på å svare
    ville da feile, siden elevRef ikke lenger finnes). */
 if(!elevRef)return;
 const a=Object.keys(K).filter(k=>elevCfg.k[k].on);
 elevSpm=nytt(elevCfg,V(a),elevSpm&&noekkel(elevSpm));
 elevFeil=0;
 tegnElevPanel();
};

const tegnElevPanel=()=>{
 const q=elevSpm,m=K[q.k],P=$('panel');
 P.style.setProperty('--k',m.c);
 /* #elev-hopp («Hopp over») starter skjult og vises først etter 2 feil svar på dette
    stykket (se elevSvar) – den som sitter fast skal ikke måtte stå fast for alltid. */
 P.innerHTML=`<div class="b kat">${m.navn}</div>${q.tekst?`<p class="oppg">${q.tekst}</p>`:''}${q.tips?`<p>${q.tips}</p>`:''}<form id="skjema" autocomplete="off"><label class="b regn" for="svar">${q.html}${q.etter?'':'<span>=</span>'}</label>${q.etter?`<span class="b regn etter">${q.etter}</span>`:''}<input id="svar" maxlength="12" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="${KTD.touch?'none':'text'}" enterkeyhint="send" aria-describedby="meld"><button class="stor">Angrip!</button></form><p id="meld" role="status">${q.brok?'Skriv brøk slik: 3/4. Blandet tall slik: 1 1/2':''}</p>${KTD.touch?KTD.taster(q):''}<button id="elev-hopp" hidden>Hopp over</button>`;
 $('svar').value='';
 if($('taster')){$('taster').onpointerdown=e=>e.preventDefault();$('taster').onclick=e=>{const t=e.target.dataset.t,i=$('svar');if(!t)return;i.value=t==='C'?'':t==='⌫'?i.value.slice(0,-1):i.value+t;i.value=i.value.slice(0,12)}}
 $('skjema').onsubmit=elevSvar;
 $('elev-hopp').onclick=nyttSporsmaalElev;
 $('svar').focus({preventScroll:true});
};

const elevSvar=e=>{
 e.preventDefault();
 const q=elevSpm,s=$('svar').value,a=tolk(s,q.brok),M=t=>{$('meld').textContent=t;$('svar').focus();$('svar').select()};
 if(!s.trim())return M('Skriv inn et svar først.');
 if(!a)return M(q.brok?'Det kan jeg ikke lese. Skriv for eksempel 3/4, 1 1/2 eller 2.':'Skriv svaret som et tall, for eksempel 12 eller 3,5.');
 const riktig=a.n*q.ans.d===q.ans.n*a.d;
 if(riktig&&q.brok&&(q.forkort||elevCfg.simp)&&!a.kort)return M('Riktig verdi! Men brøken må forkortes helt.');
 const knapp=$('skjema').querySelector('button');
 $('svar').disabled=true;knapp.disabled=true;
 const roll=riktig?R(1,20):0;
 elevRef.transaction(rom=>{
  if(!rom||rom.fase==='ferdig')return; // avbryt - kampen er allerede over, ingen endring
  if(riktig){const hp=Math.max(0,rom.hp-roll);return{...rom,hp,ok:rom.ok+1,fase:hp<=0?'ferdig':'kamp'}}
  return{...rom,hp:Math.min(rom.max,rom.hp+elevCfg.heal),feil:rom.feil+1};
 }).then(res=>{
  const rom=res.committed?res.snapshot.val():null;
  if(!rom||rom.fase==='ferdig')return tegnElevFerdig(rom);
  /* En annen elev kan ha avgjort kampen (via sin egen transaksjon) i tiden mellom at VI
     sendte svaret vårt og at denne .then()-koden faktisk kjører – tegnElevFerdig() har da
     allerede tegnet om hele #panel (og satt elevRef=null) via den vanlige elevRef.on('value')
     -lytteren, lenge før vi kommer hit. Uten denne sjekken ville koden under prøve å skrive
     til $('svar')/$('meld') som ikke lenger finnes, kaste en feil, og la DENNE eleven sitte
     fast midt i en handling som aldri fullfører seg selv visuelt. */
  if(!elevRef)return;
  if(riktig){
   /* Vis "Riktig! ..." en liten stund før neste stykke – ellers skrives meldingen over av
      det nye spørsmålet i samme håndtering, og eleven rekker aldri å se den. */
   M(`Riktig! Du gjorde ${roll} skade.`);setTimeout(nyttSporsmaalElev,1100);
  }else{
   $('svar').disabled=false;if(knapp)knapp.disabled=false;
   elevFeil++;
   M(elevFeil>=2?'Ikke riktig. Prøv igjen, eller hopp over.':'Ikke riktig. Prøv igjen!');
   $('svar').value='';$('svar').classList.remove('feil');void $('svar').offsetWidth;$('svar').classList.add('feil');$('svar').focus();
   if(elevFeil>=2)$('elev-hopp').hidden=false;
  }
 }).catch(()=>{$('svar').disabled=false;if(knapp)knapp.disabled=false;M('Fikk ikke kontakt med Firebase. Sjekk nettet og prøv igjen.')});
};

/* Mobiler strupar ofte både den vanlige sanntidslytteren OG setInterval-sikkerhetsnettet når
   skjermen låses eller eleven bytter til en annen app – en vanlig årsak til at en elev-enhet
   kan bli hengende midt i en felles kamp uten at noe i koden over egentlig er «i stykker».
   Så snart fanen blir synlig/aktiv igjen (skjermen låses opp, eleven kommer tilbake), henter
   dette straks inn riktig tilstand på nytt i stedet for å vente på neste tidsavbrudd. */
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)return;
 if(vertRef)vertRef.once('value').then(snap=>vertOppdater(snap.val())).catch(()=>{});
 if(elevRef)elevRef.once('value').then(snap=>tegnElevHp(snap.val())).catch(()=>{});
});

if($('startFelles'))$('startFelles').onclick=startFelles;
window.Felles={bliMed,startFelles,get spm(){return elevSpm},get vertKode(){return vertKode}}; // spm/vertKode er kun til automatisk testing
})();
