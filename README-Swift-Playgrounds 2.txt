PACKWERK – SwiftUI-Version für Swift Playgrounds
=================================================

INHALT
------
Packwerk.swiftpm/                 Swift-Package-Projektordner
  Package.swift                   Abhängigkeiten und iOS-Ziel
  Sources/Packwerk/
    PackwerkApp.swift             App-Einstieg + Firebase-Initialisierung
    ContentView.swift             SwiftUI-Oberfläche und Navigation
    PackwerkModels.swift          Datenmodelle, Packlisten, Cloud, Admin und KI-Logik
    PackwerkServices.swift        Wetter, Vision-Scan, Sprache, Tresor, QR und Drucken

WICHTIG
-------
Das ist eine native SwiftUI-Neufassung und kein WKWebView, das nur die alte Website anzeigt.
Die App ist auf iOS 17 oder neuer ausgelegt. Die lokalen Grundfunktionen arbeiten ohne Firebase.
Für Cloud-Anmeldung, geteilte Listen, Admin-Verwaltung und Firebase-KI müssen die Pakete und
Firebase-Konfiguration wie unten beschrieben eingebunden werden.

IN SWIFT PLAYGROUNDS STARTEN
----------------------------
1. Entpacke die ZIP-Datei in „Dateien“ auf dem iPad.
2. Öffne Swift Playgrounds und erstelle ein neues Projekt vom Typ „App“.
3. Entferne im Projekt die automatisch erzeugte zweite @main-App-Struktur. Es darf nur
   PackwerkApp.swift mit @main geben.
4. Füge die vier Swift-Dateien aus Sources/Packwerk in das App-Projekt ein.
   Du kannst dafür in der Projekt-Seitenleiste auf + und dann „Swift-Datei“ oder
   „Einfügen aus“ tippen.
5. Füge die drei Paketquellen hinzu (Seitenleiste + > Swift Package):
   - https://github.com/firebase/firebase-ios-sdk.git
   - https://github.com/google/GoogleSignIn-iOS.git
   - https://github.com/weichsel/ZIPFoundation.git
6. Wähle die Produkte FirebaseCore, FirebaseAuth, FirebaseFirestore,
   FirebaseAppCheck, FirebaseAILogic, GoogleSignIn und ZIPFoundation.
7. Starte die App. Falls die Pakete beim ersten Mal aufgelöst werden, braucht Playgrounds
   eine Internetverbindung.

BESTEHENDE DATEN AUS DER WEBSITE ÜBERNEHMEN
------------------------------------------
Die native App kann nicht direkt auf localStorage von Safari/GitHub Pages zugreifen.
Öffne deshalb zuerst die bisherige Packwerk-Website, exportiere deine Listen über
„Alle als ZIP“ (alternativ JSON/TXT/CSV) und importiere diese Datei danach in der iPad-App.
Der Import erkennt das bisherige Webformat (t/c/qty, Kategorien, Gepäck, Reisedaten und
Notfallkontakte). Bei Website-ZIPs wird pro Liste die JSON-Datei bevorzugt, damit nicht
zusätzlich die gleichnamige TXT-Datei als Duplikat importiert wird.
Melde dich anschließend in der App mit demselben Firebase-Konto an. Lokale Daten aus dem
Safari-Speicher werden nicht automatisch in die App übertragen.

HINWEIS ZUM PROJEKTORDNER
-------------------------
Der Ordner Packwerk.swiftpm enthält zusätzlich ein Swift-Package-Manifest mit den drei
Abhängigkeiten. Swift Playgrounds kann Swift Packages per URL hinzufügen. Auf dem iPad ist
es am zuverlässigsten, ein neues App-Projekt anzulegen und die vier Dateien sowie Pakete
wie oben einzufügen, statt den inneren Package-Ordner als normale ZIP-Datei zu behandeln.

FIREBASE VERBINDEN (OPTIONAL, FÜR CLOUD UND KI)
-----------------------------------------------
Die Firebase-Web-Konfiguration aus index.html kann NICHT als iOS-Konfiguration übernommen
werden. Das ist normal: iOS braucht eine eigene registrierte App-Konfiguration.

1. Öffne das Firebase-Projekt „packliste-neu“.
2. Füge in den Projekteinstellungen eine neue iOS-App hinzu.
3. Als Bundle-ID kannst du z. B. „de.packwerk.app“ verwenden. Die Bundle-ID muss exakt
   mit der App in Swift Playgrounds übereinstimmen.
4. Lade die Datei GoogleService-Info.plist herunter.
5. Füge diese Datei in Swift Playgrounds in das App-Projekt ein und stelle sicher, dass sie
   als App-Ressource im App-Bundle liegt.
6. Aktiviere in Firebase Authentication mindestens E-Mail/Passwort. Für Google-Anmeldung
   aktiviere zusätzlich den Google-Anbieter.
7. Für Google-Anmeldung: Öffne GoogleService-Info.plist und kopiere den Wert von
   REVERSED_CLIENT_ID. Füge ihn in den URL-Types/URL-Schemes der App als URL-Schema ein.
   Der Google-Anmelde-Rückruf ist im Swift-Code bereits vorgesehen.
8. Stelle sicher, dass Cloud Firestore im Projekt aktiviert ist.
9. In Firebase AI Logic die Gemini Developer API einrichten und App Check für AI Logic
   aktivieren. Der Swift-Code verwendet das derzeit stabile Modell gemini-4-hydrogen.

FIRESTORE-SICHERHEITSREGELN
---------------------------
Die alten Regeln aus dem Web-Projekt müssen erweitert werden, weil die App außerdem
Profile, Kategorien, Website-Hinweise und das Aktivitätsprotokoll nutzt. Beispiel für
Firestore Rules (vor dem produktiven Einsatz prüfen und anpassen):

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function isAdmin() {
      return signedIn() && request.auth.token.email == 'tobischmidt114@gmail.com';
    }

    match /users/{uid}/lists/{listId} {
      allow read: if isAdmin() || (signedIn() &&
        (request.auth.uid == uid || resource.data.shared == true));
      allow create: if isAdmin() || (signedIn() && request.auth.uid == uid);
      allow update: if isAdmin() || (signedIn() &&
        (request.auth.uid == uid ||
         (resource.data.shared == true &&
          request.resource.data.ownerId == resource.data.ownerId)));
      allow delete: if isAdmin() || (signedIn() && request.auth.uid == uid);
    }

    match /users/{uid}/meta/{docId} {
      allow read, write: if isAdmin() || (signedIn() && request.auth.uid == uid);
    }

    match /profiles/{uid} {
      allow read, write: if isAdmin() || (signedIn() && request.auth.uid == uid);
    }

    match /settings/{docId} {
      allow read: if signedIn();
      allow write: if isAdmin();
    }

    match /activity/{entryId} {
      allow create: if signedIn();
      allow read: if isAdmin();
    }
  }
}

APP CHECK UND ENTWICKLUNG
------------------------
Für Debug-Builds wird AppCheckDebugProviderFactory verwendet. Starte die App und suche im
Playgrounds-Ausgabefenster nach dem App-Check-Debug-Token. Trage diesen Token in Firebase
Console > App Check > Apps > Debug-Tokens ein. Behandle ihn privat und veröffentliche ihn
nicht. Vor einer echten Veröffentlichung muss ein produktiver App-Check-Anbieter (z. B.
App Attest) eingerichtet werden.

BERECHTIGUNGEN
--------------
Für Kamera, Mikrofon und Spracheingabe müssen in den App-Informationen passende
Nutzungstexte hinterlegt sein:
- NSCameraUsageDescription: „Packwerk nutzt die Kamera zum Scannen von Packlisten und Gegenständen.“
- NSMicrophoneUsageDescription: „Packwerk nutzt das Mikrofon für Packwerk-Sprachbefehle.“
- NSSpeechRecognitionUsageDescription: „Packwerk wandelt Sprachbefehle in Text um.“

Falls Swift Playgrounds diese Einträge nicht direkt anbietet, können die Kamera und
Sprachfunktionen ohne die Berechtigungen nicht vollständig gestartet werden.

FUNKTIONEN DER SWIFTUI-VERSION
-----------------------------
- Navigation: Home, Reisen, Packen, KI-Hub und Profil.
- Packlisten: erstellen, umbenennen, löschen, Einträge hinzufügen/abhaken/entfernen,
  Kategorien, Sortierung, Gepäckfilter, manuelle Reihenfolge, Fortschritt, Zurücksetzen und Drucken.
- Import/Export: JSON, TXT, CSV sowie ZIP (ZIP über ZIPFoundation); bestehende Packwerk-Web-JSON-/ZIP-Exporte werden erkannt und übernommen.
- Reisen: Ziel, Datum, Dauer, Countdown, Gepäckstücke/Packwürfel und Notfallkontakte.
- Flugmodus-Ansicht mit lokal gespeicherter Notfallkarte.
- KI: Generator, Outfitplaner, Reiseberater, Mengenberechnung, Vergesslichkeits-Check,
  Vollständigkeitsprüfung, Duplikate und Kategorien.
- Wetter über Open-Meteo.
- Kamera-/Foto-Scan mit Apple Vision; erkannte Listentexte können anschließend mit Firebase
  AI Logic aufbereitet und Kategorien zugeordnet werden.
- Foto-Inventar mit Apple Vision.
- Spracheingabe mit Speech und AVFoundation.
- Profil: XP, Level, Streaks, Erfolge, Smart-Pack-Score, Statistiken und vier Designs.
- Dokumenten-Tresor mit PBKDF2-HMAC-SHA256 und AES-GCM auf dem Gerät.
- Kalenderexport als .ics und Teilen/QR-Code.
- Admin: Nutzerübersicht, Sperren/Entsperren, Listenverwaltung, Aktivitäten,
  Kategorien und Website-Hinweis.
- Lokale Datenspeicherung; Firestore-Synchronisierung bei eingerichteter Cloud.

UNTERSCHIEDE ZUR WEBSITE
------------------------
- Der Service Worker sw.js wird nicht mehr benötigt. Offline-Speicherung ist nativ über
  App-Speicher umgesetzt; Firestore bietet auf Apple-Plattformen zusätzlich Offline-Cache.
- QR- und Freigabe-Links verwenden das App-Schema packwerk://share?... . Zum Öffnen muss
  Packwerk auf dem Zielgerät installiert sein und der Empfänger muss angemeldet sein.
- Der iOS-Foto-Scan nutzt Vision lokal. Die KI-Nachbearbeitung erfordert Firebase AI Logic.
- Google-Anmeldung, KI, Cloud, ZIP benötigen die beschriebenen Pakete bzw. Konfigurationen.

PRÜFSTATUS
----------
Die vier Swift-Dateien wurden auf Syntaxfehler geprüft (Swift-Parser). Eine vollständige
Kompilierung gegen SwiftUI, Firebase und die iOS-SDKs ist in dieser Arbeitsumgebung nicht
möglich. Deshalb bitte das Projekt in Swift Playgrounds öffnen und dort die Pakete auflösen.
