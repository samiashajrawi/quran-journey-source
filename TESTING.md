# Testing Quran Journey

Requires Linux, Node.js 24 and pnpm 11.25.0. Install dependencies with `pnpm run install:ci`.

## Unit and integration tests

```sh
pnpm test                 # all Node tests
pnpm run test:unit        # pure review, passage and account rules
pnpm run test:integration # assignment workflows, games and media imports
pnpm run typecheck
```

These use Node's built-in test runner, an in-memory SQLite database where needed,
and the actual TypeScript modules. They cover review intervals (including leap
years/month-end), progression, unique approved-ayah credit, merging restrictions,
account normalization and password verification, game eligibility/scoring, coins,
authorization, independent student tasks and repeated approval protection.

## Automated end-to-end tests

```sh
pnpm exec playwright install --with-deps chromium
pnpm run test:e2e
pnpm run test:e2e:report
```

Playwright starts the actual app and uses its real HTTP routes and local D1
storage. There are no mocked application APIs or test-only auth endpoints.
The `api` project verifies access and preview permissions over HTTP. The desktop
and mobile Chromium projects cover English/Arabic student login, account-menu
links and Escape dismissal, logout, centered Trail navigation, game results and
free retries, future-due/overdue text submissions and parent approval/scheduling.
The mobile project emulates an iPhone-sized viewport in Chromium; it is not a
claim of testing the native Safari engine. Microphone/camera capture, external
YouTube playback, actual recitation availability and ChatGPT OAuth require
separate device/service checks and are not covered by this suite.

Each test resets only the `e2e-*` fixture accounts in **local** `.wrangler/state`.
Other local records are preserved. The seeder uses a placeholder D1 database ID,
passes `--local` explicitly and never uses production credentials. Fixture
passwords are public test values, not secrets. Do not use those accounts outside
local development. No test data is bundled into the running website.

`QJ_E2E=1` turns off the development-only mock ChatGPT identity, allowing tests to
exercise ordinary account login; it does not bypass authentication. The test
configuration rejects non-loopback URLs and does not reuse an unknown server.

For an already-running local fixture server reachable by the test process:

```sh
pnpm run test:e2e:seed
QJ_E2E_EXTERNAL_SERVER=1 QJ_E2E_BASE_URL=http://127.0.0.1:4173 pnpm run test:e2e
```

Use a stopped local server when initially setting up/resetting migrations. Never
point this suite at the hosted app. `pnpm run test:e2e:list` lists cases without
starting a browser. Traces and screenshots are retained for failures and ignored
by Git. `.github/workflows/tests.yml` runs the suites when this source is hosted
in GitHub Actions; adding the file does not connect this Site repository to GitHub.


## Verification for this change

- All 60 Node unit/integration tests passed (15 new focused unit tests plus the existing 45 checks).
- TypeScript checking passed; Playwright discovery found 18 cases: 4 HTTP and 14 browser cases across desktop and mobile.
- The local fixture seed completed successfully.
- Student sign-in dialogs were inspected in English and Arabic in the managed browser.
- Full end-to-end execution remains unverified in this environment. The HTTP-only attempt could not connect to the managed preview (`ECONNREFUSED 127.0.0.1:4173`); all four attempts stopped before reaching application assertions. Browser login/game/submission cases were not run. Run the full suite on the local/CI setup above before treating it as a passing regression gate.


## Coloring Studio coverage

The coloring update adds account-backed drafts in existing game sessions, a Stage 2
studio ticket, a validated palette and three vector scenes. Four new Node tests
exercise scene regions, input validation, cross-account protection, preview
restrictions, wallet charging, free resume and unchanged memorization credit.
All 64 Node checks and TypeScript checking pass for this update.

Four additional Playwright browser cases (two languages, desktop/mobile) cover
color, undo, save/reload, free resume, and printable canvas isolation. There are
22 discovered E2E cases in total; full automated browser execution is still
unverified here. A temporary local component preview was used to manually check
coloring, undo, scene switching and both blank/colored print content in English
and Arabic, then removed before publication. Physical printer output and the
complete authenticated browser save flow have not been tested here.


## Selected-child preview regression

Six new Node checks exercise the actual identity/data/account routes with an
in-memory database and the per-tab client selection helper. They verify exact
child selection without preview cookies, the saved student view mode, isolated
assignment lists, parent/teacher/anonymous ownership boundaries, read-only
submission/coin guards, switching between siblings, returning to the parent,
and disabled browser storage. All 70 Node checks pass.

Four new Playwright cases (English/Arabic × desktop/mobile) cover selecting a
child from My Family, refresh after deleting the preview cookie, and returning
to the parent. These cases are added but not executed here; the complete browser
suite remains unverified in this managed environment.


## Detailed artwork and per-artwork pricing

Three original stained-glass style vector scenes add 241, 210 and 141 separately
colorable regions. The original three scenes and saved paintings remain valid.
The palette now includes 68 swatches, a native custom picker, a validated hex
input and 100–300% zoom. Print uses the full vector scene independently of zoom.
Source geometry can be rebuilt with `scripts/art/build-coloring-scenes.py`;
its Python packages are development-only and are not required by the app.

Coloring does not use daily free quiz tickets. Starting an artwork costs 5 coins,
continuing an unlocked artwork costs zero, and restarting clears its painting
for a further 5 coins after confirmation. Atomic wallet checks, an expected
payload and purchase IDs protect purchases against overspending and duplicate
requests. Existing paintings from the earlier all-scenes studio ticket stay
unlocked. Node tests cover these rules, strict custom-color validation and
preservation of old artwork. Browser component checks cover custom colors,
zoom, Arabic labels, scene selection and restart confirmation cancellation.
Full authenticated E2E execution and physical printing remain unverified here.

## Ten additional artworks

The collection now has 16 scenes (13 detailed and 3 easy). Ten new original
vector compositions were generated with `scripts/art/add-coloring-scenes.py`:
butterfly meadow, bees, camel oasis, fig/olive grove, mountain river, sailboat,
peacock, lotus pond, waterfall and geometric blossom. The generator preserves
the original scene objects and region IDs. All ten render with closed regions,
and the existing 75 checks pass against the expanded collection. The gallery
scrolls to keep the drawing and palette accessible. Pricing is unchanged.

## Phone games and coin encouragement

Game cards, round controls, audio, puzzle tiles and ticket dialogs now fit narrow
phone layouts. Coloring uses a Colors & tools drawer on phones, with in-canvas
Undo and Save controls. The drawer closes after choosing a swatch.

The coin prompt calculates the actual entry cost, including free quiz tickets
and already-paid resumes, before opening a paid round. It explains that Quran
memorization/review work earns coins after parent/teacher approval and links to
Assignments. Coloring unlocks and restarts use the same prompt when funds are
low; any unsaved artwork is saved before navigating away.

All 76 Node checks pass. Four added browser cases use a depleted-wallet response
stub, while keeping local account login and assignment navigation real, and
assert that no paid start request is sent. Browser discovery now finds 30 cases;
the full authenticated suite remains unverified here. Temporary component
previews at 360px verified English/Arabic prompts and navigation callbacks,
coloring drawer opening, swatch selection, and no horizontal page overflow.
Those previews used fixture responses and were removed before publication.

## Responsive tour and layout audit (v88)

- Browser layout QA used the actual Journey, GuidedTour and AssignmentTimeline components with disposable, read-only fixture responses in a temporary local-only route. That route was removed before packaging. No production accounts or records were changed.
- Viewport widths: 320, 360, 390, 430, 768, 820, 1024, 1280 and 1440 CSS pixels. A classic browser scrollbar reduces the available content width further. English and Arabic primary parent/teacher/student pages were inspected: overview, assignments, timeline, family/students, teacher directory/profile, progress/rewards, help, games catalogue and the administrator overview. Classic, Star Trail and Quran Quest home views were also measured in both languages.
- Additional measured screens: Surah progress; create assignment with ayah range; in-person completion; add child; prior memorization; edit review schedule; account popover/settings; submission review/duplicate; notifications; admin users/media; welcome, sign-in, registration and recovery forms. Shared forms were checked in English; Arabic progress, prior memorization, assignment creation and account controls were checked separately.
- Final checked layouts had document scrollWidth no larger than clientWidth (1px tolerance). Progress tables, tab bars and the phone calendar reflow instead of requiring sideways scrolling. Coloring intentionally retains horizontal canvas panning when the user zooms in.
- Short-screen tour QA included 320×568, 390×667 and 820×390; Arabic teacher and English teacher tours were traversed step by step. Compact/expanded copy and Next/Back controls were inspected. Resolved: oversized bubbles, column-stacked tour buttons, student Classic table minimum width, mobile calendar minimum width, avatar stacking above dialog close controls, and full-width desktop dialogs.
- Unit coverage adds placement tests for edge/center targets across common widths and short/tall heights, including missing/large spotlight targets. Existing 76 checks plus the two placement tests pass (78 total).
- Added responsive.spec.ts for future real-local-API E2E regression across three roles, two languages and nine widths. E2E discovery was checked; the full Playwright suite was not executed in this environment. Browser QA was Chromium viewport/component testing, not physical iOS Safari/Android device certification or verification of every possible production data state.
