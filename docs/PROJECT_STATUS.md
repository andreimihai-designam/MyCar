# Starea proiectului — v1.0.0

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
