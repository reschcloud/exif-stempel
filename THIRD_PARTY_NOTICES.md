# Third-party notices

EXIF-Stempel itself is licensed under the EUPL-1.2 (see [LICENSE](LICENSE)). It ships the
following third-party components, embedded in `index.html`. Their license texts are in the
listed locations and are included in every release artifact.

| Component | Version | License | Copyright | License text |
|---|---|---|---|---|
| [exifr](https://github.com/MikeKovarik/exifr) | 7.1.3 | MIT | © 2020 Mike Kovařík, Mutiny.cz | `LICENSES/MIT.txt` |
| [JSZip](https://github.com/Stuk/jszip) | 3.10.1 | MIT (dual MIT/GPLv3; MIT chosen) | © 2009–2016 Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso | `LICENSES/MIT.txt` |
| [pako](https://github.com/nodeca/pako) (bundled with JSZip) | as shipped with JSZip 3.10.1 | MIT | © 2014–2017 Vitaly Puzrin and Andrei Tuputcyn | `LICENSES/MIT.txt` |
| [Material Design Icons](https://pictogrammers.com/library/mdi/) (`@mdi/svg`; only the icons in `scripts/mdi-icons.js`, as inline SVG) | 7.4.47 | Apache-2.0 | © Pictogrammers | `LICENSES/Apache-2.0.txt` |

The version comments at the start of the two vendor `<script>` blocks in `index.html` name
the bundled versions. When a bundle is updated, update this table in the same commit. The
MDI sprite is regenerated with `node scripts/mdi-icons.js --write`; `verify.sh` checks that
it is current.

[Playwright](https://playwright.dev/) (`@playwright/test`) is a development-only dependency
for the browser tests. It is not part of the release artifact; its package and license are
recorded in `package-lock.json`.
