# Assets, reference data and licenses

- `public/trails/*.webp`, `public/games/island-banner.webp`, icons and SVG scenery are bundled source assets.
- `lib/data/coloring-detailed.json` and the coloring source contain interactive vector regions. `scripts/art/` contains generation scripts; these are developer tools (Python, shapely/svgpathtools), not production dependencies. Their output is already committed.
- `lib/data/quran-uthmani.txt` retains the Tanzil source notice and attribution; `lib/data/README.md` describes the exact dataset. Preserve the original text, attribution and license requirements. The indexed JSON and game data are included.
- `lib/*playlist.json` contains public resource metadata and video links. No YouTube video files are included. Embedding remains subject to the platform and content owners’ conditions.
- EveryAyah recitation audio and external font URLs remain network resources; their files are not downloaded into this ZIP.
- `vendor/` and `scripts/vite/sites-vite-plugin.LICENSE` retain vendor notices. Dependency packages are installed from the lockfile, not bundled as node_modules.
- No new blanket LICENSE file is added: this export does not assert that you own third-party dependencies, Quran datasets or linked content.
