PACKWERK PLUS – Installation & Neuerungen (v3 – Grau & Orange Redesign)
1. index.html und sw.js gemeinsam in das Stammverzeichnis deines GitHub-Pages-Repositories hochladen.
2. Die bisherige index.html und sw.js durch diese neuen Dateien ersetzen.
3. Beide Dateien committen und veröffentlichen.
4. Die App einmal online öffnen, damit der neue Service-Worker-Cache (packwerk-shell-v3) eingerichtet wird.

Was neu hinzugekommen ist (alle bisherigen Funktionen inkl. Admin-Panel, Firebase, QR, Kalender, Scan & ZIP bleiben vollständig erhalten):
- Komplett neues Design in Grau- und Orangetönen (Graphit/Anthrazit, Hellgrau-Karten, Orange als Akzentfarbe).
- Überarbeitete Navigation (Home, Reisen, Packen, KI-Hub, Profil) mit sanften Animationen sowie weiterhin direktem Admin-Zugang oben rechts.
- Reise-Dashboard & Reise-Timeline (Reisedatum, Countdown, Reisedauer, Ort, Flugmodus-Ansicht & Offline-Notfallkontakte pro Liste).
- Mehrere Gepäckstücke & Packwürfel-System (Koffer, Handgepäck, Rucksack, Packwürfel pro Liste anlegen, Einträge zuweisen und danach filtern).
- KI-Hub: KI-Generator, KI-Outfitplaner, KI-Reiseberater, Automatische Mengenberechnung, Vergesslichkeits-Check, Foto-Inventar (Kamera-Scan für Gegenstände), Sprachsteuerung („Packwerk, füge … hinzu“), KI-Prüfung, Duplikate & KI-Kategorien.
- Profil & Motivation: Level, XP, Pack-Streaks, Erfolge, Smart-Pack-Score (0–100), Packwerk-Rückblick, Reisepass-/Dokumenten-Tresor (lokal geschützt/verschlüsselt) und eigene Farb-Designs.

Hinweise:
- KI-Funktionen (inkl. Foto-Inventar, Outfitplaner, Reiseberater, Mengenberechnung, Vergesslichkeits-Check) nutzen deine bestehende Firebase-AI-Logic-/App-Check-Konfiguration.
- Sprachsteuerung nutzt die integrierte Web Speech API des Browsers (unterstützt u. a. Chrome, Edge, Safari).
- Dokumenten-Tresor verschlüsselt sensible Notizen/Dokumentnummern lokal per Web Crypto API (AES-GCM + PBKDF2) im Browser.
