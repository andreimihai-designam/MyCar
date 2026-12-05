# Studio 3D — istoric v1.1.0

Din v1.3.0, simulatorul din aplicație folosește fotografiile reale și Canvas 2D; vezi PHOTO_PAINT.md. Modelul original și fișierul GLB sunt păstrate ca resurse istorice.

## Ce este livrat

Model tridimensional original, aproximativ, inspirat de exteriorul Golf VI hatchback cu 5 uși din referințele utilizatorului. Geometrie procedurală: caroserie, plafon, patru uși, geamuri, oglinzi, faruri, stopuri, patru roți și plăcuțe neutre. Nu este o reconstrucție fotogrammetrică, o scanare sau un model CAD fidel. Detaliile și proporțiile diferă față de automobilul fotografiat.

Scenă Three.js încărcată separat, iluminare calculată local, OrbitControls pentru mouse/atingere, zoom și resetare. Butoane și tastatură pentru control alternativ. Rotirea automată este oprită implicit. Randarea se suspendă când scena nu este vizibilă sau fila este ascunsă. La navigare se eliberează geometriile, materialele, mediul și contextul WebGL. WebGL indisponibil afișează un mesaj, fără blocarea CRUD-ului.

Cerc cromatic HSV, luminozitate, selector nativ, HEX, culori rapide și finisaj mat/lucios/metalic. Materialele BodyPaint sunt separate de geamuri, roți, faruri și plăcuțe. Culorile sunt orientative; nu reprezintă o probă de vopsea reală. Se salvează în settings, cheile paint:UUID și finish:UUID; pentru vizualizarea fără vehicul, sufixul preview. Backupul include preferințele.

## Confidențialitate

Numărul real nu este desenat în model și nu există în texturi. Fișierul GLB are zero imagini și zero texturi. Fotografiile de referință nu au fost copiate în proiect, încărcate într-un generator extern sau publicate. Datele de înmatriculare din profilul local sunt păstrate, dar nu sunt transmise scenei 3D. Fotografia existentă rămâne atașament în garaj; pe Acasă este folosit modelul de referință.

## Surse și fișiere

- src/studio/car-model.ts: geometrie originală din codul proiectului.
- src/studio/scene.ts și camera.ts: randare și încadrare responsive.
- src/studio/color.ts și studio.ts: conversii și interfață.
- scripts/export-model.mjs: export GLB fără fotografii.
- public/models/golf-vi-reference.glb: model aproximativ descărcabil, circa 1,1 MB.
- Three.js și addonurile sale: MIT; textul licenței este în public/THIRD_PARTY_NOTICES.txt.

Modelele Golf găsite pe Sketchfab nu au fost descărcate sau incluse: endpointul de descărcare cere autentificare. Nu s-au folosit resurse sau texturi din acele modele. Nu este necesar niciun serviciu extern la rulare.

## Build și teste

npm run model:export regenerează GLB-ul. npm run build îl regenerează înainte de build. Versiunea Node din CI este 24; necesită suport pentru importul TypeScript cu tipuri eliminabile. PWA cachează fișierul și chunkul scenei pentru utilizare offline.
Teste de geometrie: limite finite, patru roți și patru mânere, separarea materialelor, plăcuțe fără texturi, conversii HSV și încadrare completă pentru trei rapoarte de aspect. Teste browser: randare, schimbare vizuală la rotire, recolorare, finisaj, salvare, tastatură, axe, offline și degradare fără WebGL. Testele CI folosesc SwiftShader pentru randare software; nu reprezintă o verificare a performanței pe iPhone fizic.

## Limită de fidelitate

Pentru o reproducere realistă a mașinii este necesar un model detaliat, licențiat, sau un flux separat de modelare/reconstrucție. Versiunea curentă livrează funcția interactivă folosind o aproximare originală și o etichetează vizibil ca atare.

CI: 27/27 scenarii trecute. Buget total de 60 s și aserțiuni de 15 s pentru randare software. Arhivele de diagnostic nu sunt încărcate în GitHub.

Randarea software folosește rezoluție redusă și reflexii de 64 px, fără umbre, pentru a păstra navigarea utilizabilă. Detectarea grafică rămâne exclusiv în memorie, fără transmitere sau stocare.
