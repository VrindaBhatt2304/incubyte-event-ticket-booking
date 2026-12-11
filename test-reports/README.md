# Gatherly — Automated Test Reports

## Test Results

| Component | Framework | Test Suites | Passing Tests |
|---|---|---:|---:|
| Backend | Jest + Supertest | 3 | 40 |
| Frontend | Vitest + React Testing Library | 7 | 65 |
| **Total** | | **10** | **105** |

## Coverage Reports

### Backend

[View Backend Coverage](backend-coverage/index.html)

### Frontend

[View Frontend Coverage](frontend-coverage/index.html)

Coverage reports are generated from the automated test suites and show statement, branch, function, and line coverage.

## Run Tests

```bash
npm test
```

## Generate Frontend Coverage

```bash
npm test --prefix frontend -- --coverage --coverage.reporter=html --coverage.reporter=text --coverage.reportsDirectory=../test-reports/frontend-coverage
```

## Generate Backend Coverage

```bash
npm test --prefix backend -- --coverage
```
