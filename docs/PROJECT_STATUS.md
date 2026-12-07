# Starea proiectului — v1.6.0, 2026-12-07

Car Color Studio integrat separat la #color_studio, accesibil în navigarea Module suplimentare, fără cont sau servicii externe. Utilizează toate cele cinci fotografii reale existente, la rezoluție nativă, cu decupaje fără umbre de sol și numere mascate. Măștile validate din galerie sunt reutilizate pentru a proteja emblemele, geamurile, jantele, anvelopele, luminile, grilele și plăcuțele. Corectat rendererul vechi care decupa incorect noile imagini și avea doar patru unghiuri.

Cerc cromatic, luminozitate, selector nativ, HEX validat, șase culori rapide, finisaje lucios/metalic/mat, original, cinci unghiuri, gest de glisare, zoom și tastatură. Nuanța și finisajul sunt salvate separat pe vehicul/preview în setări locale incluse în backup. Lumina și reflexiile fotografice sunt păstrate; rezultatul este orientativ, nu măsurare colorimetrică a vopselei fizice. Nu se pretinde reconstrucție 3D.

Verificări locale: ESLint/TypeScript, 38 teste unitare, build; cele 36 scenarii E2E existente au trecut. Cele trei scenarii noi Studio au trecut după corectarea așteptării din test pentru HEX-ul implicit al galeriei, confirmând cinci unghiuri, finisaj, culoare persistentă după reload, original, separare de galerie și fără overflow la 1440/390/320 px. Capturi desktop/mobil inspectate în docs/previews/color-studio-{desktop,mobile}.png. Publicare v1.6.0 finalizată: commit 6127e093f25ae600629486d87dae20184d959c4e, [GitHub Actions 47920401675](https://github.com/andreimihai-designam/MyCar/actions/runs/47920401675), build/deploy și toate cele 39 scenarii E2E trecute în CI. Două verificări live suplimentare au trecut pe desktop și mobil, cu versiune, cinci fotografii, culoare și finisaj persistente, reset original și independență față de galerie. Capturile live au fost inspectate. Audit local suplimentar axe fără încălcări serious/critical și test offline de încărcare/recolorare trecute.

---

# Starea proiectului — v1.5.1, 2026-12-07

Corectată recolorarea: întregul foreground de caroserie este eligibil pentru vopsea, cu măști explicite pentru piese protejate. Înlăturate excluderile prea mari care lăsau plafon, aripi, praguri sau carcase de oglinzi negre. Emblemele, jantele, anvelopele, geamurile, luminile, grilele și plăcuțele acoperite păstrează culorile originale. Măștile suprapuse sunt aplicate separat, evitând anularea contururilor cu sensuri opuse. Literele cromate din spate sunt protejate pe pixelii lor luminoși, fără dreptunghiuri negre în jur.

PNG-urile au fost refăcute local din sursele originale, cu plăcuțele mascate înainte de export, apoi curățate de umbra de sol și fragmentele izolate de fundal. Contururile anvelopelor în perspectivă sunt trasate separat, pentru păstrarea roților complete. Fără AI, servicii externe sau shadow CSS. Tranziția este acum slider orizontal Web Animations de 480 ms cu direcție înainte/înapoi; gestionează navigarea rapidă, iar reduced-motion schimbă fotografia fără animație.

Verificări finale locale trecute: ESLint/TypeScript, 38 teste unitare, build și 36 scenarii E2E la 1440, 390 și 320 px. Adăugate regresii pentru puncte de caroserie din toate cele cinci vederi în roșu/albastru, identitatea pixelilor protejați (inclusiv embleme și marginile anvelopelor), transparența fostelor umbre de sol, keyframe-uri translateX reale, sens invers și navigare rapidă. Safari/iPhone fizic nu au fost testate. Nicio migrare, ștergere de date sau modificare a cheilor paletei.

Publicare v1.5.1 finalizată: commit d04f3e13ccb6668873bd226666a1aaa17361f00b, [GitHub Actions 47911106513](https://github.com/andreimihai-designam/MyCar/actions/runs/47911106513), build și deploy success, inclusiv suita E2E. Trei verificări suplimentare live au trecut pe desktop (1440 px), tabletă (900 px) și mobil (390 px): versiunea, caroserie recolorată, pixelii emblemei/jantei/anvelopelor/plăcuței identici cu originalul, transparența fostelor umbre, slider înainte/înapoi și lipsa depășirilor orizontale. Capturile live roșii au fost inspectate vizual și salvate în docs/previews/body-only-red-desktop.png și body-only-red-mobile.png.

---

# Starea proiectului — v1.5.0, 2026-12-07

Prima fotografie este noua vedere frontală în perspectivă furnizată de utilizator. Galerie cu cinci fotografii, mult mărite, încadrate strâns: 1669×867 perspectiva, 1945×775 lateral stânga, 954×757 față, 1935×778 lateral dreapta și 884×740 spate. Folosite sursele originale disponibile la rezoluție mare, fără regenerare AI. Fundalul și umbra dură extrase local prin cod, fără drop-shadow CSS; plăcuțele acoperite înainte de publicare. Măștile de decupaj pot avea mici imperfecțiuni la margini.

Tranziție prin estompare de 320 ms, fără pretinsă rotire; se așteaptă decodarea fotografiei înaintea schimbării, iar reduced-motion dezactivează animația. Paletă compactă în colțul galeriei: șase nuanțe, generare repetată cu crypto local, selector nativ de culoare, Original, închidere la click exterior/Escape. Caroseria se recolorează prin Canvas 2D și măști vectoriale; geamuri, lumini, roți și plăcuțe excluse. Nuanța este orientativă; reflexiile fotografiei negre se păstrează. Preferințe în galleryPaint:UUID/preview și galleryPalette:UUID/preview, păstrate și în backup. Fără ștergere de date sau modificare de schemă.

Verificări locale: ESLint/TypeScript, 38 teste Vitest, build și 30 scenarii Playwright trecute; 6 verificări suplimentare de galerie/paletă și 3 pentru ultimele măști și marginile roților au trecut. Verificate prima fotografie și rezoluția, măștile opace ale numerelor pe trei vederi, schimbarea vizuală la recolorare, regenerarea și persistența paletei, revenirea la original, reduced-motion, axe, offline și lipsa depășirilor orizontale. Capturi inspectate. Cache offline aproximativ 7,85 MiB, pentru cele cinci PNG clare și resursele aplicației. Nu este testat pe iPhone fizic/Safari.

Publicare v1.5.0 finalizată: commit 302ae90183d6d2ea31ad60fc160a8b4f37035fbd, [GitHub Actions 47902212871](https://github.com/andreimihai-designam/MyCar/actions/runs/47902212871), build/deploy success și 30/30 scenarii E2E trecute în CI. Workflow-ul existent a fost declanșat manual după ce push-ul nu a generat o rulare. Trei verificări suplimentare live au trecut pe desktop, tabletă și mobil: prima imagine quarter de 1669 px, lipsa drop-shadow, paletă/regenerare, mască opacă pe număr, culoare păstrată la schimbarea imaginii și după reload, fără depășiri orizontale. Capturile originale și cu paletă au fost inspectate vizual și salvate în docs/previews/large-gallery-{desktop,mobile,palette}.png.

---

# Starea proiectului — v1.4.0, 2026-12-07

Dashboard și temă refăcute după referința aleasă: bleumarin închis, contururi albastre, meniu lateral cu pictograme, galerie Golf VI în stânga și rezumat service/întreținere în dreapta, istoric și observații manuale dedesubt. Paleta se aplică și formularelor/modulelor existente. Funcția 360° și gestul de rotire sunt retrase; imaginile existente sunt selectate prin miniaturi, butoane sau tastatură. Numerele rămân mascate. Simulatorul de culoare rămâne eliminat.

Ultimul service, numărul intervențiilor, kilometrajul, costurile și observațiile vin din IndexedDB. Întreținerea cu termen depășit are prioritate în card. Nu se inventează date, furnizori sau scoruri de sănătate. Căutarea din bara superioară deschide istoricul service filtrat. Selectarea vehiculului, adăugarea unei intervenții și accesul la toate modulele sunt funcționale. Nicio modificare a schemei sau ștergere de date.

Verificări locale: ESLint/TypeScript, 38 teste Vitest, build și 27 scenarii E2E la 1440, 390 și 320 px trecute; 6 verificări suplimentare pentru ultimele detalii vizuale și căutare trecute. Galeria, numerele mascate, lipsa depășirilor orizontale, axe fără încălcări serious/critical, CRUD, backup/restore, offline și căutarea cu un service creat în test au trecut. Capturi inspectate vizual pe desktop și mobil. iPhone fizic/Safari nu au fost testate.

Publicare v1.4.0 finalizată: commit 9b78bf0eef9fa73083f65946dc57eb3404204b62, [GitHub Actions 47898989818](https://github.com/andreimihai-designam/MyCar/actions/runs/47898989818), build/deploy success, 27/27 scenarii E2E trecute în CI. Trei verificări suplimentare live au trecut la 1440, 900 și 390 px: versiune, temă, galerie, lipsa depășirilor orizontale și căutare după adăugarea unui vehicul/service temporar în profiluri de test izolate. Capturile au fost făcute înaintea adăugării datelor de test și au fost inspectate vizual; salvate în docs/previews/care-dashboard-{desktop,tablet,mobile}.png.

---

# Starea proiectului — v1.3.1, 2026-12-05

Secțiunea pliabilă Simulator de culoare a fost eliminată din Acasă la cererea utilizatorului. Inițializarea simulatorului și importul lui în dashboard au fost eliminate; fotografiile principale și gesturile lor sunt păstrate. Setările anterioare din IndexedDB nu sunt șterse. Scenariile E2E pentru interfața retrasă au fost eliminate; verificarea existentă a dashboardului confirmă lipsa secțiunii. Codul și documentația anterioare sunt păstrate ca istoric.

Verificări locale: ESLint/TypeScript, 38 teste unitare, build și 3 scenarii fotografice la 1440, 390 și 320 px trecute. Publicare finalizată: commit 727d58f494d98b07770bc234bc5a8ae3e37c07d8, [GitHub Actions 47573652819](https://github.com/andreimihai-designam/MyCar/actions/runs/47573652819), build/deploy success și 24/24 scenarii E2E trecute în CI. Verificarea suplimentară direct pe site a trecut pe mobil și desktop: versiunea v1.3.1, secțiunea Simulator absentă și navigarea fotografiilor funcțională.

---

# Starea proiectului — v1.3.0, 2026-12-05

## Simulator fotografic de culoare
Simulatorul utilizează aceleași patru PNG mascate ca în ecranul principal, cu recolorare locală pe caroserie prin Canvas 2D și măști vectoriale. Geamurile, roțile, luminile, grilele, emblemele și plăcuțele acoperite sunt excluse. Cercul cromatic, HEX, finisaje orientative și salvarea pe vehicul/backup sunt păstrate. Patru unghiuri discrete, glisare și zoom foto. Fotografia principală rămâne originală. Nu necesită WebGL și nu folosește AI/servicii externe.

Verificări locale: ESLint/TypeScript, 38 teste Vitest, build și 33 scenarii Playwright trecute la 1440, 390 și 320 px. Compararea pixelilor a confirmat modificarea caroseriei și identitatea punctelor protejate în toate cele patru unghiuri. Persistență, offline, tastatură, axe și lipsa WebGL verificate. Capturile roșu/alb inspectate vizual. Măștile și finisajele sunt aproximative; reflexiile fotografiei originale se păstrează. Safari/iPhone fizic nu au fost testate. Build fără avertismentul de chunk Three.js; renderer foto separat aproximativ 6,2 KB minificat, 3,2 KB gzip. Cache offline aproximativ 2,75 MB, incluzând GLB-ul istoric.

Publicare v1.3.0 finalizată: commit a50eb760644dd234f87191febbd40f9e75872e80, [GitHub Actions 47538201733](https://github.com/andreimihai-designam/MyCar/actions/runs/47538201733), build și deploy success, 33/33 scenarii în CI. Două verificări suplimentare pe site-ul public au trecut pe desktop și mobil: caroserie recolorată în fotografie, fotografia de sus originală, unghiuri, zoom/resetare, persistența culorii după reîncărcare, mască opacă pe număr și lipsa încărcării chunkului Three.js. Capturile live roșii au fost inspectate și salvate în docs/previews/photo-paint-red-desktop.png și photo-paint-red-mobile.png.

---

# Starea proiectului — v1.2.0, 2026-12-05

## Fotografii reale și compoziție Acasă
Ecran inspirat de referința furnizată; patru fotografii reale cu glisare mouse/touch, tastatură și indicatoare. Plăcuțe acoperite opac înainte de publicare, fundal extras strict local prin cod, fără AI. Numai derivatele mascate sunt în repository. Patru unghiuri discrete, nu rotire fotografică fluidă. Simulatorul anterior de culoare este separat, pliabil și încărcat la cerere.

Verificări locale: check (ESLint și TypeScript), 34 teste Vitest, build și 30 scenarii Playwright trecute. Ajustarea finală a spațierii a fost reverificată prin toate cele trei scenarii fotografice la 1440, 390 și 320 px. Testate glisare cu mouse, touch Chromium, ciclare, tastatură, mascarea uniformă și opacă, axe, offline și lipsa depășirilor orizontale. Capturile au fost inspectate vizual. iPhone fizic/Safari nu au fost testate. Cache offline aproximativ 3,3 MB. Avertismentul de chunk 3D >500 KB rămâne documentat.

Publicare v1.2.0 finalizată: commit e8a76f7c04c4de2ebaa5f157b04279e8b106affd, [GitHub Actions 47535197974](https://github.com/andreimihai-designam/MyCar/actions/runs/47535197974), build și deploy success, 30/30 scenarii în CI. Verificarea suplimentară pe site-ul public a trecut pe mobil și desktop: fotografiile se schimbă, simulatorul 3D se deschide la cerere și toate cele patru fișiere PNG publicate au hash SHA-256 identic cu derivatele mascate local. Capturile live au fost inspectate și salvate în docs/previews/photo-home-mobile.png și photo-home-desktop.png.

---

# Starea proiectului — v1.1.0, 2026-12-05

## Extensie Studio 3D
Implementate rotire 360°, zoom, rotire automată opțională, cerc cromatic HSV, luminozitate, HEX, finisaje și salvare locală pe vehicul/previzualizare. Geometrie originală aproximativă Golf VI 5 uși; nu este scanare sau replică fidelă. Model GLB de 1.094.480 bytes, zero imagini, zero texturi, plăcuțe neutre. Fotografii originale nepublicate/netransmise extern.

Verificări locale: ESLint și TypeScript strict trecute; 34 teste Vitest trecute în 4 fișiere; 27 scenarii Playwright trecute (9 fluxuri × 1440, 390, 320 px), inclusiv schimbare vizuală la rotire, persistența culorii, axe, offline și lipsa WebGL. Audit npm fără vulnerabilități cunoscute.

Build trecut; chunkul 3D este încărcat separat (~595 KB minificat / 149 KB gzip). Build-ul emite un avertisment de dimensiune >500 KB pentru acest chunk; nu împiedică build-ul. Cache offline total aproximativ 2 MB, inclusiv GLB. Resursele grafice sunt eliberate la navigare, iar randarea este oprită când scena nu este vizibilă. Nu s-a testat pe iPhone fizic.

Publicare v1.1.0 finalizată: commit 6e80d4ec809b841d9e0da4417cb05aed1c0b1a54, [GitHub Actions 47521207875](https://github.com/andreimihai-designam/MyCar/actions/runs/47521207875), build și deploy success; 27/27 scenarii E2E trecute în CI. Verificarea suplimentară pe site-ul public a trecut într-un profil Chromium izolat: încărcare 3D, rotire, culoare și resetare; GLB servit cu HTTP 200, zero imagini/texturi și material BlankPrivacyPlate. Captura live a fost inspectată vizual.

---

# Istoric v1.0.0

Toate etapele de dezvoltare au fost autorizate în conversație. Varianta implementată este locală, fără cont și fără cloud; transferul între Windows și iPhone se face prin backup manual.

## Livrat în cod
Garaj CRUD/arhivare, selector vehicul, kilometraj și lichide, dashboard cu estimări etichetate; alimentări și consum plin–plin; acte și reînnoiri, fișiere locale; întreținere, service și cheltuieli legate; anvelope și schimburi; costuri, bugete, categorii, grafice și CSV; JARVIS cu reguli locale; backup/restore; PWA offline și actualizări controlate.

Surse principale noi: src/schema.ts, src/data.ts, src/assistant.ts. Interfața și stilurile au fost extinse. Adăugate iconuri, manifest/service worker generate la build, fonturi locale și suite de teste.

## Verificări locale efectuate
- ESLint și TypeScript strict: trecute, inclusiv codul testelor.
- Vitest: 22 teste trecute, în 3 fișiere (calcule, integrare IndexedDB și recomandări).
- Playwright: 21 scenarii trecute (7 fluxuri × desktop 1440×1000, mobil 390×844, îngust 320×740).
- Reîncărcare offline după activarea service worker: trecută în profiluri Chromium izolate.
- Backup transferat într-un profil nou: trecut; verificarea atașamentelor include semnătură și conținut exportat.
- Axe: fără încălcări serious/critical în formularul de document testat la cele trei lățimi.
- Build de producție: trecut, precache aproximativ 407 KiB.
- Audit npm: zero vulnerabilități cunoscute.

## Limite explicite
Nu s-a testat pe iPhone fizic, instalare Safari reală sau cititor de ecran. Nu este declarată o certificare completă WCAG. Notificările sunt în aplicație, nu push în fundal. Datele locale și backupurile nu sunt criptate. Stocarea browserului nu este permanentă; backupul regulat este necesar. Maxim 5 MB per fișier și 50 MB per backup importabil.

## Publicare
Workflow-ul GitHub Actions verifică TypeScript/ESLint, Vitest, build și Playwright înainte de publicare. Publicare finalizată și verificată: commit 54f5c00; GitHub Actions run 47193193490, build și deploy încheiate cu success.

Aplicația live, pagina Setări și backup și formularul cu profilul Golf VI opțional au fost verificate în browser. Profilul opțional completează numai datele cunoscute și marchează explicit referința istorică; nu creează o citire actuală. Formularul de verificare a fost anulat fără a salva date de test.

Atașamentele au fost restaurate și într-un profil nou în testele suplimentare, la toate cele trei lățimi. Manifestul și service worker-ul sunt servite cu HTTP 200 și tipurile MIME corespunzătoare.

Site: https://andreimihai-designam.github.io/MyCar/
Proiect local: C:/Codex Projects/JARVIS Auto
Pornire: npm ci, apoi npm run dev; http://127.0.0.1:5173/MyCar/.
