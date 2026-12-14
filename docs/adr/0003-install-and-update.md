# 0003 – Install and update as a single static file

- Status: accepted
- Date: 2026-12-14

## Context

EXIF-Stempel is a browser-only tool. It reads the selected photo, draws the caption on a
canvas and downloads the result; it has no server-side state, no database and no user
accounts. The standard's `setup.sh` contract (STANDARD.md, section 3) exists for Docker apps
with persistent data, migrations and a health endpoint. Applying it here would add a
container and an installation folder for a file that the browser can open directly.

## Decision

- The app is shipped as one self-contained `index.html`; there is no server component and
  no build step.
- Install: download `index.html` from the latest release
  (`https://github.com/reschcloud/exif-stempel/releases/latest/download/index.html`) and
  open it in a browser. Hosting the file on a web server is optional.
- Update: run the same download command and replace the file. The installed version is
  always visible in the footer; the app points to new releases itself (ADR 0004).
- Uninstall: delete `index.html` and, if wanted, the site data (the app stores only UI
  settings in `localStorage`).
- There is no `setup.sh`, no `compose.yaml` and no `.env`. This is a recorded deviation
  from STANDARD.md, section 3, because there is nothing to install, migrate or back up.
- `release.yml` packages `index.html`, `LICENSE`, `LICENSES/*` and
  `THIRD_PARTY_NOTICES.md` and attaches them to the GitHub release, after the checks and
  the tag/version comparison, so the update check can trust `releases/latest`.
- Rollback: keep the previous `index.html`; restoring it restores the previous version.
  There is no data to restore.

## Consequences

- Updates stay a manual file replacement; nothing is installed automatically. Users who
  host the file themselves must replace it there.
- The release artifact must keep the name `index.html`, because the documented install and
  update command and the update hint depend on it.
- There is no server-side place for logs, backups or migrations. New features that need
  them require a new ADR and a different app type.

## Alternatives considered

- **Docker app with the shared `setup.sh` contract** – a container for a static file, no
  data to back up or migrate, and an installation folder that only holds one HTML file.
- **Hosted-only web app** – simpler updates, but users could no longer run or archive the
  app themselves, and the browser-only promise would depend on one server.
- **PWA with a service worker** – would add cache invalidation and an install flow for
  little benefit; the app also has to work when opened as a local file.
