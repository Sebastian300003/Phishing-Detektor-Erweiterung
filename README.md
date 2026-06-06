# Phishing Detektor Erweiterung

Diese Chrome-Erweiterung ist ein defensives Lernprojekt zur legitimen Phishing-Erkennung. Sie soll verdaechtige Webseiten anhand nachvollziehbarer Heuristiken bewerten und Nutzer frueh warnen.

## Aktueller Stand

Die ersten Grundbausteine sind angelegt:

```text
manifest.json
src/
  background/
    service-worker.js
  content/
    page-collector.js
    content-script.js
  core/
    analyzer.js
    form-checks.js
    link-checks.js
    lookalike.js
    scoring.js
    url-utils.js
  popup/
    popup.html
    popup.css
    popup.js
  rules/
    default-rules.js
  shared/
    constants.js
    messages.js
tests/
  analyzer.test.js
  lookalike.test.js
  scoring.test.js
  url-utils.test.js
```

## Was die Teile machen

- `manifest.json`: beschreibt die Chrome-Erweiterung mit Manifest V3.
- `src/background/service-worker.js`: verbindet Content Script, Analyse-Logik, Popup und Badge.
- `src/popup/`: enthaelt die einfache Popup-Oberflaeche.
- `src/content/page-collector.js`: sammelt technische Seitensignale aus dem DOM.
- `src/content/content-script.js`: sendet die gesammelten Seitendaten an den Service Worker und zeigt bei hohem Risiko ein Overlay.
- `src/core/analyzer.js`: koordiniert die einzelnen Analyse-Module.
- `src/core/*`: enthaelt getrennte Module fuer URL-Logik, Lookalikes, Formulare, Links und Scoring.
- `src/rules/default-rules.js`: enthaelt editierbare Marken-, Keyword- und Scoring-Regeln.
- `tests/*.test.js`: prueft die Analyse-Logik ohne Chrome.

## Sicherheitsgrenzen

- Es werden keine Passwoerter, Tokens oder Eingabewerte gelesen.
- Das Content Script sammelt nur Strukturinformationen wie Links, Formular-Metadaten und Meta-Refresh-Hinweise.
- Die Erweiterung ist defensiv gedacht und blockiert in diesem Stand keine Webseiten.
- Das Overlay warnt nur bei hohem Risiko und kann geschlossen werden.
- Die Heuristiken sind Hinweise, keine endgueltige Wahrheitsquelle.

Warum keine Eingabewerte? Eine Browser-Erweiterung koennte technisch Eingaben lesen, wenn sie auf einer Seite laeuft. Fuer diese Erkennung ist das aber nicht noetig: Ob ein Formular verdaechtig ist, erkennt man meist schon an Feldtypen und Ziel-URL. Keine Werte zu lesen ist datensparsamer, sicherer und leichter nachvollziehbar.

## Heuristiken in einfachen Worten

- Lookalike-Domains: Die Logik vergleicht Domains mit bekannten Marken. `paypa1` kann auffallen, weil die `1` optisch wie ein `l` wirkt.
- Formularpruefung: Wenn ein login-nahes Formular an eine fremde Domain sendet, wird das als starkes Signal gewertet.
- Redirect-Erkennung: Meta-Refresh kann auf automatische Weiterleitungen hinweisen.
- Link-Analyse: Sehr viele externe Links oder typische Login-/Verifizierungsbegriffe koennen ein schwaches Warnsignal sein.
- Domain-Struktur: IP-Adressen, Punycode und sehr viele Subdomains werden als zusaetzliche Signale bewertet.

Wichtig: Eine einzelne Regel entscheidet nicht allein, ob eine Seite gefaehrlich ist. Eine `.com`-Domain ist nicht automatisch sicher, und eine seltene TLD ist nicht automatisch boese. Die Erweiterung kombiniert mehrere Signale zu einem Score.

False-Positive-Reduktion: Ein E-Mail-Feld allein gilt nicht mehr als Login-Formular. GET wird nur bei echten Passwort-/Credential-Formularen als Warnsignal bewertet. Bekannte Newsletter-/Marketing-Formularanbieter werden ohne Passwortfeld nicht als Credential-Diebstahl gewertet.

## Tests ausfuehren

```powershell
node --test tests\*.test.js
```

Erwartung: Alle Tests sollten bestehen.

## Chrome-Ladeanleitung

Die endgueltige Ladeanleitung ist:

1. Chrome oeffnen.
2. `chrome://extensions` aufrufen.
3. Entwicklermodus aktivieren.
4. "Entpackte Erweiterung laden" waehlen.
5. Diesen Projektordner auswaehlen.

Wichtig: Nach dem Laden sollte eine normale Webseite neu geladen werden. Erst dann laeuft das Content Script, sendet Seitendaten an den Background Service Worker und das Popup kann ein Analyseergebnis anzeigen.

## Naechste Verbesserung

Als naechstes kann die Erkennung weiter verbessert werden, zum Beispiel mit genauerer Redirect-Historie, mehr Markenregeln oder besserer Behandlung internationaler Domains.
