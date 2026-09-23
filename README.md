# Production Panic

**An interactive production-incident game built with React and Express.**

Production Panic turns common software incidents into a fast-paced monitoring game. API timeouts, database overloads, authentication failures, UI bugs, and payment errors appear across a live incident map. The player must resolve them before their timers expire and system health reaches zero.

The project combines a real-time React UI with a lightweight Express leaderboard API and a Vercel-oriented deployment setup.

## What it demonstrates

- Interactive state-driven React UI
- Real-time animation with `requestAnimationFrame`
- Timed event and incident lifecycle management
- Severity-based game rules
- API integration between frontend and backend
- Input validation and HTTP error handling
- Responsive dashboard-style UI
- Serverless deployment considerations

## Gameplay

Each incident has its own:

- Type
- Severity
- Point value
- Damage value
- Lifetime
- Position
- Movement velocity

Higher-severity incidents move faster and cause more damage if ignored.

The player earns points by fixing incidents before they expire. Expired incidents reduce system health; once health reaches zero, production is considered down and the run ends.

## Incident types

| Incident | Severity | Points | Damage |
| --- | --- | ---: | ---: |
| API Timeout | Medium | 20 | 15 |
| Database Overload | Critical | 40 | 25 |
| Auth Failure | High | 30 | 20 |
| UI Bug | Low | 10 | 8 |
| Payment Error | Critical | 45 | 30 |

## Features

### Live incident map

Incidents spawn dynamically and move around the monitoring surface with severity-based speed. Movement uses an animation loop and edge-bounce behavior rather than static positioning.

### Countdown and health system

Each incident has a limited lifetime. If it expires:

- the incident disappears;
- system health decreases;
- the event log records the failure.

### Scoring

Resolving an incident awards points based on severity and business impact.

### Event log

The interface maintains a short rolling log of events such as:

- incidents appearing;
- incidents being fixed;
- expired incidents;
- score submissions;
- production failure.

### Leaderboard

The frontend integrates with an Express API that exposes:

```http
GET /api/leaderboard
POST /api/leaderboard
