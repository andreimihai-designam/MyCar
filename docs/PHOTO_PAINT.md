# Simulator de culoare pe fotografii — v1.3.0

Simulatorul utilizează exact public/car-views/{left,front,right,rear}.png, aceleași patru derivate mascate ca în ecranul principal. Nu încarcă geometria 3D, WebGL sau imagini externe. Fotografia din partea de sus păstrează culoarea originală.

Măști vectoriale trasate manual în src/studio/paint-mask.ts delimitează caroseria și exclud geamurile, anvelopele/jantele, luminile, grilele, emblemele și plăcuțele acoperite. Canvas 2D calculează local noua nuanță din culoarea aleasă și luminanța fotografiei. Pixelii din afara măștii și transparența sunt păstrate. Masca este aproximativă și poate avea mici imperfecțiuni la margini; reflexiile fotografiate pe mașina neagră rămân vizibile. Finisajele lucios/metalic/mat modifică orientativ contrastul și reflexia. Nu reprezintă vopsea fizică, cod RAL/OEM sau o probă fotometrică.

Cercul cromatic, luminozitatea, HEX, presetările și setările salvate pe vehicul/preview sunt păstrate în aceleași chei IndexedDB și în backup. Resetarea la negru lucios restabilește pixelii originali. Se pot schimba cele patru unghiuri prin glisare mouse/touch, butoane sau tastatură. Zoomul mărește fotografia; nu generează unghiuri intermediare. Nu există autoplay. Închiderea secțiunii/navigarea oprește randarea programată, dezabonează evenimentele și eliberează canvasurile. Imaginea este procesată numai la modificarea culorii, finisajului, unghiului sau zoomului.

Fișiere istorice ale modelului 3D și GLB rămân în repository pentru istoric/descărcări vechi, dar nu sunt folosite în simulatorul curent. Chunkul Three.js nu mai intră în build-ul aplicației.

Verificări: teste pure pentru păstrarea pixelilor protejați, alpha, resetarea exactă și luminanță; teste browser pe fiecare unghi pentru modificarea caroseriei și identitatea pixelilor din geamuri, roți, faruri și plăcuțe; persistență/reîncărcare/offline, tastatură, lipsa depășirilor orizontale, axe fără încălcări serious/critical și funcționare cu WebGL indisponibil. Capturile roșu/alb sunt inspectate vizual. Safari/iPhone fizic nu au fost testate.
