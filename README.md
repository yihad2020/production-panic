# Production Panic

**An interactive incident-management arcade game built with React, Express and Vite.**

Resolve simulated production incidents before their timers expire and system health reaches zero. The project combines an animated monitoring dashboard with a lightweight REST API for score submissions.

## Engineering highlights

- React state and lifecycle management for timed incidents, scoring and health.
- `requestAnimationFrame` movement with edge collisions and severity-based velocity.
- Independent spawn and countdown timers with effect cleanup.
- REST API integration, basic input validation and HTTP error handling.
- Vercel routing for a static frontend and serverless Express handler.

## Gameplay

Start a run, click moving incidents to resolve them, and keep system health above zero. Missed incidents reduce health. Submit your final score to the leaderboard.

| Incident | Severity | Points | Damage |
| --- | --- | ---: | ---: |
| API Timeout | Medium | 20 | 15 |
| Database Overload | Critical | 40 | 25 |
| Auth Failure | High | 30 | 20 |
| UI Bug | Low | 10 | 8 |
| Payment Error | Critical | 45 | 30 |

## Architecture

```mermaid
flowchart LR
  A[React dashboard] --> B[Game state and timers]
  A --> C[Fetch API client]
  C --> D[Express REST API]
  D --> E[In-memory leaderboard]
```

| File | Responsibility |
| --- | --- |
| [client/src/App.jsx](client/src/App.jsx) | Game state, animation, incident lifecycle and UI |
| [client/src/api.js](client/src/api.js) | Leaderboard HTTP requests |
| [api/index.js](api/index.js) | Express endpoints and score storage |
| [vercel.json](vercel.json) | Frontend build and routing |

## Run locally

Use a current Node.js LTS release compatible with Vite 8 and npm.

```bash
git clone https://github.com/yihad2020/production-panic.git
cd production-panic
npm --prefix client install
npm --prefix api install
npx vercel dev
```

Follow the URL and setup prompts printed by the Vercel CLI. The API exports an Express application rather than calling `listen`, so the Vercel development runtime is the intended full-stack setup.

For frontend-only development, run `npm --prefix client run dev`. Leaderboard requests require the API to be available at `/api`.

## API reference

| Method | Endpoint | Behavior |
| --- | --- | --- |
| GET | `/api/leaderboard` | Returns the top ten scores |
| POST | `/api/leaderboard` | Accepts a name and numeric score; returns 201 or 400 |

Example request body:

```json
{"name":"Player","score":120}
```

## Verification

```bash
npm --prefix client run lint
npm --prefix client run build
```

Manual checks: start and restart a game, resolve incidents, allow health to reach zero, submit a score, and check error handling when the API is unavailable.

## Limitations and next steps

The leaderboard is stored in memory and may reset or differ across serverless instances. Scores are client-submitted and are not independently verified. A production version would add durable persistence, stronger validation, rate limiting, server-authoritative scoring and automated gameplay tests.

## Author

[Yihad Salek](https://github.com/yihad2020) · [Portfolio](https://yihadsalek.vercel.app/)
