# 0004 – Detect new releases and inform the user

- Status: accepted
- Date: 2026-12-14

## Context

A single static file is easy to copy but easy to forget. Users should learn about new
releases without the app installing anything on its own; the browser has no server that
could check once for all users.

## Decision

EXIF-Stempel follows STANDARD.md, section 4, in the browser:

- At most once every 24 hours the page asks
  `https://api.github.com/repos/reschcloud/exif-stempel/releases/latest`. The result is
  cached in `localStorage` (`exif-stempel.update`); the timeout is 5 s. Offline or on any
  error the check stays silent and the cached result is kept.
- It sends only the standard HTTP headers and the browser's own `User-Agent`; a browser
  cannot set `User-Agent: exif-stempel/<version>` itself, so the app does not claim to.
  Requests use `credentials: 'omit'`, `referrerPolicy: 'no-referrer'` and no installation
  ID.
- Off switch: the setting "Nach neuen Versionen suchen" in the settings sidebar
  (`localStorage` key `exif-stempel.update.enabled`). There is no environment variable,
  because there is no server. "Jetzt prüfen" forces a check when the setting is on.
- The installed version is always shown in the footer. A newer release adds a dot there
  and a hint "Version X.Y.Z ist verfügbar" with a link to the release page and the update
  instruction "lade die neue `index.html` von der Release-Seite und ersetze diese Datei".
  The hint can be dismissed per version (`exif-stempel.update.dismissed`) and returns for
  the next version.
- Development builds (version is not `X.Y.Z`) do not check. Nothing is installed
  automatically.

## Consequences

- The check depends on GitHub's API and CORS; rate limits or a missing release make it
  silent. The release must exist before users are pointed to it, so `release.yml`
  publishes the assets before the GitHub release.
- The update hint and the installed version live in the footer, not in the settings, so
  they are visible while working.

## Alternatives considered

- **Automatic update via a service worker** – would replace the user's file or cache
  behind their back; the standard forbids automatic installs.
- **Server-side check for all users** – there is no server.
- **No check** – users would miss security fixes and new releases.
