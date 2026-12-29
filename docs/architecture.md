# Playverse — Target Architecture

## Product principles
1. Browser-first: games launch in-page with no mandatory download.
2. Rights-first: a game cannot be published without a verified rights record.
3. Isolated execution: third-party games run on a dedicated game origin, separate from the main app and account APIs.
4. Progressive delivery: start with a static discovery/player shell; add services behind stable APIs.
5. Mobile-ready: responsive catalog and game player; touch controls are supported where the game provides them.

## System topology

```text
Players / Developers / Admins
          |
     CDN + WAF
          |
  Web App (React/TypeScript)
          |
      API Gateway
          |
  FastAPI service layer
    |       |       |
 Catalog  Identity  Publishing
    |       |       |
 PostgreSQL / Supabase Auth
          |
 Game metadata + license registry
          |
 Object storage (R2) + CDN
          |
 Dedicated game origin / sandboxed player
```

## Recommended stack
- Web: React + TypeScript + Vite (the v1 preview is framework-free HTML/CSS/JS for portability).
- API: Python FastAPI.
- Database/Auth: PostgreSQL + Supabase Auth; enforce row-level security for user-owned data.
- Game delivery: Cloudflare R2 behind a custom domain/CDN.
- Game runtimes: HTML5 Canvas/WebGL; Phaser is a strong default for 2D; Unity WebGL and other runtimes can be onboarded selectively after performance testing.
- Observability: structured logs, error tracking, privacy-conscious analytics and uptime monitoring.
- CI/CD: GitHub Actions with lint, tests, dependency scanning and deploy previews.

## Core services
### 1. Catalog
- Search, category, tags, featured collections, trending and new releases.
- Pagination and caching.
- Metadata: title, slug, description, thumbnail, orientation, input types, age rating, supported devices, languages, developer and release status.

### 2. Game delivery
- Each game receives an immutable version and a dedicated storage prefix.
- Use a separate origin such as `games.playverse.example` from the main app origin.
- Launch in a restrictive iframe. Grant only the browser capabilities the game needs. Avoid combining `allow-scripts` and `allow-same-origin` for same-origin untrusted content; isolate games on a different origin and review each permission.
- Never expose session tokens or privileged API credentials to embedded game code.
- Use short-lived, scoped launch tokens if a game needs server-side services.

### 3. Rights and publishing
A game must have a rights record before it can move from `review` to `published`.
Required evidence/fields:
- Rights holder and developer identity
- Signed agreement / proof of authority
- Rights granted: hosting, distribution, display, adaptation/localization if applicable, advertising/monetization
- Territories, term, renewal and termination
- Revenue share / payment terms
- Trademark, artwork, music, font and third-party asset clearance
- Attribution requirements
- Takedown contact and process
- Version/hash and approved build
- Age rating, content declarations and moderation review

### 4. Player identity
- Guest play first.
- Optional account for favorites, recent games, achievements and cloud saves.
- OAuth/email sign-in; secure sessions; account deletion/export workflows.
- Do not require accounts for basic browsing or casual play.

### 5. Developer portal
- Developer registration and verification
- Upload build + metadata
- License/rights submission
- Automated file scanning and malware checks
- Technical review (performance, mobile, controls, network calls, storage)
- Human moderation and approval
- Version history, analytics and revenue reporting

### 6. Admin console
- Game review queue
- Rights status and expiry alerts
- Catalog merchandising
- Reports/takedowns
- User and developer support
- Audit log for every privileged action

## Suggested database entities
- users, profiles, roles
- developers, developer_members
- games, game_versions, game_assets
- categories, tags, game_categories
- license_records, license_documents, rights_grants
- review_checks, moderation_reports
- favorites, recent_plays, game_sessions
- achievements, user_achievements
- analytics_events, payouts, revenue_statements
- admin_audit_log

## API outline
- `GET /v1/games` — browse/search/filter
- `GET /v1/games/{slug}` — details
- `POST /v1/games/{id}/launch` — validate publication and return safe launch URL/token
- `GET/POST /v1/me/favorites` — user favorites
- `GET /v1/me/recent` — recent play history
- `POST /v1/developer/games` — create draft
- `POST /v1/developer/games/{id}/versions` — upload version
- `POST /v1/developer/games/{id}/submit` — submit for review
- `POST /v1/admin/games/{id}/approve` — privileged approval
- `POST /v1/admin/games/{id}/publish` — publish only if rights + safety + technical checks pass

## Security and reliability baseline
- Separate app, API and game origins.
- Restrictive iframe sandbox and Permissions Policy.
- CSP, HSTS, secure cookies, CSRF protection where applicable, rate limits and bot controls.
- Validate and scan every uploaded archive; unpack in an isolated worker; reject path traversal, executable server files and unexpected file types.
- Signed upload URLs; object versioning; immutable releases; rollback.
- Backups, database migrations, monitoring, incident response and takedown workflow.
- Privacy by design: collect only necessary analytics; age-appropriate design and regional compliance review before launch.

## Delivery roadmap
- Phase 1 — v1 preview: discovery UI, search, categories, featured slots, playable original demo.
- Phase 2 — production foundation: React app, API, database, admin login, catalog management.
- Phase 3 — licensing operations: developer onboarding, rights registry, review and publishing gates.
- Phase 4 — player accounts: favorites, history, achievements, cloud saves.
- Phase 5 — monetization: ad placements or revenue share only after contractual, privacy and regional review.
- Phase 6 — scale: recommendations, localization, multiplayer integrations, developer analytics.
