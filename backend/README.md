# Playverse API — v12 development foundation

FastAPI catalog and launch-path API for the seven Playverse Originals. Published launches use the WebGL 3D pages by default; clients can request the retained Classic 2D version.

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

`POST /v1/games/{slug}/launch` defaults to `mode=3d`; pass `?mode=classic` for the retained 2D route. This is a local development scaffold. Production still requires authentication, persistent database integration, signed launch URLs, a dedicated game origin, deployment and operational security.
