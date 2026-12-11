# Gatherly — Event Ticket Booking System

A MERN JavaScript implementation of the **Incubyte Event Ticket Booking System TDD Kata**.

## Features

- Register and log in with JWT authentication; passwords hashed with bcrypt.
- Admin-only create, update, delete events and add seats.
- Upcoming event discovery and client-side category/name/venue filters; REST search endpoint supports name, venue, category, date and price ranges.
- Transactional booking with seat checks, persisted price snapshot and cancellation with inventory restoration.
- User-specific booking history and role-restricted admin interface.
- Responsive React + Tailwind UI.

## Prerequisites

- Node.js 22+ and npm
- MongoDB Atlas or a **replica-set-enabled** MongoDB server. Transactions **do not work on standalone MongoDB**.

## Local setup

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
cp backend/.env.example backend/.env
```

Edit `backend/.env` with `MONGO_URI`, a long random `JWT_SECRET`, and optional admin credentials. Never commit secrets. With MongoDB Atlas, create a database user and permit your development IP. Then:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend health: http://localhost:5001/api/health

Create an admin account **only after setting** `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) in `.env`:

```bash
cd backend && node src/scripts/createAdmin.js
```

**Warning:** This script grants admin access to the specified email, and resets its password if it already exists. Run only in a trusted development environment.

## Tests

```bash
npm test
npm run test:coverage --prefix backend
npm run build --prefix frontend
```

The backend integration tests use `mongodb-memory-server` replica set and may download a MongoDB binary on the first run. They require network access on initial execution. The MongoDB binary must support your OS/architecture.

## REST API

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | User |
| GET | `/api/events` | User |
| GET | `/api/events/search` | User |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/events/:id/book` | User |
| GET | `/api/bookings/me` | User |
| POST | `/api/bookings/:id/cancel` | Booking owner |

Use `Authorization: Bearer <JWT>` for protected endpoints. Booking request body: `{"tickets":2}`. Add seats body: `{"seats":50}`. Event codes are unique. Events have `code`, `name`, `venue`, `category`, `date`, `price`, `seatsAvailable`.

## Engineering notes / known tradeoffs

- MongoDB transactions preserve booking and seat changes together; transactions require a replica set.
- Concurrency conflicts can yield a 409 requiring the client to retry; not every concurrent request automatically retries.
- Event deletion is allowed even if bookings exist, so historical booking records may lose populated event details. Consider soft deletion for a production-grade system.
- Authentication tokens are stored in localStorage for simplicity. For production, consider short-lived access tokens and secure HttpOnly cookies.
- The frontend uses client-side filtering; the API offers richer server-side search.
- Monetary values use JavaScript numbers per assessment scope. For production payments, store minor currency units as integers.


## Test Report

The application has been tested using Jest, Supertest,
React Testing Library, and Vitest.

### Automated Test Results

| Component | Test Suites | Passing Tests |
|-----------|-------------|---------------|
| Backend | 3 | 40 |
| Frontend | 7 | 65 |
| Total | 10 | 105 |

All 105 automated tests passed during final verification.

### Backend Coverage

Backend coverage reports are available in:

`test-reports/backend-coverage/index.html`

To regenerate coverage:

```bash
npm test --prefix backend -- --coverage
```

### Production Build

The frontend production build completed successfully:

```bash
npm run build --prefix frontend
```

### Manual Verification

The following workflows were verified in the browser:

- User registration and login
- Public event discovery and filtering
- Admin event management
- Ticket booking
- Booking cancellation
- Seat inventory restoration
- Authentication and protected routes


## Screenshots

Add screenshots of the **running application** in `screenshots/` before submission.

## My AI Usage

**Tool:** ChatGPT. AI helped draft the initial MERN application structure, API implementation, tests, UI, and README. This code must be independently reviewed, run, debugged, and revised by the candidate. The actual prompts/conversation transcript must be saved unedited in `prompts/` as required by the assessment. Document further tools and uses here, including what was accepted, changed, or rejected and how AI affected development.

**Important:** This generated repository is a single initial code drop, **not evidence of Red–Green–Refactor TDD**. Do not manufacture test-first Git commits. For assessment compliance, work through features with authentic failing tests, implementations and refactors and preserve actual commit history. Start a new repository after receiving the assessment and use the required AI co-author trailers for AI-assisted commits.

## Submission checklist

- [ ] Create a fresh repository dated after assessment receipt
- [ ] Execute tests, fix issues and save genuine test report
- [ ] Document actual TDD cycles with authentic Git commits
- [ ] Save all original AI conversations in `prompts/`
- [ ] Add screenshots and complete setup instructions
- [ ] Include AI co-authorship trailers on AI-assisted commits
- [ ] Submit public GitHub URL or verified Git bundle
