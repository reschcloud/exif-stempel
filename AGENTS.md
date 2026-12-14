# AGENTS.md

Instructions for coding agents working on EXIF-Stempel. This file is the single source of
truth; `CLAUDE.md` only points here. Keep it current: when a command, an invariant or a
convention changes, change it here in the same commit.

Follows the reschcloud project standard 1.0
(<https://github.com/reschcloud/project-template/blob/main/STANDARD.md>).

## Overview

EXIF-Stempel is a browser-only tool: it writes a photo's EXIF data (camera, lens, exposure,
date, optionally GPS) as readable text into the image. It is shipped as one static
`index.html`; photos stay in the browser and are never uploaded.

Stack: plain HTML, CSS and JavaScript, no build step, no framework, no server. exifr 7.1.3
and JSZip 3.10.1 are embedded in `index.html` (MIT, see `THIRD_PARTY_NOTICES.md`).
Playwright is a development-only dependency for the browser tests.

## Commands

```sh
# setup: no build; Node is needed for the tests and the static checks
git clone https://github.com/reschcloud/exif-stempel.git
cd exif-stempel
npm ci

# verify: run all of these before finishing a change
./scripts/verify.sh
npm test
reuse lint
shellcheck -s sh -S warning scripts/*.sh   # when shellcheck is installed

# run locally
python3 -m http.server 8000   # then open http://127.0.0.1:8000

# first browser-test run only: install Chromium for Playwright
npx playwright install --with-deps chromium

# icons: after adding one to scripts/mdi-icons.js
node scripts/mdi-icons.js --write

# release (see "Release")
./scripts/release.sh X.Y.Z

# GitHub settings: Dependabot alerts and security updates, secret scanning and push
# protection must be on (--check to verify)
./scripts/github-settings.sh
```

## Architecture

`index.html` is the whole app and the only release artifact.

- `<head>`: the shared design tokens from DESIGN.md as CSS custom properties, one 15 px
  system-font text size, light/dark via `data-theme` (resolved by the head script), all
  CSS inline. The MDI sprite (`scripts/mdi-icons.js`) sits at the start of `<body>`.
- Two embedded vendor bundles in their own `<script>` blocks: exifr (reads EXIF from the
  selected file) and JSZip (packs the exports). Keep their license comments.
- The app script at the end: `I18N` (German and English dictionaries), settings
  (`localStorage`, key `exif-stempel-v1`), `FIELDS` (which EXIF value becomes which text),
  `render()` (draws the caption on a canvas), preview/export, lightbox, ZIP download and
  the update check.
- Language is `exif-stempel.lang` (`auto`/`de`/`en`, auto follows `navigator.language`);
  theme is `exif-stempel.theme` (`auto`/`light`/`dark`). The head script resolves the
  theme before the first paint; the app re-applies it and listens for system changes.
- Data flow: `File` → `exifr.parse` → item with EXIF → preview canvas scaled to 1000 px →
  `render()` on the full-resolution image at export → canvas `toBlob('image/jpeg')` →
  download or ZIP.
- Update check (project standard, section 4) runs in the page, caches in `localStorage`
  and only talks to `api.github.com`. It never installs anything.
- `release.yml` copies `index.html` and the license files to `dist/`; there is no build.

## Invariants and pitfalls

- **One self-contained file.** No external scripts, styles, fonts, images, icon fonts or
  CDNs; the browser loads only `index.html` and `api.github.com` for the update check.
  `scripts/verify.sh` fails on external references.
- **Photos never leave the browser.** No upload, no analytics, no cookies, no third-party
  requests beyond the update check. Keep it that way (project standard, section 11).
- **`APP_VERSION`** is a plain `'X.Y.Z'` literal; `scripts/release.sh` and `release.yml`
  read it with `grep`/`sed`. Keep the exact shape `const APP_VERSION = 'X.Y.Z';`.
- **Vendored code:** when bumping exifr or JSZip, replace the whole bundle including its
  version comment and update `THIRD_PARTY_NOTICES.md` and `LICENSES/MIT.txt` if needed.
- **Canvas memory:** `MAX_PX` scales exports down on iOS (16.5 MP) and other browsers
  (120 MP); the UI must keep telling the user when a photo was scaled down.
- `claude.use('downloads')` in `saveFile()` is a convenience only available in the Claude
  artifact preview. Outside it the code falls back to a normal anchor download. Do not add
  further environment-specific APIs.
- **No git history in the app.** The version is the only trace of a release; notes live in
  `docs/release-notes/`.
- **Every UI string exists in both languages.** Add it to `I18N.de` and `I18N.en` in the
  same commit, use `t('key')` in the code, and mark static DOM text with `data-i18n`.
  `scripts/check-i18n.js` (run by `verify.sh`) fails on keys that exist in only one
  language or are empty. Field labels are derived from `field.<k>`.
- **Icons come from the pinned MDI set.** Add the icon with its MDI name and path to
  `scripts/mdi-icons.js`, run `node scripts/mdi-icons.js --write`, and keep
  `THIRD_PARTY_NOTICES.md` current. `verify.sh` fails when the inline sprite is out of
  date. No icon font, no CDN, no emoji.

## Tests

- `npm test` runs the Playwright suite in `tests/app.spec.js` against
  `python3 -m http.server` on port 8899: EXIF reading and German/English formatting, the
  canvas preview, single JPEG and ZIP downloads, language/theme persistence, the update
  hint with dismissal and the off switch, and that no third-party requests happen.
  The fixture `tests/fixtures/sample.jpg` is generated synthetic example data with EXIF.
- `./scripts/verify.sh` checks that `index.html` exists, the app script parses
  (`node --check`), `APP_VERSION` has the release format, both dictionaries have the same
  keys, the MDI sprite is current, and no external resource is referenced.
- CI additionally runs `reuse lint`, `shellcheck` on the shell scripts and gitleaks over
  the whole history.

## Release

- Write `docs/release-notes/vX.Y.Z.md` first (user's point of view, section
  `## Upgrade notes`, "None." if there are none), then run `./scripts/release.sh X.Y.Z`.
- The tag starts `.github/workflows/release.yml`; it publishes the artifacts first and the
  GitHub release after them, because the update check trusts `releases/latest`.
- The release assets are `index.html`, `LICENSE`, `LICENSES/*` and
  `THIRD_PARTY_NOTICES.md`. The installed version is `APP_VERSION` inside `index.html`.
- Changes that need action from users (saved settings, new browser requirement) go into
  the upgrade notes.

## Architecture decisions

ADRs live in [`docs/adr/`](docs/adr/README.md), template `docs/adr/template.md`.

- Write an ADR when there were real alternatives or the reason is not obvious from the
  code. Add it to the index in the same commit.
- Accepted ADRs are not rewritten. A changed decision gets a new ADR; the old one gets
  `Status: superseded by NNNN`.
- Read the ADRs that touch an area before changing it.

## Conventions

- Language: code, comments, commit messages, this file and ADRs in English; UI in German
  and English (keep both dictionaries in sync); README in German.
<!-- REUSE-IgnoreStart -->
- Every new source file starts with
  `SPDX-FileCopyrightText: 2026 Michael Resch` and
  `SPDX-License-Identifier: EUPL-1.2`. Documentation (`*.md`) and files without comment
  syntax are covered by `REUSE.toml`.
<!-- REUSE-IgnoreEnd -->
- New shipped third-party code (vendored library, font, data set) goes into
  `THIRD_PARTY_NOTICES.md` with version, license and location of the license text.
- UI follows the shared design principles (ADR 0005): one 15 px text size, system font,
  warm Filmlog palette (amber accent, paper cards), flat surfaces, 40/44 px controls. New
  colours need a token for both themes; new icons go through `scripts/mdi-icons.js`.
- The browser loads nothing from third parties; the server fetches only what it needs and
  sends nothing that identifies the installation.
- Never commit `.env` or other secrets (API keys, tokens, passwords, private keys,
  certificates), files from `data/` or `backups/`, or real personal data. Personal data
  only when explicitly asked to; use made-up example data instead.
- Do not change behavior described in an accepted ADR without writing a new ADR.
