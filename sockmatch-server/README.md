# SockMatch – geschützter KI-Server

FastAPI-Server für die PWA unter https://gunterstruck.github.io/sockmatch/.

## Render-Deployment

1. Render (dashboard.render.com) mit GitHub verbinden.
2. **Web Service** anlegen, Repository **gunterstruck/gunterstruck.github.io** auswählen.
3. **Root Directory**: `sockmatch-server`. Runtime Python, Build `pip install -r requirements.txt`, Start `uvicorn app:app --host 0.0.0.0 --port $PORT`. (Alternativ Render-Blueprint über `sockmatch-server/render.yaml`, falls diese Datei als Blueprint-Datei gewählt werden kann.)
4. Geheime Environment Variables setzen: `OPENAI_API_KEY` und `SOCKMATCH_ACCESS_CODE` (mindestens 12 Zeichen). Niemals in GitHub oder in Chats kopieren. Optional `OPENAI_VISION_MODEL=gpt-5.4-mini`.
5. Die HTTPS-Render-Adresse in der SockMatch-PWA eingeben. In das zweite Feld den privaten Zugangscode eingeben.
6. Im OpenAI-Projekt ein Ausgabenbudget festlegen.

## Schnittstelle

`POST /api/analyze` erwartet multipart `photo` und Header `X-Sockmatch-Code`. Der CORS-Ursprung ist auf `https://gunterstruck.github.io` beschränkt. OpenAI-Bildanalyse läuft nur nach Klick auf den KI-Button. Uploads werden nicht absichtlich gespeichert.

Testen: `pip install -r requirements.txt pytest httpx && pytest -q tests`

**Achtung:** GitHub Pages führt diesen Python-Code nicht aus. Hier liegt nur der Quellcode. Es existiert noch keine aktive Render-Instanz, solange du sie nicht auf deinem Render-Konto anlegst. Die Bild-KI kann mehrdeutige Socken nicht eindeutig zuordnen.