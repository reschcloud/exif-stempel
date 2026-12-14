# Backlog

Open points and ideas. Done items are removed (the release notes record them); decisions
go into an ADR.

## Next

- [ ] **First release v1.0.0.** `reschcloud/exif-stempel` does not exist yet and `gh` is
  not signed in on this machine. Create the repository, add `origin`, push `main`, run
  `./scripts/github-settings.sh` (Dependabot alerts, security updates, secret scanning,
  push protection), then `./scripts/release.sh 1.0.0`. The release notes are ready in
  `docs/release-notes/v1.0.0.md`; until the release exists, the update check gets a 404 and
  stays silent.
- [ ] **Decide on a hosting URL.** The README documents download and local open only. If
  the app is also hosted (e.g. `exif-stempel.resch.cloud`), add the URL to the Quickstart
  and to the link in the update hint.
- [ ] **`claude.use('downloads')` in `saveFile()`** is only available in the Claude
  artifact preview. It is guarded and falls back to an anchor download, but it is dead
  code outside that environment. Remove it or move it behind an explicit feature check and
  document why it stays.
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
  offline message only for the manual "Jetzt prüfen"/"Check now" action.
- [ ] **Local settings versioning.** `localStorage["exif-stempel-v1"]` has no migration;
  when a setting changes shape, decide how old values are discarded safely.
- [ ] **Older saved language and theme values.** The early theme script and the app read
  the values as JSON, like `writePref` writes them. If a future format changes, ignore
  invalid values without breaking the first paint.
- [ ] **Settings as a closed sheet on phones.** The settings panel is always visible (on
  phones after the drop area). If the calm-main-view rule is more important than direct
  access, wrap it in a collapsible "Einstellungen" section that is closed by default on
  phones and open on desktop (ADR 0005 deviation).
- [ ] **Screenshot maintenance.** `docs/screenshots/main.png` uses a synthetic example
  photo and the current UI; refresh it when the layout changes.

## Ideas, not decided

- Optional before/after comparison in the lightbox.
- More presets (film stocks) with matching default fields.
- Preserve or write real EXIF/IPTC metadata into the export; this needs an encoder and
  contradicts the note under the drop zone, so it needs an ADR.
- PWA install and offline start; conflicts with the single-file decision in ADR 0003.
