PACKWERK SCRIPTABLE WIDGET – EINRICHTUNG

Enthalten:
- scriptable-login.html: Google-Anmeldeseite für das Widget
- Packwerk-Widget.js: Scriptable-Skript für iPhone und iPad

1) WEBSITE AKTUALISIEREN
Lade scriptable-login.html in das Stammverzeichnis deines GitHub-Pages-Repositories hoch.
Die Datei muss anschließend erreichbar sein unter:
https://tobischmidt114-commits.github.io/Packlisten-navy_blue/scriptable-login.html
Die bestehenden Website-Dateien bleiben unverändert.

2) FIREBASE PRÜFEN
Firebase Console > Authentication > Settings > Authorized domains:
Prüfe, dass tobischmidt114-commits.github.io eingetragen ist.
Der Google-Anbieter muss unter Authentication > Sign-in method aktiviert sein.

3) SCRIPTABLE EINRICHTEN
- Scriptable öffnen und ein neues Skript anlegen.
- Das Skript exakt "Packwerk Widget" nennen.
- Inhalt aus Packwerk-Widget.js vollständig einfügen und speichern.
- Das Skript einmal direkt in Scriptable starten.
- Auf der Anmeldeseite "Mit Google fortfahren" antippen und das Google-Konto wählen,
  mit dem du dich auch auf Packwerk anmeldest.
- Nach erfolgreicher Anmeldung öffnet sich Scriptable erneut und lädt die Packlisten.

4) WIDGET HINZUFÜGEN
- Home-Bildschirm lange drücken > + > Scriptable.
- Mittelgroßes Widget auswählen.
- Widget lange drücken > Widget bearbeiten > Script auswählen > Packwerk Widget.

HINWEISE
- Das Widget liest die Cloud-Listen aus users/{uid}/lists.
- Das Widget zeigt die zuletzt erstellte/geänderte Reihenfolge anhand des Felds "created"
  (neueste zuerst), Fortschritt und bis zu drei offene Einträge.
- Für die erste Anmeldung muss das Skript in der Scriptable-App gestartet werden.
- Die Firebase-Regeln bleiben maßgeblich: das angemeldete Konto darf nur die erlaubten
  Dokumente lesen. Regeln nicht öffentlich machen.
- Die Rückgabe enthält ein Firebase-Refresh-Token. Es wird in Scriptable Keychain abgelegt.
  Teile den Token oder den Widget-Code nicht mit anderen Personen.
