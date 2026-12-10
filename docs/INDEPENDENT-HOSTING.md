# Independent hosting: dependencies and migration work

This is a source export, not a port. All existing application code is included, unchanged. The live host, database contents, uploaded files, runtime secrets and managed sign-in service are not included. No deployment was performed.

## Dependency map

| Dependency | Source locations | Independent-hosting action |
|---|---|---|
| Vinext/Vite | `vite.config.ts`, `worker/index.ts`, `next.config.ts`, package lock | Keep this Worker-compatible runtime initially. `next` imports do not mean this is a drop-in standard Next.js deployment. Migrating to regular Next.js requires a separate runtime/build review. |
| Cloudflare Workers | `cloudflare:workers`, Worker handler | Closest target is your own Cloudflare account. A Node server needs replacements for Worker environment access and execution context. |
| D1 SQLite | `lib/server.ts`, `lib/game-store.ts`, `db/`, migrations | Provision your own D1 database named/bound as `DB`. Other databases need an adapter for prepare/bind/first/all/run/batch, JSON SQL and atomic balance operations. Do not weaken transaction semantics. |
| R2 uploads | `app/api/files/route.ts`, `BUCKET` binding | Provision your own R2 bucket; another provider needs equivalents for object reads/writes/deletes and metadata. Do not make student uploads public. |
| Sites project configuration | `.openai/hosting.json`, Sites Vite plugin | Retain as provenance for the original platform only. Independent production builds need their own Worker name, compatibility date, D1 ID, R2 bucket and deployment configuration. Do not reuse a Sites project ID as a Cloudflare account ID. |
| ChatGPT sign-in | `app/chatgpt-auth.ts`, `/signin-with-chatgpt`, `/callback` | Reserved endpoints are implemented by the platform, not this source. Replace with a server-validated identity provider or disable this option off-platform. Existing local username/password routes are included. |
| Trusted identity headers | `getChatGPTUser`, `oai-authenticated-user-*` | **Critical:** these headers are trusted only behind Sites dispatch. Off-platform, remove/ignore visitor-supplied values at the boundary and authenticate identity through your own trusted mechanism. Do not publicly expose the unmodified header-based flow. |
| Owner admin | `adultIdentity`, `ADMIN_EMAIL`, `/api/admin` | Owner status requires trusted ChatGPT identity + configured email. An email variable alone does not grant an ordinary local account owner status. Replace with a secure owner bootstrap and server-side role checks; keep delegated-admin and parent/teacher authorization protections. |
| Local mock auth | `sites({mockAuth:...})`, Sites Vite plugin | Development only. Never enable it or accept its synthetic identity in production. |
| Connector context | `lib/connector-*`, `lib/connectors.ts`, preview scripts, Worker wrapper | Included starter infrastructure. If retaining features requiring connected apps, provide equivalent server integration. Otherwise remove unused connector build/runtime wiring in the independent branch after checking imports. |
| Browser media | voice/video recorders, file endpoints | Serve HTTPS, test microphone/camera permissions and mobile codecs, apply storage limits and private authorization. Do not relax secure cookie flags for production. |
| External resources | YouTube embeds, EveryAyah audio, Google-font CSS imports | These remain external URLs. Review availability, consent/privacy and licensing. Video/media bodies are not bundled. |
| Review/notifications | `lib/core.ts`, `lib/notifications.ts`, APIs | Review creation follows app approval logic; notifications are polled while the app is open. This export does not add an email/SMS provider, push delivery or a background scheduler. |

## Closest deployment path: your own Cloudflare account

1. Work in a new private Git repository; retain this export as a baseline.
2. Create a new Cloudflare Worker project, D1 database and private R2 bucket in your account. Keep credentials outside the repository.
3. Create an independent Vite configuration preserving `vinext()` and `cloudflare()` plus `worker/index.ts`. Remove Sites/connector preview plugins when replacing their functionality. In `cloudflare({config: ...})`, specify your own Worker name, compatibility date, `nodejs_compat`, `DB` database ID/name and `BUCKET` bucket name. The original placeholder ID is for local simulation only.
4. Replace the identity boundary and owner-admin bootstrap above **before** exposing it publicly. Keep username/password password hashing, session expiration, reset-code verification, parent ownership and teacher links intact.
5. Build with `vinext build`. Inspect the generated `dist/server/wrangler.json`. Verify it refers only to your new account’s resources, and includes the built client assets.
6. Apply the SQL files in order to the NEW remote database using Wrangler's D1 tools. Use a proper migration ledger; never run the export's local helper with remote flags. No production content is transferred by these migrations.
7. Set `ADMIN_EMAIL`/identity-provider settings as Worker secrets or appropriate runtime variables in your own account. Use a trusted verified identity for the owner. Do not commit API tokens or `.dev.vars`.
8. Deploy the built Worker with Wrangler using the reviewed generated configuration. This is a separate explicit action; nothing in the ZIP auto-deploys.
9. Test in an isolated staging environment with synthetic users first. Verify unauthorized requests cannot read other students’ assignments/files or grant admin rights. Verify retries cannot double-charge coins, duplicate approvals cannot double-award credit, and merged review schedules remain independent per student.
10. Only after staging passes should you plan any separately authorized data migration/cutover. Keep backups and a rollback plan. Existing Sites sessions and identity IDs are not automatically portable.

These steps identify required work; they are not a tested production deployment recipe for your account. The new host needs an implementation and security review before launch, particularly because children’s recordings are involved.

## Other servers

A general VPS/Render/Railway-style Node process cannot simply execute this Worker entrypoint unchanged. Replace D1/R2/Cloudflare runtime imports, configure a compatible HTTP server and adapt authentication. PostgreSQL also requires rewriting SQLite JSON SQL and migrations. Exporting the complete source does not by itself remove these dependencies.

## Accounts and recovery

- Built-in adult credentials, child credentials, role checks, teacher verification, previews, login throttling and admin-assisted reset logic are included.
- Stored email is account contact information. The app does not include an outbound recovery-email service.
- Do not bootstrap ownership from a client request, self-reported email or a query parameter.
- Plan migration of Sites-created identities separately; do not assume the same email proves ownership of an old student record.

## API inventory

| Route | Responsibility |
|---|---|
| `/api/account` | Adult registration/login, credentials, contact email, preview switching, reset codes and logout |
| `/api/student` | Student sign-in/logout |
| `/api/data` | Authorized user data; family/teacher profiles; assignments, submissions, approvals, Surah progress, merges and review scheduling |
| `/api/files` | Authorized media/certificate upload, metadata and retrieval |
| `/api/games` | Wallet, game sessions, quiz answers and coloring purchases/saves |
| `/api/notifications` | Role-scoped notification list/read state |
| `/api/admin` | Authorized user administration, delegated roles and recovery assistance |
| `/api/surah-media` | Curated Surah video resources |

Read the route implementations for exact action schemas; there is no separately deployed API server hidden from this export.
