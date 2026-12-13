PACKWERK PLUS – Installation
1. index.html und sw.js gemeinsam in das Stammverzeichnis deines GitHub-Pages-Repositories hochladen.
2. Die bisherige index.html durch diese neue index.html ersetzen.
3. Beide Dateien committen und veröffentlichen.
4. Die App einmal online öffnen. Der Offline-App-Shell-Cache wird dann eingerichtet.

Hinweise:
- KI-Funktionen benötigen deine bestehende Firebase-AI-Logic-/App-Check-Konfiguration und eine Internetverbindung.
- Wetterdaten kommen von Open-Meteo und benötigen eine Internetverbindung.
- Inventar wird lokal gespeichert und bei Anmeldung zusätzlich im eigenen Firebase-Konto unter users/{uid}/meta/inventory synchronisiert. Die vorhandenen Firestore-Regeln müssen Schreib-/Leserechte für users/{uid}/... erlauben.
- Kalenderexport erstellt eine .ics-Datei.
- QR-Teilen nutzt die vorhandene Firebase-Linkfreigabe. QR-Bild wird über einen externen QR-Dienst geladen.
- Offline: Die App-Oberfläche und lokale Daten sind nach dem ersten Online-Aufruf verfügbar; KI, Wetter, Teilen und Cloud-Synchronisierung benötigen weiterhin Internet.
