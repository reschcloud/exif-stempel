# 0005 – Follow the shared design principles

- Status: accepted
- Date: 2026-12-14

## Context

The reschcloud apps share users. A shared visual language and interaction rules make each
app easier to learn. EXIF-Stempel is a small single-purpose tool with an image-editing
focus, so a few choices differ from the shared tokens.

## Decision

- The UI follows [DESIGN.md](https://github.com/reschcloud/project-template/blob/main/DESIGN.md):
  calm main view, one accent, Auto/Light/Dark via `prefers-color-scheme` and `data-theme`,
  no third-party resources, works offline, `prefers-reduced-motion` turns off transitions.
- Deviations of this app, with reasons:
  - **Accent and palette:** yellow accent (`#E3A008` light, `#F0B429` dark) instead of the
    shared blue, because the app is about photos and the "stamp" metaphor; the photo and
    the caption should be the only strong colors on screen.
  - **No theme switch in the UI (yet):** the app follows the system theme
    (`prefers-color-scheme`, `data-theme` is supported by the CSS but not offered as a
    setting). Open point in `docs/backlog.md`.
  - **German only (yet):** the UI follows the browser language only in that it is German;
    there is no English dictionary. The standard asks for German and English; open point
    in `docs/backlog.md`.
  - **No MDI icons:** the controls are text buttons and native inputs; there is no icon
    that would need a set, and the app ships no icon font.
  - **Typography:** condensed system font for headings and a larger relative type scale
    for captions, because the preview is the content and settings are secondary.
  - **No strict CSP:** the app is one self-contained file with inline CSS and JavaScript;
    a CSP would need the file split into separate assets, which contradicts ADR 0003.
    There are no third-party resources and no `eval`.
  - **Native borders and radii** (6 px / 4 px) instead of the shared borderless surfaces;
    the settings panel uses borders to separate dense form groups.

## Consequences

New UI elements use the existing tokens; a new color needs a token for both themes. If the
open deviations are removed, a new ADR supersedes this one; this ADR is not rewritten.

## Alternatives considered

- **Adopt the shared blue and borderless surfaces immediately** – would make the preview
  compete with the controls and is a larger redesign than this tool needs.
- **Split the app into external CSS/JS for a strict CSP** – contradicts the single-file
  distribution and the offline/local-file use case.
