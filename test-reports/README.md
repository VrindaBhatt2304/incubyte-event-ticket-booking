# Gatherly — Automated Test Reports

## Test Results

| Component | Framework                      | Test Suites | Passing Tests |
| --------- | ------------------------------ | ----------: | ------------: |
| Backend   | Jest + Supertest               |           3 |            40 |
| Frontend  | Vitest + React Testing Library |           7 |            65 |
| **Total** |                                |      **10** |       **105** |

## Coverage Reports

### Backend Coverage

Backend coverage reports are available in:

`test-reports/backend-coverage/index.html`

To regenerate backend coverage:

```bash
npm run test:coverage --prefix backend
```

### Frontend Coverage

Frontend coverage reports are available in:

`test-reports/frontend-coverage/index.html`

To regenerate frontend coverage:

```bash
npm test --prefix frontend -- --coverage --coverage.reporter=html --coverage.reporter=text --coverage.reportsDirectory=../test-reports/frontend-coverage
```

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
