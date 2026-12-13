PACKWERK — CINEMATIC SCROLL EDITION
===================================

Enthaltene Dateien
------------------
- index.html
  Überarbeitete Website mit einer filmischen Startseite, einer mehrfarbig
  schimmernden Partikelskulptur, schwebenden Inhaltsebenen und einer
  scrollgesteuerten 3D-Kartenkomposition.
- sw.js
  Service Worker mit neuem Cache-Namen, damit Browser die neue Version laden.

Gestalterische Umsetzung
------------------------
- Dunkles Design in Schwarz, Anthrazit und gedecktem Forest Green.
- Die zentrale Canvas-Szene nutzt eine perspektivisch projizierte Partikel-
  und Filament-Skulptur mit Lichtpunkten und mehreren Farbtönen.
- Die Szene reagiert auf Mausbewegung und Scrollposition.
- Ein angeheftetes Scroll-Kapitel stellt drei echte Packwerk-Bereiche dar:
  Packlisten, Reiseplanung und KI-Studio.
- Die drei Inhaltsebenen bewegen sich beim Scrollen in 3D-Perspektive
  auseinander und wieder zusammen.
- Weitere Ansichten erhalten Scroll-Reveals und dezente Tiefenbewegungen.
- Mobile Layouts und prefers-reduced-motion werden berücksichtigt.

Funktionen
----------
Die vorhandene Anwendungslogik wurde beibehalten. Es wurden keine vorhandenen
Funktionsblöcke entfernt. Vorhandene data-a-, data-nav- und data-pw-Aktionen
bleiben die Grundlage der Bedienung. Dazu zählen unter anderem Packlisten,
Reisen, KI-Funktionen, Inventar, Scanner, Benutzerkonten, Firebase und Admin.

Installation auf GitHub Pages
-----------------------------
1. Sichere die bisherigen index.html- und sw.js-Dateien.
2. Ersetze beide Dateien im Stammverzeichnis deines GitHub-Pages-Repositories.
3. Committe und veröffentliche beide Dateien.
4. Öffne die Website neu. Bei einer zwischengespeicherten alten Version den
   Tab schließen und die Website erneut öffnen.

Prüfstatus
----------
- JavaScript: Syntaxprüfung mit Node.js bestanden.
- CSS: Stylesheet mit einem CSS-Parser geprüft, keine Parsefehler gefunden.
- Funktionsvergleich: Alle 71 vorhandenen benannten Funktionen sind weiterhin
  im Quellcode enthalten.
- Firebase-Konfiguration, Admin-E-Mail und App-Check-Key wurden beibehalten.
- Ein Live-Test in der eigenen Firebase-Umgebung war hier nicht möglich.
- Ein vollständiger Browser-Render-Test war in dieser Laufumgebung blockiert.
  Deshalb müssen Darstellung, Touch-Verhalten und Scroll-Feeling nach dem
  Upload noch auf iPhone/iPad und Desktop kontrolliert werden.

Hinweis
-------
Die 3D-Anmutung wird ohne zusätzliche 3D-Bibliothek direkt im Canvas sowie
über CSS-3D-Transforms erzeugt. Dadurch bleibt das Projekt als einfache
GitHub-Pages-Website nutzbar.
