# 🧦 SockMatch PWA (Android)

Isolierte PWA unter `/sockmatch/` im vorhandenen GitHub-Pages-Repository. Vorhandene Inhalte werden nicht verändert.

## Bedienung

- Chrome öffnen: `https://gunterstruck.github.io/sockmatch/` (sofern GitHub Pages aus dem Hauptzweig veröffentlicht).
- Menü ⋮ → **App installieren** / **Zum Startbildschirm hinzufügen**.
- Foto aufnehmen oder Galerie öffnen; die **Offline-Erkennung** bleibt lokal auf dem Smartphone.
- Nach Konfiguration eines eigenen KI-Servers dessen HTTPS-Adresse und einen separaten privaten **SockMatch-Zugangscode** eingeben; die Schaltfläche **Mit KI analysieren** überträgt das Foto nur auf ausdrücklichen Klick.
- Farbige Paarvorschläge prüfen, per Antippen korrigieren und markiertes Bild speichern.

## KI-Backend

GitHub Pages ist statisch. Die echte OpenAI-Bildanalyse läuft NICHT auf GitHub Pages; sie erfordert einen separaten Python/FastAPI-Server, z. B. aus dem SockMatch-Android+KI-v0.2-Paket über Render. Für eine getrennte PWA-Domain muss der Backend-Server CORS für `https://gunterstruck.github.io` erlauben. Auf dem FastAPI-Server z. B. nach der App-Initialisierung:

```python
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(CORSMiddleware, allow_origins=["https://gunterstruck.github.io"], allow_credentials=False, allow_methods=["POST"], allow_headers=["X-Sockmatch-Code", "Content-Type"])
```

Die `OPENAI_API_KEY`-Umgebungsvariable gehört **nur auf den Server**, niemals in GitHub oder diese PWA. Außerdem `SOCKMATCH_ACCESS_CODE` mit mindestens zwölf Zeichen setzen und eine Kostenobergrenze im OpenAI-Projekt konfigurieren.

## Status

PWA + lokaler Vergleich verfügbar, sobald GitHub Pages dieses Verzeichnis veröffentlicht. Der KI-Modus ist erst nach Einrichtung des geschützten Backends live. Vergleiche sind Heuristiken, keine sicheren historischen Paarerkennungen. Offline gecachte Dateien enthalten keine hochgeladenen Sockenfotos. Der eingegebene Zugangscode wird nicht persistent gespeichert. Die KI-Serveradresse wird lokal im Browser gespeichert.
