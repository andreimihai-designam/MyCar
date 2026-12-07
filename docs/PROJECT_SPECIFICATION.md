# Specification and precedence
Baseline: MASTER_PROMPT.md, preserved verbatim.
Explicit user decision on 2026-12-03: Fără cont, cu date locale și transfer manual prin backup.
This replaces cloud storage, account authentication, Supabase, automatic cross-device synchronization, profiles, RLS and multi-user authorization requirements. No backend or cloud credentials are required. No authentication is implemented. Device-local data is not protected from another person using the same browser profile.
All vehicle, dashboard, fluid, fuel, documents, maintenance, service, expenses, tires and deterministic assistant requirements remain in scope for the staged 1.0 release. Unknown fields remain empty. Optional Golf VI is never automatically seeded.
Phase 01 only: tooling, architectural boundaries, navigation, responsive empty shell, privacy/notification states, documentation and security strategy. No false CRUD or sync claims.

All remaining implementation phases and GitHub publication approved by user. The previous Phase 01-only implementation limit is superseded.

## Extensie autorizată — Studio 3D
Utilizatorul a cerut rotire 360°, cerc cromatic și protejarea numărului de înmatriculare. Implementare locală cu Three.js, fără cont sau cost de generare. Geometrie originală aproximativă pentru Golf VI hatchback cu 5 uși, realizată după referințele vizuale; nu se declară scanare, CAD sau replică fidelă. Fotografii originale nepublicate și netransmise extern. Plăcuțe neutre fără imagini/text. Previzualizarea nu adaugă automat vehicule în garaj.

## Extensie autorizată — fotografii reale, v1.2.0
Ecran Acasă inspirat de referința CUPRA furnizată, cu fotografia Golf VI în centrul compoziției și fundal întunecat. Utilizatorul a ales explicit cele patru unghiuri reale cu glisare și a aprobat prelucrarea strict locală prin cod, fără AI. Sunt publicate numai derivate PNG cu plăcuțele acoperite opac, fără originalele nemascate. Patru poziții ciclice, nu rotire fotografică fluidă sau reconstrucție 3D. Simulatorul anterior de culoare rămâne separat și pliabil. Fără comenzi fictive de încuiere/claxon sau statusuri de telemetrie inventate.

## Extensie autorizată — simulator fotografic, v1.3.0
Utilizatorul cere aceleași fotografii reale și în simulatorul de culoare. Înlocuiește modelul 3D stilizat din simulator cu recolorare locală Canvas 2D a celor patru PNG deja mascate. Măști vectoriale manuale pentru caroserie, excluderi pentru geamuri, roți, lumini, grile, embleme și plăcuțe. Cerc cromatic, HEX, finisaje orientative și salvare locală păstrate. Patru unghiuri discrete, zoom 2D, fără generare AI sau servicii externe. Fotografia principală rămâne originală. Nu se declară probă de vopsea exactă.

## Ajustare autorizată — v1.3.1
Utilizatorul a indicat eliminarea întregii secțiuni pliabile Simulator de culoare. Aceasta nu mai este afișată sau inițializată. Fotografiile principale și restul aplicației rămân disponibile. Setările salvate anterior nu sunt șterse.

## Design aprobat — v1.4.0, 2026-12-07
Utilizatorul a ales referința Carcare: fundal bleumarin închis, carduri cu contur albastru discret, meniu lateral cu pictograme, card principal cu fotografiile Golf VI și rezumat service în dreapta; istoric service și observații dedesubt. Se renunță explicit la funcția 360°. Cele patru imagini deja mascate sunt o galerie statică cu miniaturi, butoane și tastatură, fără gest de rotire sau tranziții care pretind unghiuri intermediare. Tema nouă înlocuiește paleta Obsidian anterioară. Se păstrează arhitectura locală și toate modulele de date. Căutarea din dashboard filtrează istoricul de service. Fără conturi, furnizori externi, rezervări online sau indicatori de uzură inventați; cardurile folosesc observațiile și termenele înregistrate.

## Galerie mare și paletă compactă — v1.5.0
Utilizatorul cere fotografia frontală în perspectivă nou furnizată ca primă imagine, mașina mare și clară, eliminarea umbrei urâte, tranziții line și o paletă/color picker compact în colțul galeriei, cu generare/regenerare. Se păstrează tema bleumarin și galeria statică fără 360°. Noua fotografie și cele patru surse anterioare sunt prelucrate numai local, prin cod, fără AI: plăcuțe acoperite opac, fundal/umbră de studio extrase, încadrare strânsă la rezoluție mai mare. Numai derivatele mascate sunt publicate. Transparență între fotografii de 320 ms, respectând prefers-reduced-motion. Paletă de șase nuanțe regenerabile, selector nativ de culoare și Original; recolorare locală cu măști ale caroseriei, preferințe salvate pe vehicul/previzualizare și incluse în backup. Simulare orientativă a nuanței, nu probă de vopsea.

## Corecții galerie — v1.5.1
Utilizatorul cere recolorare corectă exclusiv pe caroserie, fără embleme, jante sau anvelope, eliminarea completă a umbrelor de sol în toate fotografiile și slider smooth în locul estompării. Măștile acoperă caroseria din întregul foreground, cu excluderi separate pentru geamuri, lumini, grile, embleme, roți și plăcuțe. Excluderile sunt reunite prin ștergere separată a fiecărui contur pentru a evita anularea zonelor suprapuse. Carcasele vopsite ale oglinzilor sunt separate de sticlă și indicator. Fundalul/umbra sunt curățate local în PNG, păstrând roțile complete. Slider orizontal bidirecțional de 480 ms, gestionare apăsări rapide și fără animație la reduced-motion. Datele locale și paleta rămân păstrate.

## Car Color Studio — v1.6.0
Tool separat autorizat explicit, în navigarea aplicației. Cinci fotografii reale existente, mascate și fără umbre de sol, cu măști ale caroseriei la rezoluție nativă. Cerc cromatic, HEX, culori rapide, finisaje orientative lucios/metalic/mat, schimbare unghi și zoom. Embleme, geamuri, jante, anvelope, lumini, grile și numere mascate protejate. Preferințe separate colorStudioPaint/Finish pe vehicul sau preview, în backup existent. Fără AI, servicii sau pachete noi. Simulare fotografică orientativă, fără promisiune de potrivire colorimetrică a vopselei fizice.
