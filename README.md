# JARVIS Auto — Obsidian Edition v1.0.0

Aplicație personală în română pentru evidența mai multor vehicule, fără cont și fără conexiune la mașină.

Site: https://andreimihai-designam.github.io/MyCar/
Repository: https://github.com/andreimihai-designam/MyCar

## Funcții
- Garaj: creare, editare, arhivare/reactivare, ștergere confirmată, selector vehicul, fotografie și specificații.
- Kilometraj cu istoric și validarea corecțiilor; verificări lichide și observații baterie.
- Alimentări complete/parțiale, consum plin–plin, prețuri și costuri calculate precis; nivel și autonomie etichetate ca estimări.
- Acte, reînnoiri, termene calendaristice și atașamente PDF/JPG/PNG locale.
- Întreținere pe timp/km, pragul atins primul, intervale configurate; istoric service și cheltuieli legate fără dublare.
- Seturi anvelope, istoric schimburi și inspecție vizuală a celor patru roți.
- Costuri lunare/anuale, categorii personalizate, bugete, filtre, grafice și export CSV.
- JARVIS: reguli locale explicabile, avertizări prioritizate și raport lunar descărcabil.
- Backup JSON versionat cu atașamente, import cu validare, combinare fără suprascriere la conflict și înlocuire confirmată.
- PWA cu manifest, iconuri, service worker, acces offline după prima încărcare și actualizări controlate.

## Date și backup
Datele sunt salvate în IndexedDB pentru browserul și adresa folosite. Windows și iPhone NU se sincronizează automat. Exportă din Setări și backup, transferă fișierul, apoi importă pe celălalt dispozitiv. Un conflict la combinare oprește întreaga operațiune. Înlocuirea cere confirmare și pregătește backupul datelor curente.

Nu șterge datele site-ului fără backup. Browserul poate elimina stocarea locală. Fișierele exportate conțin date personale și nu sunt criptate. Limită atașament: 5 MB; limită backup importabil: 50 MB. Atașamentele pot fi descărcate și individual.

## Instalare și offline
Windows: opțiunea de instalare a browserului, dacă este disponibilă. iPhone: Safari → Partajare → Adaugă pe ecranul principal. Deschide aplicația online complet înainte de folosirea offline. Testarea automată offline este efectuată în Chromium; validarea pe un iPhone fizic rămâne necesară.
Notificările sunt evaluate în aplicație; nu este implementat push în fundal. Nu există server, Supabase, cont, API AI, telemetrie sau OBD/Bluetooth.

## Dezvoltare
Node.js 24+ compatibil cu Vite. Proiectul se află în C:/Codex Projects/JARVIS Auto.

    npm ci
    npm run dev
    npm run check
    npm test
    npm run build
    npm run test:e2e

Dezvoltare: http://127.0.0.1:5173/MyCar/
Preview producție: npm run preview.
Testele locale Playwright folosesc Chrome instalat; în CI folosesc Chromium instalat de workflow. Testele folosesc profiluri izolate și date fictive.

## Structură
src/schema.ts: definiții, validare și calcule.
src/data.ts: tranzacții Dexie, atașamente și backup.
src/assistant.ts: reguli deterministe.
src/main.ts: interfață, formulare și fluxuri.
src/styles.css: design responsive.
tests/: calcule, integrare și E2E.

GitHub Actions verifică, construiește și testează înainte să publice exclusiv dist în Pages. Nu deschide index.html sursă direct. Nu publica backupuri sau date reale în repository.

## Studio 3D — v1.1.0
Pe Acasă este disponibil un model 3D aproximativ Golf VI cu 5 uși, cu rotire, zoom, cerc cromatic, HEX și finisaje. Plăcuțele sunt neutre. Modelul este o geometrie originală simplificată, nu o scanare fidelă din fotografii. Fotografii originale nepublicate. Culorile se păstrează local și intră în backup. Detalii: docs/MODEL_3D.md.
