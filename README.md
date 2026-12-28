# 🦊 Günter Struck – Homepage der Fuchs-Familie

Quelltext meiner privaten Homepage: **https://gunterstruck.github.io/**

Hier stelle ich mich, meine Erfindungen und die Fuchs-Familie vor: kleine, ehrliche Werkzeuge für den Alltag. Kostenlos, ohne Werbung und so weit wie möglich nur auf dem eigenen Gerät.

## Die Füchse

| Fuchs | Wofür | Ausprobieren |
|---|---|---|
| **SeniorFuchs** | Zuhause gut verbunden, ohne GPS | [Seite](https://gunterstruck.github.io/seniorfuchs/) · [Google Play](https://play.google.com/store/apps/details?id=io.github.gunterstruck.seniorfuchs) |
| **BegleitFuchs** | Frei unterwegs und trotzdem verbunden | [Seite](https://gunterstruck.github.io/begleitfuchs/) |
| **FamilienFuchs** | Gemeinsam für die Mutter da | [App](https://familienkreis.vercel.app/) |
| **BergFuchs** | „Welcher Berg ist das?“ | [App](https://bergfuchs.vercel.app/) |
| **WanderFuchs** | Aus der Wanderung wird ein Film | [App](https://wanderfuchs.vercel.app/) |
| **WattFuchs** | Inseln, Leuchttürme und Gezeiten | [App](https://wattfuchs.vercel.app/) |
| **TourFuchs** | Kunden sehen, Tour planen | [App](https://tourfuchs.vercel.app/) |
| **SoundFuchs** | „Klingt diese Maschine wie gewohnt?“ | [App](https://soundfuchs.vercel.app/) |
| **EinkaufsFuchs** | Einkaufsliste zum Antippen | [App](https://foxi-psi.vercel.app/) |
| **KontaktFuchs** | Visitenkarte per NFC und QR-Code | [App](https://gunterstruck.github.io/vCard/) |

## Aufbau

Reines HTML, CSS und JavaScript, ohne Build-Schritt, ohne Cookies und ohne Tracking.

| Pfad | Inhalt |
|---|---|
| `index.html`, `home.css`, `home.js` | Startseite |
| `theme-boot.js` | setzt Tag- oder Nachtansicht vor dem ersten Bild |
| `seniorfuchs/`, `begleitfuchs/` | Vorstellung, Datenschutz und Web-App (`app/`) |
| `styles.css` | Gestaltung der SeniorFuchs-Seiten |
| `impressum.html`, `404.html` | Impressum und Fehlerseite |
| `assets/` | Bilder, Filme, Fuchs-Zeichen und die Schrift Nunito |
| `assets/teilen-*.jpg` | Vorschaubilder beim Teilen (1200 × 630) |
| `robots.txt`, `sitemap.xml` | Wegweiser für Suchmaschinen; neue Seiten in `sitemap.xml` eintragen |

**Bitte nicht löschen, auch wenn es alt aussieht:**

- `.well-known/assetlinks.json` verbindet den TürchenKalender aus dem Play Store mit seiner Web-Adresse.
- `datenschutz.html` ist die Datenschutzerklärung des TürchenKalenders, nicht die der Homepage.
- `google4e60e5de1c72d04d.html` ist der Nachweis für die Google Search Console.
- `wegfuchs/` ist die frühere Adresse von BegleitFuchs, unter der die Web-App noch installiert sein kann.

## Lokal ansehen

```bash
npx http-server -p 8000
```

Danach `http://localhost:8000` öffnen.

## Veröffentlichen

Jeder Push auf `main` geht über GitHub Pages direkt live. Nach einer Änderung an `home.css` oder `home.js` die Zahl hinter `?v=` in `index.html` und `impressum.html` erhöhen. Nach einer Änderung an einer Web-App `CACHE_NAME` in deren `sw.js` erhöhen.

## Lizenz und Kontakt

Code unter der [MIT-Lizenz](LICENSE). Die Schrift Nunito steht unter der SIL Open Font License 1.1.

Kontakt: [gstruck@online.de](mailto:gstruck@online.de)
