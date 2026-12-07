# Actualizare v1.5.0

Galeria include acum noua perspectivă frontală ca prima fotografie și cele patru imagini anterioare, în rezoluție mai mare, cu umbra dură eliminată. Tranziție de 320 ms cu suport reduced-motion și paletă compactă de recolorare. Vezi PROJECT_STATUS.md și PROJECT_SPECIFICATION.md pentru starea curentă.

# Actualizare v1.4.0

Din 2026-12-07, imaginile formează o galerie statică cu miniaturi, butoane și taste. Fără 360°, glisare sau gest de rotire. Simulatorul de culoare a fost eliminat în v1.3.1. Descrierea de mai jos păstrează istoricul implementării.

# Fotografii reale — v1.2.0

Ecranul principal urmează compoziția referinței furnizate: nume centrat, autonomie și procent manual, mașina în zona centrală, fundal cu lumină caldă/rece și acțiuni din aplicație.

Sursa vizuală sunt cele patru fotografii furnizate de utilizator. Prelucrare locală deterministă în Windows System.Drawing, autorizată explicit: măști opace pe întreaga suprafață a plăcuțelor din față și spate, decuparea fundalului alb prin flood fill de la margine, încadrare și redimensionare în pânze RGBA de 1200×600. Nicio regenerare AI, niciun serviciu extern. Fișierele originale nu sunt incluse în proiect sau istoric Git. Marginile decupajului fotografic pot avea mici imperfecțiuni.

public/car-views conține numai cele patru derivate mascate, fără metadatele originalelor. Sunt resurse statice publice autorizate, incluse și în cache offline; nu sunt atașamentele private din baza locală. Nu conțin numărul real. Nu există script care să ceară fotografiile originale la build sau la rulare.

Ordine ciclică: lateral stânga → față → lateral dreapta → spate → lateral stânga. Glisare orizontală cu mouse/deget, butoane, patru indicatoare și taste stânga/dreapta/Home. Scrollul vertical rămâne nativ. Fără autoplay sau animație care să pretindă unghiuri intermediare. Eticheta indică permanent 4 fotografii reale.

Fotografiile din partea de sus păstrează culoarea originală. În v1.3.0, simulatorul din secțiunea pliabilă utilizează aceleași fotografii cu recolorare locală Canvas 2D și măști vectoriale; detalii în PHOTO_PAINT.md.

Autonomia și nivelul se calculează din datele manuale existente. Necunoscutele sunt afișate cu —, fără valori demonstrative. Profilul fotografiat este Golf VI de referință; fotografiile nu sunt generate automat pentru alte modele adăugate în garaj. Comenzile rapide deschid kilometrajul, alimentările, actele și întreținerea. Aplicația nu comandă încuietori, claxon sau lumini.

Verificări: pixelii din interiorul ambelor măști sunt uniformi și opaci; ciclul celor patru poziții, mouse, touch Chromium, tastatură, lipsa depășirilor orizontale, axe fără încălcări serious/critical, imagini disponibile offline. Safari/iPhone fizic rămâne neverificat.
