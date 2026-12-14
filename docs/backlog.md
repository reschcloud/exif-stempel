# Backlog

Open points and ideas. Done items are removed (the release notes record them); decisions
go into an ADR.

## Next

- [ ] **English UI and language switch.** STANDARD.md section 9 and DESIGN.md section 8
  ask for German and English with the browser language as default. All strings in
  `index.html` are currently German; add two dictionaries, a setting, and set
  `document.documentElement.lang` accordingly. Record the result in ADR 0005 (remove the
  deviation).
- [ ] **Theme switch Auto / Light / Dark.** DESIGN.md section 4 asks for the three options
  and `localStorage["exif-stempel.theme"]`, applied as `data-theme` before the first
  paint. The CSS already understands `data-theme`; only the setting and the early script
  are missing (ADR 0005 deviation).
- [ ] **Code comments in English.** STANDARD.md section 9 asks for English code comments;
  the comments in `index.html` and the UI-facing strings are German. Translate the code
  comments (not the UI) in one pass.
- [ ] **Automated tests.** CI currently runs `scripts/verify.sh` (syntax, no external
  resources, version format) plus `reuse lint`, `shellcheck` and gitleaks. There is no test
  for `FIELDS` formatting, `render()` output or the ZIP export. Add a browser test
  (Playwright) with a small fixture JPEG before the next feature change.
- [ ] **Repository on GitHub and first release.** Add the `origin` remote, run
  `./scripts/github-settings.sh` (Dependabot alerts, security updates, secret scanning,
  push protection) and create `docs/release-notes/v1.0.0.md`; until the first release
  exists, the update check gets a 404 and stays silent.
- [ ] **Decide on a hosting URL.** The README documents download and local open only. If
  the app is also hosted (e.g. `exif-stempel.resch.cloud`), add the URL to the Quickstart
  and to the link in the update hint.
- [ ] **`claude.use('downloads')` in `saveFile()`** is only available in the Claude
  artifact preview. It is guarded and falls back to an anchor download, but it is dead
  code outside that environment. Remove it or move it behind an explicit feature check and
  document why it stays.
- [ ] **Accessible names for form controls.** The visible captions are `<span>`/`<legend>`
  text, not `<label for>`; the accessibility snapshot shows the `select` elements with an
  empty name. Use `<label for=…>` or `aria-label` for `#style`, `#sep` and the segmented
  buttons.
- [ ] **Favicon.** Opening the app logs a 404 for `/favicon.ico`. Add an inline SVG
  favicon (`<link rel="icon" href="data:image/svg+xml,…">`) or document that it is
  intentional.

## Later

- [ ] **Minimum browser requirements.** The app uses `structuredClone`, `<dialog>`,
  `canvas.toBlob`, `AbortController` and `localStorage`. Name the minimum browser versions
  in the README instead of "aktueller Browser".
- [ ] **Memory with many photos.** Preview canvases keep up to 1000 px per photo and the
  decoded originals stay in memory. Add a photo limit or release previews that are far
  offscreen; test with 30–50 photos on a phone.
- [ ] **iOS detection.** `navigator.platform` is deprecated; use feature detection or
  `navigator.userAgentData` to pick `MAX_PX`, and re-check the 16.5 MP limit on current
  iOS.
- [ ] **Update check details.** GitHub's API is third-party and CORS/rate-limit dependent
  (documented in ADR 0004). Consider a cache-busting retry once per day and a clearer
  offline message only for the manual "Jetzt prüfen" action.
- [ ] **Local settings versioning.** `localStorage["exif-stempel-v1"]` has no migration;
  when a setting changes shape, decide how old values are discarded safely.
- [ ] **Screenshot maintenance.** `docs/screenshots/main.png` was made with a synthetic
  example photo; refresh it when the layout changes.

## Ideas, not decided

- Optional before/after comparison in the lightbox.
- More presets (film stocks) with matching default fields.
- Preserve or write real EXIF/IPTC metadata into the export; this needs an encoder and
  contradicts the note under the drop zone, so it needs an ADR.
- PWA install and offline start; conflicts with the single-file decision in ADR 0003.
