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

| Method | Endpoint                    | Access        |
| ------ | --------------------------- | ------------- |
| POST   | `/api/auth/register`        | Public        |
| POST   | `/api/auth/login`           | Public        |
| GET    | `/api/auth/me`              | User          |
| GET    | `/api/events`               | User          |
| GET    | `/api/events/search`        | User          |
| POST   | `/api/events`               | Admin         |
| PUT    | `/api/events/:id`           | Admin         |
| DELETE | `/api/events/:id`           | Admin         |
| POST   | `/api/events/:id/add-seats` | Admin         |
| POST   | `/api/events/:id/book`      | User          |
| GET    | `/api/bookings/me`          | User          |
| POST   | `/api/bookings/:id/cancel`  | Booking owner |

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
| --------- | ----------- | ------------- |
| Backend   | 3           | 40            |
| Frontend  | 7           | 65            |
| Total     | 10          | 105           |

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

### 1. Homepage

![Homepage](screenshots/1.HomePage.png)

### 2. Login

![Login](screenshots/2.Login.png)

### 3. Homepage After Login

![Homepage After Login](screenshots/3.LandingPageAfterLogin.png)

### 4. Event Search

![Event Search](screenshots/4.Searching.png)

### 5. Date Filtering

![Date Filtering](screenshots/5.FilterUsingDate.png)

### 6. Price Filtering

![Price Filtering](screenshots/6.FilterUsingPrice.png)

### 7. Event Listing

![Event Listing](screenshots/7.EventListing.png)

### 8. Ticket Booking

![Ticket Booking](screenshots/8.BookingTicket.png)

### 9. My Bookings

![My Bookings](screenshots/9.Bookings.png)

### 10. Cancel Booking

![Cancel Booking](screenshots/10.CancelBooking.png)

### 11. Cancelled Booking

![Cancelled Booking](screenshots/11.BookingCancelled.png)

### 12. Admin Dashboard

![Admin Dashboard](screenshots/12.AdminCorner.png)

### 13. Admin Event Management

![Admin Event Management](screenshots/13.EventsAddedByAdmin.png)

## My AI Usage

## My AI Usage

### AI Tool Used

ChatGPT (OpenAI)

### How I Used AI

I used ChatGPT during the development of Gatherly for implementation assistance, test case generation, debugging, and code review. A significant part of my AI-assisted workflow focused on improving test coverage, identifying edge cases, and validating application behavior.

### Test-Driven Development and Testing

I used ChatGPT to help identify meaningful test scenarios and develop automated tests for both the frontend and backend.

**Backend Testing — Jest and Supertest**

- Tested user authentication and authorization.
- Verified admin-only event management operations.
- Tested booking validation, seat availability, and concurrent booking scenarios.
- Verified booking cancellation, ownership restrictions, and seat restoration.
- Added regression tests for public event discovery and protected operations.

**Frontend Testing — Vitest and React Testing Library**

- Tested event cards, ticket booking, and quantity validation.
- Verified event search, date filtering, and price filtering.
- Tested authentication, session persistence, and protected routes.
- Verified admin event management functionality.
- Tested booking history, cancellation, and error handling.

### Debugging and Improvements

AI assistance helped me investigate several issues discovered during testing, including:

- Public event endpoints incorrectly requiring authentication.
- Authentication rate limiting interfering with integration tests.
- Outdated test expectations after changing endpoint access.
- Duplicate form submissions and booking cancellation requests.

I reviewed the suggested changes, applied fixes, and reran the relevant tests to verify the results.

### Final Testing Results

| Component | Tests Passed |
| --------- | -----------: |
| Backend   |           40 |
| Frontend  |           65 |
| **Total** |      **105** |

Frontend statement coverage reached **96.14%**, with **89.81% branch coverage**.

The generated coverage reports are available in the `test-reports/` directory.

### Reflection

Using AI helped me explore edge cases, improve automated testing, and investigate failures more efficiently. It also reinforced the importance of validating AI-generated suggestions instead of assuming they are correct.

During development, I encountered situations where the implementation and test expectations did not match. Resolving these issues required examining the application behavior, updating the relevant code, and rerunning the tests.

The repository contains a completed initial implementation commit, so its history does not demonstrate every earlier Red–Green–Refactor cycle. The testing and debugging process is documented separately in `prompts/testing-history.md`.

### AI Conversation Documentation

A retrospective summary of testing and debugging is available in:

`prompts/README.md`

This document is not an unedited AI conversation transcript. The complete original AI-assisted development conversations remain a separate submission requirement.
