# Production Panic

[Live demo](https://production-panic.vercel.app)

An incident-response arcade game built with React and Express. Resolve moving alerts before they expire and bring production down. The difficulty increases every 20 seconds, and consecutive resolutions earn bonus points.

## Run locally

Requires Node.js 22.12+ (or a newer supported LTS release).

```bash
npm --prefix api ci
npm --prefix client install
```

In separate terminals:

```bash
npm --prefix api start
npm --prefix client run dev
```

Open the URL printed by Vite. The dev server proxies API requests to port 3001.

## Tests

```bash
node --test client/src/game.test.js api/leaderboard.test.js
npm --prefix client run build
```

## Implementation

- `client/src/game.js` — game rules, difficulty, movement and scoring
- `client/src/App.jsx` — dashboard and animation loop
- `api/index.js` — leaderboard API and score storage

The API returns the top ten scores and validates submissions. Locally, scores are stored in `api/data/scores.json` (or the path in `SCORE_FILE`). Vercel uses temporary in-memory storage unless a writable persistent volume is provided; a shared online leaderboard requires an external database. Scores are submitted by the client and are not independently verified.

## Deployment

The existing Vercel configuration builds the client and routes API requests to Express.
