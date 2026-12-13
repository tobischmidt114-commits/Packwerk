PACKWERK — EDITORIAL EDITION

Ziel des Redesigns
------------------
Die Gestaltung orientiert sich vor allem am zweiten Referenzvideo
(„Design that feels effortless“): ruhige, helle Papier-/Cremeflächen,
große Serifentypografie mit kursiven Akzenten, zurückhaltende Navigation,
klare Abstände und feine Trennlinien.

Die frühere Glass-/Glow-/Partikelgestaltung wurde entfernt.
Das neue Farbsystem verwendet warmes Off-White, dunkle Typografie und
Forest Green als Akzent. Es gibt keine CSS-Farbverläufe, keine künstlichen
Glow-Flächen und keine dekorative Partikelskulptur.

Gestaltung und Bewegung
-----------------------
- Editorialer Startbereich mit echter Vorschau aus den vorhandenen Packdaten.
- Reduzierte, textbasierte Navigation.
- Linienbasierte Listen- und Funktionsbereiche statt generischer Dashboard-Karten.
- Scroll-Reveal für zentrale Bereiche, mit dezenter Bewegung.
- Schmale Scroll-Fortschrittsanzeige.
- Bewegungsreduktion wird über prefers-reduced-motion berücksichtigt.
- Mobile Layouts für iPhone und iPad.

Enthaltene Dateien
------------------
- index.html: überarbeitete Gestaltung; bestehende App-Funktionen und
  Firebase-Logik wurden beibehalten.
- sw.js: Service Worker mit neuem Cache-Namen (packwerk-shell-v10-editorial).

Installation auf GitHub Pages
-----------------------------
1. Sichere zuerst deine bisherige index.html und sw.js.
2. Ersetze beide Dateien im Stammverzeichnis deines GitHub-Repositorys.
3. Committe und pushe beide Dateien.
4. Öffne die Website neu. Falls noch die alte Version erscheint, schließe
   den alten Tab vollständig und lade die Website erneut.

Prüfstatus
----------
Bestanden:
- JavaScript-Syntaxprüfung mit Node.js.
- CSS-Parsing mit PostCSS.
- Prüfung, dass die neue CSS-Datei keine Farbverläufe enthält.
- Prüfung, dass die bestehenden Funktionsnamen erhalten geblieben sind;
  entfernt wurde nur die alte Canvas-Partikelszene samt Hilfsfunktionen.
- Firebase-Konfiguration und Admin-Kennung sind in der Datei erhalten.

Nicht vollständig live geprüft:
- Firebase Authentication und Google-Login.
- Firestore-Synchronisierung und geteilte Listen.
- Firebase AI-Modelle und App Check.
- Service-Worker-Verhalten im produktiven GitHub-Pages-Hosting.
- Vollständige visuelle Browserprüfung auf realen iPhone-/iPad-Geräten.

Hinweis
-------
Die vorhandene Anwendungslogik wurde nicht absichtlich ersetzt oder simuliert.
Bitte teste nach dem Upload insbesondere Login, Listen-Synchronisierung,
KI-Funktionen und den Admin-Bereich in deiner eigenen Firebase-Umgebung.
