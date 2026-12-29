from datetime import datetime, timezone
from enum import Enum
from typing import Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os

class Status(str, Enum):
    published = "published"
    draft = "draft"
    review = "review"
    suspended = "suspended"

class Game(BaseModel):
    id: str
    slug: str
    title: str
    category: str
    description: str
    status: Status
    rights_verified: bool
    developer: str
    launch_path: Optional[str] = None
    classic_path: Optional[str] = None

# Original Playverse games only. Production catalog must come from PostgreSQL.
GAMES = [
    Game(id="pv-original-001", slug="neon-drift", title="Neon Drift",
         category="Arcade",
         description="Three-lane survival racer with energy cells, shields and rising speed.",
         status=Status.published, rights_verified=True, developer="Playverse Originals",
         launch_path="/games3d/neon-drift/index.html", classic_path="/games/neon-drift/index.html"),
    Game(id="pv-original-002", slug="rune-raiders", title="Rune Raiders",
         category="Action",
         description="Arena survival with auto-targeting attacks and level-up upgrades.",
         status=Status.published, rights_verified=True, developer="Playverse Originals",
         launch_path="/games3d/rune-raiders/index.html", classic_path="/games/rune-raiders/index.html"),
    Game(id="pv-original-003", slug="skybound-sprint", title="Skybound Sprint",
         category="Arcade",
         description="Rooftop endless runner with double-jump, slide and collectibles.",
         status=Status.published, rights_verified=True, developer="Playverse Originals",
         launch_path="/games3d/skybound-sprint/index.html", classic_path="/games/skybound-sprint/index.html"),
    Game(id="pv-original-004", slug="crystal-cascade", title="Crystal Cascade",
         category="Puzzle",
         description="Eight-by-eight match-3 puzzle with cascades and a score target.",
         status=Status.published, rights_verified=True, developer="Playverse Originals",
         launch_path="/games3d/crystal-cascade/index.html", classic_path="/games/crystal-cascade/index.html"),
    Game(id="pv-original-005", slug="hexfront-tactics", title="Hexfront Tactics",
         category="Tactics",
         description="Turn-based squad tactics with action points, cover, abilities and beacon control.",
         status=Status.published, rights_verified=True, developer="Playverse Originals",
         launch_path="/games3d/hexfront-tactics/index.html", classic_path="/games/hexfront-tactics/index.html"),
    Game(id="pv-original-006", slug="vault-of-echoes", title="Vault of Echoes",
         category="Dungeon",
         description="Three-floor turn-based dungeon roguelite with keys, traps, relics and enemy turns.",
         status=Status.published, rights_verified=True, developer="Playverse Originals",
         launch_path="/games3d/vault-of-echoes/index.html", classic_path="/games/vault-of-echoes/index.html"),
    Game(id="pv-original-007", slug="starhold-defense", title="Starhold Defense",
         category="Tower Defense",
         description="Ten-wave tower defense with pulse, frost and cannon towers, upgrades and commanders.",
         status=Status.published, rights_verified=True, developer="Playverse Originals",
         launch_path="/games3d/starhold-defense/index.html", classic_path="/games/starhold-defense/index.html"),
]

app = FastAPI(title="Playverse API", version="12.0.0",
              description="Catalog API foundation for seven Playverse Originals with real-time WebGL 3D launch paths with classic 2D compatibility.")
origins = os.getenv("PLAYVERSE_ALLOWED_ORIGINS", "http://localhost:8000").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True,
                   allow_methods=["GET", "POST"], allow_headers=["Authorization", "Content-Type"])

@app.get("/health")
def health():
    return {"ok": True, "service": "playverse-api",
            "time": datetime.now(timezone.utc).isoformat()}

@app.get("/v1/games")
def list_games(category: Optional[str] = None,
               q: Optional[str] = Query(default=None, max_length=80)):
    items = [g for g in GAMES if g.status == Status.published and g.rights_verified]
    if category:
        items = [g for g in items if g.category.lower() == category.lower()]
    if q:
        items = [g for g in items if q.lower() in (g.title + " " + g.description).lower()]
    return {"items": items, "count": len(items)}

@app.get("/v1/games/{slug}")
def get_game(slug: str):
    game = next((g for g in GAMES if g.slug == slug), None)
    if not game or game.status != Status.published or not game.rights_verified:
        raise HTTPException(status_code=404, detail="Game not found or not published")
    return game

@app.post("/v1/games/{slug}/launch")
def launch_game(slug: str, mode: str = Query(default="3d", pattern="^(3d|classic)$")):
    game = next((g for g in GAMES if g.slug == slug), None)
    if not game or game.status != Status.published or not game.rights_verified:
        raise HTTPException(status_code=404, detail="Game is not approved for launch")
    # Production: replace this local path with a short-lived URL/token on a
    # dedicated game origin. Never expose API secrets to iframe game code.
    path = game.launch_path if mode == "3d" else game.classic_path
    return {"slug": game.slug, "mode": mode, "launch_ready": True, "launch_path": path,
            "classic_path": game.classic_path, "message": "Local Playverse original-game launch path returned; production game origin is not configured."}
