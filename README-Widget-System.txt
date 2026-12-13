PACKWERK – SCRIPTABLE WIDGET-SYSTEM
==================================

Enthaltene Dateien
-----------------
- Packwerk-Widget.js              Dein bisheriges Widget – unverändert.
- scriptable-login.html           Deine bisherige Anmeldeseite – unverändert.
- Packwerk-Listen-Uebersicht.js   Neues Widget: alle Packlisten im Überblick.
- Packwerk-Listen-Manager.js      Neues Widget: Aufgaben einer ausgewählten Liste.

Wichtig
-------
Die Anmeldung nutzt dieselben Keychain-Schlüssel wie dein bisheriges Widget.
Du musst dich deshalb normalerweise nur einmal mit dem bereits verwendeten
Google-Konto anmelden. Das Login-HTML wurde nicht verändert.

Installation in Scriptable
--------------------------
1. Öffne Scriptable auf deinem iPhone/iPad.
2. Lege ein neues Script mit dem Namen "Packwerk-Listen-Uebersicht" an.
3. Kopiere den vollständigen Inhalt von Packwerk-Listen-Uebersicht.js hinein.
4. Lege ein zweites Script mit dem Namen "Packwerk-Listen-Manager" an und
   kopiere Packwerk-Listen-Manager.js hinein.
5. Öffne jedes neue Script einmal direkt in Scriptable. Bei der ersten Nutzung
   öffnet sich die bestehende Packwerk-Google-Anmeldung. Schließe sie ab und
   kehre zu Scriptable zurück.
6. Füge die beiden Widgets wie gewohnt zum Home-Bildschirm hinzu. In Scriptable
   beim Widget jeweils das passende Script auswählen.

Listen-Manager konfigurieren
----------------------------
Beim Listen-Manager kannst du unter "Widget bearbeiten" optional einen
Widget-Parameter eintragen:
- den exakten Namen der Packliste oder
- die Listen-ID oder
- die Nummer der Liste (1 = erste Liste, 2 = zweite Liste usw.).

Ohne Parameter zeigt der Manager die erste Packliste des Kontos an.

Widget-Größen und Bedienung
---------------------------
Beide neuen Widgets berücksichtigen small, medium, large und extraLarge
(die zusätzliche Größe auf unterstützten iPads). Die Übersicht zeigt je nach
Größe mehr Packlisten. Der Manager zeigt je nach Größe mehr offene Aufgaben.

Diese Version nutzt bewusst die Packwerk-Website zum Bearbeiten, statt Aufgaben
unabhängig davon direkt aus dem Widget in Firebase zu schreiben. So bleiben die
bestehenden Packwerk-Abläufe und Schreibregeln unangetastet.

Beim Listen-Manager öffnet ein Tipp die ausgewählte Packliste. In mittleren und
großen Übersichts-Widgets öffnen die jeweiligen Listenkarten die passende Liste.
Ein kleines Widget besitzt nur eine Tippfläche und öffnet deshalb die erste
Packliste. Dort kannst du Aufgaben wie gewohnt abhaken; das Widget aktualisiert
sich beim nächsten Scriptable-Refresh.

Datenschutz und Firebase
------------------------
Die Widgets lesen ausschließlich die Packlisten des angemeldeten Benutzers aus
users/{uid}/lists. Sie schreiben keine Daten in Firestore und verändern weder
Packlisten noch Aufgaben. Die Datenfelder werden passend zum aktuellen
Packwerk-Format gelesen (u. a. title, ownerId, items mit id/t/c/bag/done/qty).

Wenn eine Anmeldung abläuft, öffne das jeweilige Script direkt in Scriptable
und melde dich erneut an.
