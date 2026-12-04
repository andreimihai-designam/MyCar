# Plan QA

npm run check: ESLint și TypeScript strict.
npm test: Vitest + fake-indexeddb — calcule precise, plin–plin, luni/DST, validare, tranzacții, izolarea vehiculelor, revizii, ștergere, backup/conflicte, fișiere false, service confirmat și reguli JARVIS.
npm run build: producție Vite și precache Workbox.
npm run test:e2e: Playwright cu profiluri izolate la 1440×1000, 390×844 și 320×740. CRUD, XSS, alimentare/cheltuieli, documente/service/lichide/anvelope, transfer backup, fișier privat, validare kilometraj, accesibilitate axe și reîncărcare offline.

Nu rula teste cu datele utilizatorului. Nu publica test-results sau backupuri. Build-ul public este blocat de verificările CI.

Limite: testele locale folosesc Chrome pe Windows; CI folosește Chromium pe Linux. iPhone Safari fizic, instalarea reală și un cititor de ecran nu au fost validate automat. WCAG AA este ținta, nu o certificare.

## Studio 3D
Teste în tests/studio.test.ts și tests/e2e/studio.spec.ts: conversii HSV, geometrie finită, materiale protejate la recolorare, plăcuțe neutre, încadrare responsive, rotire vizibilă, persistență, axe, offline și fallback fără WebGL. În CI, Chromium folosește SwiftShader pentru această verificare.
