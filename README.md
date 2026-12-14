# EXIF-Stempel

Schreibt die Aufnahmedaten deiner Fotos lesbar ins Bild – als eine einzelne HTML-Datei, die
vollständig im Browser läuft. Die Fotos werden nicht hochgeladen.

![Startseite mit Einstellungen links und Ablagefläche für Fotos rechts](docs/screenshots/main.png)

## Schnellstart

Du brauchst nur einen aktuellen Browser, keinen Server und kein Docker.

```sh
curl -fsSLO https://github.com/reschcloud/exif-stempel/releases/latest/download/index.html
```

Danach `index.html` im Browser öffnen, Fotos hineinziehen und herunterladen.

**Update** – denselben Befehl erneut ausführen und die Datei ersetzen (Einzelheiten:
[Update](#update)).

**Deinstallieren** – `index.html` löschen; die im Browser gespeicherten Einstellungen
entfernst du in den Website-Daten des Browsers.

## Update

```sh
curl -fsSLO https://github.com/reschcloud/exif-stempel/releases/latest/download/index.html
```

Die App prüft einmal täglich selbst, ob eine neue Version existiert, und zeigt sie unten
neben der Versionsnummer. Die alte `index.html` vorher weglegen, dann ist das Zurückgehen
auf die vorige Version jederzeit möglich ([Update im Detail](#update-im-detail)).

## Funktionen

- **EXIF-Daten lesbar ins Bild schreiben**: Kamera, Objektiv, Brennweite, Blende,
  Belichtungszeit, ISO, Datum, optional GPS, Urheber und Dateiname.
- **Vier Darstellungen**: Leiste über dem Bild, Schrift mit Schatten, Rand unter dem Bild
  und Datumsstempel; Position, Ausrichtung, Schriftgröße und -farbe einstellbar.
- **Mehrere Fotos auf einmal**: Vorschau je Foto, Export einzeln oder als ZIP.
- **Deutsch und Englisch, hell oder dunkel**: die Darstellung folgt dem Browser oder lässt
  sich in den Einstellungen festlegen.
- **Alles lokal**: Lesen, Zeichnen und Exportieren passieren im Browser; es gibt keinen
  Upload und keine Serverkomponente.

## Konfiguration

Es gibt keine `.env`; alles wird in der App eingestellt und im `localStorage` des Browsers
gespeichert (Schlüssel `exif-stempel-v1`).

| Einstellung | Standard | Bedeutung |
|---|---|---|
| Angaben im Bild | Kamera, Objektiv, Belichtung, ISO, Datum | welche EXIF-Felder im Bild erscheinen |
| Stil, Position, Ausrichtung | Leiste, unten, links | Darstellung des Textes |
| Schriftgröße | `2.5 %` der Bildkante | Größe relativ zum Foto |
| JPEG-Qualität | `92 %` | Qualität der neu gerechneten JPEG-Datei |
| Sprache | Browsersprache | Deutsch oder Englisch; „Automatisch“ folgt dem Browser |
| Design | System | Automatisch (System), Hell oder Dunkel |
| Nach neuen Versionen suchen | an | tägliche Prüfung auf GitHub; abschaltbar |

## Betrieb

Die App ist eine statische Datei ohne Serveranteil. Zum Bereitstellen `index.html` auf
einen beliebigen Webserver kopieren; TLS kommt vom Webserver oder Reverse-Proxy. Es werden
keine Daten gespeichert und keine personenbezogenen Daten übertragen.

### Update im Detail

Die App fragt höchstens einmal in 24 Stunden
`https://api.github.com/repos/reschcloud/exif-stempel/releases/latest` ab. Sie sendet
dabei nichts außer den üblichen HTTP-Headern; die Prüfung lässt sich in den Einstellungen
abschalten. Gibt es eine neue Version, erscheint unter der Versionsnummer ein Hinweis mit
Link zu den Release-Notes; der Hinweis lässt sich für diese Version schließen. Nichts wird
automatisch installiert. Ist die Version keine `X.Y.Z` (Entwicklungsstand), wird nicht
geprüft.

### Sicherung und Zurückgehen

Die App speichert keine Fotos und keine Daten. Sichere bei Bedarf die bisherige
`index.html`; zum Zurückgehen diese Datei wieder an ihre Stelle legen.

### Fehlerbehebung

Die Browser-Konsole zeigt Fehler an (Entwicklerwerkzeuge, `F12`). Formate, die der Browser
nicht anzeigen kann (z. B. HEIC außerhalb von Safari), müssen vorher als JPEG exportiert
werden.

## Entwicklung

Anweisungen für Entwicklung und für Coding-Agenten stehen in [AGENTS.md](AGENTS.md),
Entscheidungen mit Begründung in [docs/adr/](docs/adr/README.md).

```sh
git clone https://github.com/reschcloud/exif-stempel.git
cd exif-stempel
npm ci                              # Playwright für die Browser-Tests
python3 -m http.server 8000         # dann http://127.0.0.1:8000 öffnen
./scripts/verify.sh                 # Syntax, Sprachen, externe Ressourcen
npm test                            # Browser-Tests
```

Beim ersten Testlauf einmalig `npx playwright install --with-deps chromium`. Es gibt keinen
Build: `index.html` ist die ausgelieferte Datei. Die Bibliotheken exifr und JSZip sind darin
eingebettet (siehe [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).

## Lizenz

EXIF-Stempel steht unter der [European Union Public Licence 1.2](LICENSE) (EUPL-1.2).
Drittkomponenten und ihre Lizenzen stehen in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
