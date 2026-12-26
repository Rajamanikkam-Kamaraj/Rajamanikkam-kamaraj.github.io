# Rajamanikkam Kamaraj: portfolio

Static pages, no build step. `index.html` is the front page and does not scroll; every menu item is its own page: `about`, `research` (with `pxr`, `allosteric`, `protacs`, `peptixr`, `regeneration`), `publications`, `press`, `contact`. The header is repeated in each file, so a menu change goes into all of them.

`assets/site.js` loads on every page (menu, drawing helpers, entrances). `assets/viewer.js` is the shared 3D helper (three.js). The other scripts each draw one thing:

| Page | Scripts |
| --- | --- |
| index, pxr | `receptor.js` (`data-view` on each step picks the camera view) |
| about | `about.js`, `firefly.js` (its first lines say how to remove it) |
| research | `finds.js`, `dose3d.js`, `targets.js` |
| pxr | `cell.js`, `liver.js` |
| allosteric | `sites.js`, `pam.js` |
| protacs | `protac.js`, `dose.js` |
| peptixr | `peptixr.js`, `binders.js` |
| regeneration | `regen.js` |
| publications | `pubs.js` (also reads new papers from ORCID) |
| contact | `plate.js` |

Preview through a local server (`python -m http.server`), because browsers block modules opened from disk. Structures come from the Protein Data Bank; the entries are named on the pages. The liver shape is from the Human Reference Atlas (CC BY 4.0).

Every file link carries a version, so browsers fetch the new file after an update. Raise it before each push: `sed -i 's/?v=[0-9]*/?v=3/g' *.html assets/*.js assets/site.css`

Preview pictures for shared links are in `assets/share` (1200 x 630, one per page). Visits are counted in `site.js` through abacus.jasoncameron.dev, without cookies.
