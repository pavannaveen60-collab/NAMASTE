# NAMASTE

**Everyday Access for All** — a voice-first everyday services prototype for India. NAMASTE lets people describe a civic issue in a conversation, review the details, and save it only after confirmation. It also includes simulated bill lookup, reminders, activity history, and links to official information sources.

> **Prototype notice:** Complaint records are stored in the local NAMASTE database only; they are not sent to a municipality. Bills are fabricated demonstration records, and no payment is possible. Government and health pages provide links and general navigation only, not verified benefit eligibility or medical advice. This demo has no user authentication: anyone with API access can list complaint data or delete reminders.

## Run with Docker

Requirements: Docker Desktop (or Docker Engine) with Docker Compose.

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). The FastAPI service is available at [http://localhost:8000](http://localhost:8000). Interactive Swagger/ReDoc/OpenAPI endpoints are disabled in this prototype to reduce public exposure.

No `.env` file or API key is required. Compose builds Next.js with its internal API rewrite target set to the backend service, and stores SQLite data in the persistent `namaste-data` volume. The frontend is published on port 3000 by default; if a port is already in use, create a root `.env` file from `.env.example` and change `FRONTEND_PORT` (and optionally `BACKEND_PORT`). To stop the app, press `Ctrl+C` and run `docker compose down`; the named database volume is retained. To intentionally remove demo data too, run `docker compose down -v`.

## Run locally without Docker

Use Python 3.11+ and Node.js 20.9+.

Terminal 1:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Terminal 2:

```bash
cd frontend
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). For local runs, the Next.js rewrite targets `http://127.0.0.1:8000` by default. Optional environment overrides are documented in `.env.example`.

## Implemented screens

- **Home:** NAMASTE landing page, prominent voice-assistant entry, service cards, and honest browser support notes.
- **Voice assistant:** speech or typed input, conversation history, language selection, speech response, and deterministic intent analysis.
- **Complaint registration:** asks for a location, reads back a review, permits edits/cancellation, then saves only after explicit confirmation and returns a unique tracking ID.
- **Civic services:** garbage, pothole, streetlight, and water-leak report entry points.
- **Bills & payments:** electricity and water sample lookups clearly labelled simulated; no payment workflow.
- **Reminders:** create/list/delete saved reminders. Notifications are not sent.
- **My activity:** persisted complaint and reminder history.
- **Government & healthcare:** general guidance links to official portals with a clear verification disclaimer.

## Speech, language detection, and limitations

Speech recognition uses the browser's Web Speech Recognition API (`SpeechRecognition` / `webkitSpeechRecognition`) when present. Browser support, microphone permissions, and available recognition locales vary. The selector offers English (India), Hindi, Kannada, and Telugu; choosing a locale is a request to the browser recognizer, **not a guarantee** that the browser supports it.

“Browser default” leaves the recognition locale unset so the browser uses the page/browser default; this is not automatic audio-language recognition. For more reliable transcription, choose the language you are speaking. NAMASTE identifies Hindi, Kannada, and Telugu when their Unicode script is present in the transcript. Latin text is labelled as a browser-locale hint rather than a detected language; multiple supported scripts are labelled mixed. Romanized Indic speech and languages beyond these tested script rules cannot be reliably identified offline. Intent matching is a small keyword-based prototype, not a general language model, and may miss phrasing or transliteration.

Spoken responses use the browser Speech Synthesis API with the detected/selected locale. Voice availability and pronunciation depend on installed browser/device voices; the text response remains available if synthesis is unsupported. The interface only marks text as translated; it does not claim that a voice was spoken if no matching browser voice was installed. No external speech provider or secret key is used.

## Backend API

- `POST /api/voice/analyze` — deterministic script-based language hint and civic intent.
- `GET|POST /api/complaints` — list and persist confirmed complaint records.
- `GET|POST /api/reminders`, `DELETE /api/reminders/{id}` — reminder CRUD.
- `GET /api/bills/{electricity|water}/{consumer_id}` — simulated bill lookup.
- `GET /api/health` — health check.

Complaint creation validates category, description, location, and an explicit `confirmed: true` field. The frontend only sends that field after the user confirms; the API rejects a missing or false confirmation.

## Tests

```bash
cd backend
python -m pip install -r requirements.txt
pytest -q
```

The API tests cover complaint validation and persistence/tracking IDs, script detection and intent, reminder create/list/delete, simulated bill labelling, and missing-record errors. Frontend type validation:

```bash
cd frontend
npm install
npm run lint
npm run build
```
