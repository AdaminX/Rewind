# REWIND catalogue preview

This is the isolated first development increment of the fork. It retains the familiar scroll-row presentation in React, but does not run the legacy upstream Webpack configuration, authentication, TMDB trending calls or playback. Upstream source and MIT notice remain in the parent tree. No supplier data or credentials belong in public Git.

## Local development
Use a reviewed Node 22.12+ installation in an isolated development environment. Review dependencies, then run:

    cd catalogue-app
    npm install
    npm test
    npm run dev

Copy public/catalogue.example.json to public/catalogue.json for an empty initial state, or supply an authorised complete export in that format. For a production build use npm run build and serve dist privately with catalogue.json. Do not expose a commercial catalogue or artwork without permission. No licence is implied by indexing.

Each title requires id (unique string), title, year (integer), kind (movie or tv), suppliers (nonempty array of strings); optional genres and poster (permitted HTTPS artwork). All titles are retained, including those outside the featured decades. The UI rejects duplicate or invalid rows, shows complete counts, and provides paginated search/filter results. Default rows preview up to 24 covers; View all opens the full decade. This is a static JSON contract for the first adapter, not a live integration.

No real supplier catalogue is included. Seven dependency-free Node catalogue tests passed on Node 22.16.0 using blob-matched source and test files; dependency installation and browser/build verification remain pending. The upstream root scripts are not the supported entrypoint for this increment.

## Browse refinement
The landing page prioritises 1990s and 2000s, followed by 1980s, 2010s and all other years. Catalogue counts describe indexed records, not rights or validated artwork. Collections preview 24 titles each, with scroll controls and full-decade access. All titles can be viewed without filters, sorted A–Z or by year, and inspected for basic supplier provenance. No supplier data, AI or playback is included.
