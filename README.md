# Quran Journey — complete source export

Bilingual Arabic/English Quran learning platform for parents, certified teachers and students. Includes assignments, recordings, approval and spaced review, Surah progress, calendar, administration, avatars, stages, coins, games and SVG coloring/printing.

This is an export of live source version **88**, commit `b76d98b56ff57a6bdf5694aeaaf1050fa26ecc41`. It does not change or redeploy the live application. See `EXPORT-MANIFEST.json` for source hashes and export-only changes.

## Stack and folders

- React 19, TypeScript, Vinext/Vite (Next-compatible app routes).
- Cloudflare Workers backend, D1 SQLite/Drizzle database, R2 uploads.
- `app/`: UI, inline English/Arabic translations and API routes.
- `lib/`: authorization, passwords, review rules, games, Quran text and artwork.
- `db/`, `drizzle/`: schema and all five migrations, with schema snapshots.
- `public/`: original images, logos, trail backgrounds, manifest and service worker.
- `tests/`: Node unit/integration tests and Playwright E2E tests.
- `scripts/`: original runtime/build tooling and coloring artwork generators.

## Local installation (Mac, Windows or Linux)

Use Node.js **24 LTS** (source declares minimum 22.13.0) and the pinned **pnpm 11.25.0**. Git is optional until you create your own repository.

```sh
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm run build
node scripts/local-migrate.mjs
pnpm run dev
```

Open the loopback URL printed by the dev server (normally `http://localhost:5173`). Use that same hostname consistently for cookies. The migration command initializes a **new local database only**; it records applied migrations and does not load production data. Do not point development at production storage.

Do not use plain `npm install`/`npm ci`: this export has a pnpm lockfile. The original `install:ci` script targets the managed Linux environment; use the pnpm command above on your Mac. No Sites plugin installation is required for these portable commands.

### Configuration

`.env.example` documents the variables; it is a template, not automatically loaded server configuration. For local Cloudflare runtime variables create an ignored `.dev.vars` in the project root. `DB` and `BUCKET` are bindings configured in `vite.config.ts`; they are not connection-string environment variables. Do not put secrets in browser-exposed `VITE_*` variables.

Parent/teacher registration and username/password login work through `/api/account`; parents create child logins through `/api/data`, and students log in through `/api/student`. A fresh database has **no users or administrator**. You create your own accounts. Local mock ChatGPT sign-in is available at `/signin-with-chatgpt?return_to=/` and uses a synthetic development identity only. See the original starter README for details. To exercise owner administration locally, set `ADMIN_EMAIL` in `.dev.vars` to that synthetic identity’s email (`seedy@sites.test`), use the local mock sign-in, and create its parent/teacher profile. Restart dev after changing `.dev.vars`. This is strictly a local development mechanism, not a standalone production admin solution.

### Checks

```sh
pnpm test
pnpm run typecheck
pnpm run test:e2e:list
pnpm exec playwright install chromium
```

Before running `pnpm run test:e2e`, set `QJ_E2E_PASSWORD` in your shell to a fresh disposable password of at least eight characters. On macOS/Linux, for example:

```sh
export QJ_E2E_PASSWORD="$(openssl rand -hex 18)"
pnpm run test:e2e
```

On PowerShell set `$env:QJ_E2E_PASSWORD` to your own disposable test value. Tests create synthetic `e2e-*` users in **local storage only**. Never run test seeders against live data. Generated test credentials, password hashes and database files stay ignored. See `TESTING.md` for previous checks and known limits. This export was archive/schema-validated; a fresh dependency install, full build and physical-device E2E run were not performed during export.

## Database and files

`node scripts/local-migrate.mjs` uses the built Wrangler configuration, applies pending SQL files lexically, and tracks them in a local `__qj_export_migrations` table. Run the build first. The helper is intended for a **fresh export-only local database**. Do not use it against an existing database initialized by another migration runner without reconciling migration history.

Raw SQL: `drizzle/0000_*.sql` through `0004_*.sql`. They create the full schema and public reference-data tables; actual playlist resources are initialized by application import code. No production users, submissions, recordings, sessions, passwords, reset codes or database dumps are included. D1 migration history and R2 blobs are not source code. Exporting real data later requires a separate authorized migration with backups.

For the built local Worker run `pnpm start`; it shares `.wrangler/state` with dev. Neither build nor start publishes anything.

## Your private GitHub repository

Create an empty **private** repository on GitHub, then run from this folder:

```sh
git init
git add .
git commit -m "Import Quran Journey source"
git branch -M main
git remote add origin YOUR_PRIVATE_GITHUB_REPOSITORY_URL
git push -u origin main
```

The ZIP includes no `.git` directory, remote credentials or history. Review staged files before pushing. `.env.example` is intentionally tracked; real `.env`, `.dev.vars`, runtime databases and uploads must remain ignored.

## Independent hosting

Read **`docs/INDEPENDENT-HOSTING.md` before any public deployment**. The source is complete, but Sites’ hosted identity and owner-admin bootstrap are external platform services and do not transfer with a ZIP. Cloudflare Workers + D1 + R2 is the closest deployment target. An arbitrary Node VPS requires storage/runtime adapters as well as authentication changes.

This package contains configuration and migration instructions, **not a completed independent-hosting conversion**. Keep the existing live service running until a separately deployed environment has passed authorization, account recovery, uploads, scheduled review and game-wallet tests.

## Assets and licensing

Retain vendored license files and Quran text attribution (`lib/data/README.md`, the notice in `quran-uthmani.txt`). Public video links remain external embeds; no YouTube videos or children’s recordings were downloaded. Generated artwork and UI assets are included. No blanket license is granted for third-party assets or dependencies; review their terms before redistribution. See `docs/ASSETS-AND-LICENSES.md`.
