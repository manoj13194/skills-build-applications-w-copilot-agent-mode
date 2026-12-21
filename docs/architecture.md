# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep route components focused on presentation and use the shared API client for relative `/api` requests. Each capability page should expose loading, populated, empty, and accessible error states.
- Logic tier decision: Keep HTTP handling in Express routes and capability behavior in `octofitService.ts`. Validate request data and references before persistence, and return deliberate 4xx responses for invalid or unknown resources.
- Data tier decision: Express persistence through Mongoose models. Define required fields, appropriate defaults, and reference types in the models; keep seed data representative and idempotent without deleting unrelated records.
- Activity tracking approach: Accept `userId`, `teamId`, `type`, and positive `minutes`; validate ID shape and that both records exist before creating an activity. Compute points and occurrence time on the server, and return/list the persisted activity.
- Team management approach: Require a non-empty name, preserve the submitted name and mascot, default members to an empty array, and persist the supplied member references.
- Leaderboard approach: Aggregate activity points by team, sort totals descending, and return each team name, total, and 1-based rank.
- Workout suggestions approach: Find the user by email and use their goal and recent activity to choose a relevant workout with an explanatory reason. Return a deliberate 4xx response if no user matches.

## Test plan

Run the focused contract tests after their corresponding tier changes; a failure points to a mismatch between that tier and the documented API/data/UI contract. Baseline results observed on 2026-12-21:

- `npm run test:data --prefix octofit-tracker/backend` — 4 of 5 failed: required model validation is missing for users, teams, activities, and workouts; the seed/idempotency test passed.
- `npm run test:api --prefix octofit-tracker/backend` — 4 of 4 failed: activity/team creation still returns `501`, leaderboard results are empty, and workout recommendations do not match user goals/activity.
- `npm test --prefix octofit-tracker/frontend` — 15 of 15 failed: route components do not yet render API-backed content or the required loading, empty, and accessible error states.
- `npm run build --prefix octofit-tracker/backend` — not run in the baseline. Run after backend changes; failures indicate backend TypeScript/build issues.
- `npm run build --prefix octofit-tracker/frontend` — not run in the baseline. Run after frontend changes; failures indicate frontend TypeScript/build issues.
