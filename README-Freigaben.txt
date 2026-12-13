PACKWERK: LIMITS UND FREIGABEN (Dezember 2026)
==============================================

WAS NEU IST
-----------
- Jedes Konto hat 5 Packlisten kostenlos. Listen, die dir jemand teilt, zählen nicht mit.
- Die KI ist pro Konto begrenzt: 10 Anfragen pro Monat (Zähler setzt sich zum Monatsanfang zurück).
  Jede KI-Funktion zählt eine Anfrage (Generator, Outfitplaner, Reiseberater, Mengen, Vergesslichkeits-Check,
  Listen-Prüfung, Duplikate, Kategorien, Listen-Scan, Foto-Inventar). Sprachsteuerung nutzt keine KI.
- Als Admin hast du keine Limits.
- Mehr Platz bekommen Nutzer auf drei Wegen:
  1) Freischalt-Link oder QR-Code (Admin > Freigaben)
  2) Direkt im Admin-Menü (Admin > Nutzer > "Freigeben")
  3) Code von Hand eingeben (Profil > "Dein Kontingent" oder im Limit-Fenster)
- Die Standard-Limits (5 Listen, 10 KI pro Monat) kannst du unter Admin > Einstellungen ändern.
- Wer schon mehr als 5 Listen hat, behält sie. Es können dann nur keine neuen dazukommen.

SO NUTZT DU ES ALS ADMIN
------------------------
Admin > Freigaben:
- Notiz, Listen insgesamt, KI pro Monat, max. Einlösungen und optional ein Ablaufdatum eintragen.
- "Link & QR erstellen" zeigt Link und QR-Code. Link kopieren/teilen oder den QR-Code als Bild speichern.
- Wer den Link öffnet (oder den QR-Code scannt), meldet sich an bzw. registriert sich. Danach wird die
  Freigabe automatisch aktiviert. Die Werte sind Gesamtgrenzen pro Konto.
- Links lassen sich jederzeit deaktivieren oder löschen. Bereits eingelöste Freigaben bleiben bestehen.
- Der QR-Code wird lokal im Browser erzeugt. Der Link geht an keinen QR-Dienst.

Admin > Nutzer:
- Pro Konto siehst du Listen (genutzt / erlaubt), KI im aktuellen Monat und die Freigabe.
- "Freigeben" setzt Listen und KI einzeln (auch "unbegrenzt"). "Zurücksetzen" nimmt die Freigabe wieder weg.

SCHRITT FÜR SCHRITT: VERÖFFENTLICHEN
------------------------------------
1) Diese Dateien im GitHub-Repository ersetzen: app.html, sw.js, datenschutz.html
2) Firestore-Regeln ersetzen (siehe FIRESTORE-REGELN-KOMPLETT.txt). OHNE diesen Schritt funktionieren die Standard-Limits,
   aber Freischalt-Codes und Admin-Freigaben lassen sich nicht speichern.
3) Testen: Admin > Freigaben > Link erstellen > Link in einem privaten Fenster mit einem Testkonto öffnen.

FIRESTORE-REGELN
----------------
Die komplette, fertige Regeldatei steht in "FIRESTORE-REGELN-KOMPLETT.txt" (deine bisherigen Regeln
unverändert, plus die neuen Blöcke entitlements, invites und usage). Den gesamten Inhalt in
Firebase Console > Firestore Database > Regeln einfügen und veröffentlichen.
Die Sammlung "settings/limits" ist von deiner vorhandenen Regel "match /settings/{settingId}" abgedeckt.

WICHTIG: Diese Regeln konnte ich nicht in der Firebase-Umgebung ausführen. Bitte nach dem
Veröffentlichen direkt in der App testen (Code mit einem zweiten Konto einlösen, KI nutzen).
Falls beim Einlösen "Einlösen fehlgeschlagen: permission-denied" erscheint, stimmen Regeln und
Daten nicht überein. Dann die Meldung weitergeben.

Optional: In isAdmin() am Ende "&& request.auth.token.email_verified == true" ergänzen.

GRENZEN (ehrlich gesagt)
------------------------
- Das Listen-Limit und das KI-Kontingent werden in der App durchgesetzt. Die Firestore-Regeln schützen
  Freigaben und Zähler vor Manipulation (niemand kann sich selbst freischalten), aber wer die
  App-Dateien im Browser umbaut, könnte die Prüfung umgehen. Ein hartes Limit bräuchte eine Cloud
  Function (Blaze-Tarif). Für ein privates Projekt reicht das Soft-Limit meist aus.
- KI-Kosten zusätzlich absichern: In der Google Cloud Console ein Budget mit E-Mail-Warnung anlegen
  und in Firebase AI Logic das Limit pro Nutzer und Minute setzen.
- Admin-Zugang bleibt an deiner E-Mail-Adresse (ADMIN_EMAIL in app.html) festgemacht.
