# Playverse API — v11 development foundation

FastAPI catalog scaffold retained from the V9 project. The V11 update is focused on the client-side shared game runtime and does not claim a production backend deployment.

## Run locally
```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Production authentication, PostgreSQL, signed game-launch URLs, object storage and deployment remain separate tasks.
