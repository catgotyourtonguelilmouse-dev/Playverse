"""Check API launch defaults and per-mode paths without a running server."""
from pathlib import Path
import inspect
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from app.main import GAMES, app, launch_game  # noqa: E402

assert app.version == "12.3.0", app.version
parameter = inspect.signature(launch_game).parameters["mode"]
assert getattr(parameter.default, "default", None) == "classic", parameter.default
assert len(GAMES) == 7, len(GAMES)
for game in GAMES:
    classic = launch_game(game.slug, mode="classic")
    three_d = launch_game(game.slug, mode="3d")
    assert classic["mode"] == "classic"
    assert classic["launch_path"] == game.classic_path
    assert classic["launch_path"].startswith("/games/")
    assert three_d["mode"] == "3d"
    assert three_d["launch_path"] == game.launch_path
    assert three_d["launch_path"].startswith("/games3d/")
print("PASS API launch defaults: Classic 2D for all seven games; optional 3D paths remain available.")
