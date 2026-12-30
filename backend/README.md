# Playverse API — v12.3 development foundation

FastAPI catalog and launch-path API for the seven Playverse Originals. **Classic 2D is the default launch mode**; 3D is explicitly opt-in with `?mode=3d`.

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
- `POST /v1/games/{slug}/launch` — defaults to Classic 2D
- `POST /v1/games/{slug}/launch?mode=3d` — optional WebGL 3D

The launch endpoint returns local paths for this development build. Production still requires authentication, persistent database integration, signed launch URLs, a dedicated game origin, admin roles, tests and deployment. The GitHub Pages website is static and does not call this scaffold unless separately configured.
