# Securitate

Date locale, fără autentificare, backend sau chei privilegiate. Sursele și aplicația sunt publice; datele introduse nu sunt încărcate în GitHub. Profilul de browser este limita locală de acces. Backupurile nu sunt criptate; utilizatorul controlează stocarea și transferul lor.

Datele afișate sunt escapate înainte de construirea HTML. Valorile dinamice ale câmpurilor sunt validate de Zod și de definițiile domeniului. ID-urile importate trebuie să fie UUID, timestampurile ISO, relațiile valide, cheltuielile legate consistente și unice. Un conflict de revizie oprește editarea între file.

Atașamente permise: PDF, JPEG, PNG. Se verifică tipul, semnătura și dimensiunea. Numele de fișier este curățat; fișierele sunt descărcate la cerere și nu sunt executate de aplicație. Importul este validat integral înainte de scriere, apoi aplicat tranzacțional. Combinarea refuză conflicte; înlocuirea cere backup și confirmare.

CSV protejează începuturile de celule interpretate ca formule. Ștergerile cer confirmare. Nu există telemetrie, font CDN sau apeluri terțe de rutină; legăturile oficiale se deschid doar la cererea utilizatorului.

GitHub Pages oferă transport HTTPS pentru cod. Service worker cachează doar aplicația și resursele ei, nu publică datele IndexedDB. Actualizările cer acord înainte de reîncărcare.

Audit npm: zero vulnerabilități cunoscute la ultima instalare. Dependențele glob/minimatch ale build-ului PWA sunt suprascrise la versiuni corectate și acoperite de build/testele offline. Reevaluează auditul la fiecare actualizare.

Model 3D: sursele fotografice și numărul real nu sunt distribuite. GLB generat din geometrie proprie, fără imagini sau texturi. Three.js este inclus local, fără CDN. WebGL se eliberează la navigare.
