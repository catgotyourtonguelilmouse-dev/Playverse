# Playverse API — v8.1 development foundation

FastAPI scaffold with health, catalog, game-detail and rights-verified launch-gate endpoints. The in-memory seed catalog lists all seven Playverse Originals.

## Run locally
```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API docs: http://127.0.0.1:8000/docs

## Endpoints
- `GET /health`
- `GET /v1/games`
- `GET /v1/games/{slug}`
- `POST /v1/games/{slug}/launch`

The launch endpoint returns local game paths for this development build. Production still requires PostgreSQL, Supabase Auth, a dedicated game origin, signed launch URLs, admin roles, tests and deployment.
