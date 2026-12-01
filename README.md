# 🇲🇦 Darija Translator — LLM-powered RESTful Web Service (Node.js)

REST API that translates text (EN/FR/…) into **Moroccan Arabic (Darija)** using an LLM
(Google Gemini free tier, or a local lightweight model through Ollama), secured with **HTTP Basic authentication**.
Clients: Chrome extension (Manifest V3 + side panel), PHP, Python and React Native.

```
darija-translator/
├── server/                 Node.js + Express REST service (TranslatorResource)
├── extension/              Chrome extension MV3 (sidePanel, context menu, STT/TTS)
├── clients/python|php|react-native
└── docs/                   PlantUML: class, deployment, sequence
```

## 1. Server
Requires Node.js ≥ 20.6.
```bash
cd server
npm install
cp .env.example .env      # set GEMINI_API_KEY (https://aistudio.google.com/apikey) and AUTH_USERS
npm start                 # http://localhost:8080
npm test                  # unit tests (mock LLM)
```
Local LLM instead of Gemini: `ollama pull qwen2.5:3b`, then `LLM_PROVIDER=ollama` in `.env`.

### API
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/translate` | Basic | body `{ "text", "source"?, "script"? }` |
| GET | `/api/translate?text=…` | Basic | same, via query string |
| GET | `/health` | none | liveness |

`source`: `auto` (default), `en`, `fr`… — `script`: `arabic` (default) or `latin`.

```bash
curl -u admin:changeme -X POST http://localhost:8080/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"How are you today?","source":"en"}'
# {"source":"en","target":"ary","script":"arabic","translation":"..."}
curl -i http://localhost:8080/api/translate?text=hi        # 401 Unauthorized
```
> Use HTTPS (reverse proxy such as Nginx/Caddy) in production: Basic auth only base64-encodes credentials.

## 2. Chrome extension
1. `chrome://extensions` → enable *Developer mode* → **Load unpacked** → select `extension/`.
2. Open the side panel → *Paramètres du serveur* → set URL / user / password.
3. Select text on any page → right-click → **Traduire en Darija** (the selected text is copied into the panel and translated automatically). Clicking the toolbar icon also picks up the current selection.
4. Extras: 🎤 voice-to-voice (speech recognition → translation → spoken result), 🔊 read aloud (Web Speech API), 📋 copy, Arabic/Latin script switch.

## 3. Clients
- **Python**: `cd clients/python && pip install -r requirements.txt && python translate_client.py "Hello" --source en`
- **PHP**: `cd clients/php && php -S localhost:8000` → http://localhost:8000
- **React Native (Expo)**: see header of `clients/react-native/App.js` (Android emulator uses `10.0.2.2`, a real phone needs your LAN IP).

## 4. UML
Sources in `docs/*.puml` (render with PlantUML / https://plantuml.com/ or the VS Code PlantUML extension).

## 5. Deliverables checklist
- [x] Backend (Express) · [x] Basic auth · [x] Chrome extension · [x] PHP / Python / React Native clients
- [x] Class, deployment and sequence diagrams · [ ] Demo video (5 min) · [ ] GitHub push · [ ] Optional blog post

## 6. Git
```bash
git init && git add . && git commit -m "feat: darija translator"
git branch -M main && git remote add origin <your-repo-url> && git push -u origin main
```
