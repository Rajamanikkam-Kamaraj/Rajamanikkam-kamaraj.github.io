# Rajamanikkam Kamaraj: portfolio

Static pages, no build step. `assets/receptor.js` draws the 3D receptor with three.js; `assets/viewers.js` and `assets/peptixr.js` the other 3D figures, through the helper in `assets/viewer.js`; `assets/binders.js` the rows of mini-proteins; `assets/about.js` the moving About section; `assets/site.js` runs the figures and the publication list, which also reads new papers from ORCID. Preview through a local server (`python -m http.server`), because browsers block modules opened from disk.

Structures come from the Protein Data Bank; the entries are named on the page.

`assets/motion.js` draws the moving key findings and the simulated well plate; `assets/fireflies.js` the night panel beside Methods (its first lines say how to remove it).

Every file link carries a version, `?v=1`, so browsers fetch the new file after an update. Raise it before each push: `sed -i 's/?v=[0-9]*/?v=2/g' index.html peptixr.html assets/*.js assets/site.css`
