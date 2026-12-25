# Cube Game - notes for Claude

A just-for-fun interactive site: spinning cubes drawn entirely from special characters that the player can fling around. Made by the owner as a playful way to test Claude; keep the tone fun and the code clean.

- **Live:** https://cube-game-jh0e.onrender.com (Render free tier, sleeps after ~15 min idle, wake-up takes up to a minute)
- **Repo:** git@github.com:orancs11/Interactive_Cube_Game.git (public, branch `main`)
- **Original idea:** `~/Cube_Game_Idea` (the owner's spec; the theme and concept are settled, do not change them)

## Stack
Spring Boot 4.0.0 (Java 21 target, JDK 25 installed), Maven 3.9, React 19 + Vite 8, Vitest 5, Node 22. No database.

## Commands
```
mvn spring-boot:run            # builds the React app (npm) then serves everything on :8080
mvn -DskipFrontend=true ...    # skip the npm step for backend-only work
mvn test                       # Java tests (also builds the frontend)
cd frontend && npm test        # engine unit tests
cd frontend && npm run dev     # hot reload; proxies /api to :8080 (backend must be running)
```
`npm run build` writes into `src/main/resources/static/` (**generated and gitignored, never commit it**; Vite empties that folder).

## Architecture (keep this separation)
| Layer | Where | Owns |
|---|---|---|
| Spring backend | `src/main/java/com/example/cubegame/` | Rules (`config/GameProperties`, `cubegame.*` properties), cube layout (`layout/`), game modes (`mode/GameMode`), REST API (`api/`) |
| Engine (plain JS, **no React**) | `frontend/src/engine/` | Character-grid rendering, cube geometry/spin, physics, collisions, debris, audio, pixel title |
| React UI | `frontend/src/ui/` | Screens, game flow (gate > ask > build > play), input, backend calls (`frontend/src/api/gameApi.js`) |

- React touches the engine only through `engine/index.js` (`GameEngine`: `resize`, `start`, `reset`, `push`, events `stats`/`built`/`collision`/`destroyed`).
- Physics runs in the browser (60 fps); the backend never simulates.
- API: `GET /api/config`, `POST /api/layout {count, mode, width, height}`. Errors are RFC 7807 problem bodies whose `detail` is shown to the player.
- Modes: **COLLISION** (max 12 cubes, hits dent/break/destroy) and **SAFE** (max 6, cubes just bounce, restitution `safeRestitution`). Limits: `cubegame.max-cubes`, `cubegame.safe-mode-max-cubes`.
- Adding a physics/config value touches: `GameProperties.Physics` -> `api/dto/PhysicsSettings` -> `GameConfigService` -> the `new GameProperties(...)` calls in `LayoutServiceTest` and `GameControllerTest` -> `frontend/test/helpers.js` (`PHYSICS`).

## Deployment
- Render free web service from `render.yaml`; Docker build from `Dockerfile` (node build -> maven jar -> JRE image). Pushing to `main` auto-deploys. Health check: `/api/config`.
- GitHub Actions (`.github/workflows/ci.yml`) runs `mvn verify` and `npm test` on push/PR.
- The Dockerfile has not been built locally (docker needs a group permission here; Podman needs fully qualified image names, already used). Render's build works.
- Ideas not done yet: free uptime pinger to avoid sleeping, custom domain.

## Git
- Repo-local identity: `orancs11` + GitHub noreply address (keeps the real email private; never put the owner's real email in files or commits).
- Push uses SSH key `~/.ssh/id_ed25519_github` (see `~/.ssh/config`).
- Commits end with the `Co-Authored-By` trailer given in the session.

## Gotchas learned the hard way
- `mvn spring-boot:stop` does not stop a `spring-boot:run`; kill the java process instead. Do NOT use `pkill -f`/`pgrep -f` with a pattern that also appears in your own command line: it kills your shell (use a `[x]` bracket pattern or a saved PID file).
- Frontend API client (`gameApi.js`) must forward every field (the SAFE mode was once silently dropped). There is a test for it.
- Engine tests: do not `vi.spyOn(Math, 'random')` (records millions of calls and runs out of memory); assign a seeded function and restore it. Mock `performance.now` with `vi.spyOn`, never replace `performance`.
- Browser checks without a GUI: headless Firefox with its own profile (`firefox --headless --no-remote --profile <dir> --screenshot out.png --window-size=1280,800 <url>`, the user's normal Firefox is already running). Screenshots fire at page load, so use a wrapper page with a deliberately slow `<img>` to delay `load` while scripted events drive the game in an iframe.
- Speech/sound need a user gesture, which is why the first screen waits for a click or key.

## Owner preferences
- Low budget, does not know Docker/Kubernetes: keep hosting simple and cheap, explain steps plainly.
- Wants modular, reusable code: many small single-purpose files/classes over big ones; Java and JS/React clearly separated.
- Prefers to be told what a step does before big or outward-facing actions (pushing, deploying).
