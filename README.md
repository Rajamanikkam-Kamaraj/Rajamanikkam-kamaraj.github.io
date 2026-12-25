# Rajamanikkam Kamaraj: portfolio

Static pages, no build step. `assets/receptor.js` draws the 3D receptor with three.js; `assets/viewers.js` and `assets/peptixr.js` the other 3D figures, through the helper in `assets/viewer.js`; `assets/binders.js` the rows of mini-proteins; `assets/about.js` the moving About section; `assets/site.js` runs the figures and the publication list, which also reads new papers from ORCID. Preview through a local server (`python -m http.server`), because browsers block modules opened from disk.

Structures come from the Protein Data Bank; the entries are named on the page.
