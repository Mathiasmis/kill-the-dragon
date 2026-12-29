# Sette opp «Felles kamp»

Dette er en engangsjobb som tar ca. 10 minutter. Du trenger bare en vanlig Google-konto.
Du trenger IKKE å kunne programmere – du skal bare klikke deg gjennom noen skjermbilder
og lime inn to tekstbiter.

Solo-modus (slik spillet fungerer i dag, med delings-lenke/QR per elev) krever ingenting
av dette og fungerer akkurat som før, også uten internett. Det er bare den nye knappen
**«Start felles kamp»** som trenger oppsettet under, og den vil vise en vennlig feilmelding
i stedet for å krasje helt til du har gjort disse stegene.

## 1. Opprett et gratis Firebase-prosjekt

1. Gå til <https://console.firebase.google.com> og logg inn med en Google-konto.
2. Klikk **Legg til prosjekt** (Add project).
3. Gi det et navn, f.eks. «kill-the-dragon». Du kan trygt slå AV Google Analytics for dette
   prosjektet – spillet trenger det ikke.
4. Vent til prosjektet er opprettet.

Dette er gratis (Firebases «Spark»-plan) og mer enn nok til en hel skole – klassekamper
bruker noen få kilobyte data per time.

## 2. Slå på Realtime Database

1. I menyen til venstre: **Databases & Storage → Realtime Database**. (Firebase har flyttet
   denne ut av «Build»-menyen – står det «Build» i din konsoll i stedet, se der.)
2. Klikk **Create Database**.
3. Velg en region i nærheten (f.eks. `europe-west1` i Belgia for Norge).
4. Velg **Start in locked mode** (vi limer inn våre egne regler i neste steg, så dette
   valget spiller egentlig ingen rolle – låst er bare en tryggere standard i mellomtiden).

## 3. Lim inn sikkerhetsreglene

1. Fortsatt inne på Realtime Database: klikk fanen **Rules** øverst.
2. Slett det som står der, og lim inn hele innholdet fra filen
   [`database.rules.json`](./database.rules.json) i dette repoet.
3. Klikk **Publish**.

Disse reglene gjør at hvem som helst kan lese og skrive til et rom de kjenner koden til
(det trengs for at elevene skal kunne bli med uten å logge inn), men validerer at det som
skrives faktisk ser ut som et gyldig spillrom (riktige felter, liv mellom 0 og maks, osv.).
**Vær obs på:** siden elevene ikke logger inn, er det i teorien mulig for noen som kjenner
eller gjetter en firetegns romkode å skrive til det rommet mens kampen pågår. Dette er helt
vanlig for enkle, kontofrie klasseromsverktøy, og det ligger ingen personopplysninger eller
annet sensitivt i et rom – bare liv-tall og hvilke oppgavetyper som er valgt. Vurder gjerne
selv om dette er greit for din bruk. Du finner reglene i Firebase-konsollen under Realtime
Database → Rules om du vil justere dem senere, f.eks. med Firebases egen «Rules Playground»
for å teste endringer før du publiserer dem.

## 4. Hent konfigurasjonen og lim den inn i spillet

1. Enklest: gå til **Project Overview** (prosjektets hjemmeside – klikk prosjektnavnet/
   Firebase-logoen øverst til venstre), og klikk web-ikonet (`</>`) blant app-ikonene midt på
   siden. (Alternativt: tannhjulet helt øverst i menyen til venstre, rett ved siden av
   prosjektnavnet → **Project settings** → **Your apps** → web-ikonet. Samme sted, om du
   trenger å finne konfigurasjonen igjen senere for en app du allerede har registrert.)
2. Gi den et kallenavn (f.eks. «kill-the-dragon-web»). Du trenger ikke Firebase Hosting –
   hopp over det steget.
3. Firebase viser nå en kodeblokk som starter med noe sånt som:
   ```js
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "kill-the-dragon-xxxxx.firebaseapp.com",
     databaseURL: "https://kill-the-dragon-xxxxx-default-rtdb.europe-west1.firebasedatabase.app",
     projectId: "kill-the-dragon-xxxxx",
     storageBucket: "kill-the-dragon-xxxxx.appspot.com",
     appId: "1:123456789:web:abc123"
   };
   ```
4. Åpne filen [`firebase-config.js`](./firebase-config.js) i dette repoet (på GitHub: klikk
   på filen → blyant-ikonet for å redigere), og erstatt alle de seks `"DITT-PROSJEKT..."`-
   verdiene med de ekte verdiene du nettopp kopierte. Lagre (committ) endringen.

Disse verdiene er **ikke** hemmelige – de er bare en adresse til ditt eget prosjekt, omtrent
som et telefonnummer. Det er reglene fra steg 3 som faktisk beskytter dataene.

## 5. Ferdig – test det

1. Åpne lærersiden, still inn kategorier/vanskelighetsgrad som vanlig, og klikk
   **Start felles kamp**.
2. Skann QR-koden med en annen enhet (eller en privat/inkognito-fane, så den ikke deler
   nettleserdata med lærersiden).
3. Svar riktig på et stykke – dragens liv på lærerens skjerm skal gå ned med én gang.

Fungerer det ikke? Den vanligste årsaken er en skrivefeil i `firebase-config.js`, eller at
Realtime Database-reglene ikke ble publisert. Feilmeldingene i spillet ("Fikk ikke kontakt
med Firebase …") og nettleserens utviklerkonsoll (F12) forteller som regel hva som er galt.

## Begrensninger å være klar over

- **Felles kamp krever internett** på både lærerens og elevenes enheter, hele kampen
  igjennom (solo-modus er fortsatt 100 % offline-vennlig som før).
- **Ingen pålogging**: hvem som helst med romkoden kan delta eller skrive til rommet – se
  punktet om sikkerhet i steg 3. Dette er en bevisst avveining for å gjøre det raskt å bli
  med via QR-kode, ikke en forglemmelse.
- Gamle rom i databasen rydder seg ikke selv – de tar svært lite plass, så dette er neppe et
  reelt problem, men du kan slette gamle rom manuelt i Firebase-konsollen under
  Realtime Database → Data om du noen gang ønsker det.
