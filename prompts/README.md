# AI conversation records

# Gatherly — Testing and Debugging History

## 1. Overview

This document summarizes the testing, debugging, and verification performed during development of Gatherly, an Event Ticket Booking System built for the Incubyte assessment.

**Technologies used:**

- Backend: Jest, Supertest, MongoDB Memory Server
- Frontend: Vitest, React Testing Library
- Database: MongoDB with transaction support

**Final automated test results:**

| Component | Test Suites | Passing Tests |
| --------- | ----------: | ------------: |
| Backend   |           3 |            40 |
| Frontend  |           7 |            65 |
| **Total** |      **10** |       **105** |

All 105 automated tests passed during final verification.

## 2. Backend Testing

Backend tests covered:

- User registration and login
- JWT authentication and authorization
- Admin-only event management
- Duplicate event code validation
- Public event discovery and searching
- Booking validation and seat availability
- Prevention of bookings for past events
- Concurrent booking attempts
- Booking ownership and cancellation
- Prevention of duplicate cancellation
- Seat restoration after cancellation

### Public Event Access Regression

**Initial behavior:** The event router required authentication for all endpoints, including event discovery.

**Test cases added:**

- Guests can retrieve upcoming events.
- Guests can search events.
- Unauthenticated users cannot create events.
- Unauthenticated users cannot book tickets.

**Observed failure:** Public GET requests returned HTTP 401.

**Fix:** Authentication was removed from the router-wide middleware and applied individually to protected endpoints.

**Result:** Public event discovery worked without compromising protected operations.

### Authentication Rate-Limiter Issue

**Observed failure:** Additional integration tests caused authentication setup requests to return HTTP 429.

**Cause:** The authentication rate limiter was shared across test requests.

**Fix:** Rate limiting was disabled in the test environment while remaining enabled for normal application execution.

### Outdated Validation Test

An existing test expected public event listing to require authentication.

After public access was implemented, this expectation was no longer valid.

**Fix:** Replaced the outdated test with a test verifying that event creation requires authentication.

**Final result:** 40 backend tests passed across three suites.

## 3. Frontend Testing

### Event Booking Components

Tested:

- Event availability and sold-out states
- Prevention of booking started events
- Ticket quantity limits
- Total price calculations
- Successful booking
- API error handling
- Prevention of duplicate submissions

### Homepage and Event Filters

Tested:

- Start-date filtering
- End-date filtering
- Minimum and maximum price filtering
- Combined search and category filtering
- Resetting filters

### Booking History and Cancellation

Tested:

- Loading and empty states
- Displaying booking history
- Successful cancellation
- Cancellation confirmation
- Cancellation API errors
- Restrictions on cancelled or past bookings
- Prevention of duplicate cancellation requests

### Admin Dashboard

Tested:

- Event listing and empty states
- Event creation
- Duplicate event code errors
- Editing events
- Deleting events
- Adding seats
- Invalid seat quantities
- API failures
- Prevention of duplicate event submissions

### Authentication and Protected Routes

Tested:

- Login and registration
- Authentication errors
- Disabled submission during pending requests
- JWT session persistence
- Invalid token handling
- Logout
- Guest redirects
- Admin-only route access
- User booking route access
- Unknown route handling

**Final result:** 65 frontend tests passed across seven test files.

## 4. Manual Browser Verification

The following workflows were verified in the running application:

- Public homepage and event discovery
- Search and filtering
- User registration and login
- Authentication persistence
- Admin event management
- Booking tickets
- Viewing booking history
- Cancelling bookings
- Restoring available seats

## 5. Production Build

The frontend production build was executed using:

`npm run build --prefix frontend`

**Result:** Successful.

Vite transformed 1,659 modules and completed the build in approximately 1.70 seconds.

## 6. Testing Approach and Limitations

Testing involved writing additional test cases, observing failures, modifying the implementation, and rerunning the affected suites.

The public event access regression is one documented example of a failing test followed by a successful implementation fix.

The repository's initial Git commit contains a completed implementation. Therefore, its Git history does not independently demonstrate every earlier Red–Green–Refactor cycle.

This document is a retrospective summary of testing work. It is not a verbatim export of the AI-assisted development conversation.

## 7. Final Verification

- Backend: 40/40 tests passed
- Frontend: 65/65 tests passed
- Production build: successful
- Core browser workflows: verified

**Overall result: 105 automated tests passing.**
