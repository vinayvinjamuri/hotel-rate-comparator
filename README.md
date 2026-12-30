# Hotel Rate Comparator using Temporal Workflows

A full-stack TypeScript application that compares hotel rates from two mock suppliers. A Temporal workflow orchestrates supplier activities, retries transient failures, and selects the lowest available price.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + TypeScript + Express
- Orchestration: Temporal TypeScript SDK
- Tests: Vitest

## Prerequisites
- Node.js 20+ (Node 24 tested)
- npm
- Temporal CLI (local development server)

## Setup

### 1. Install dependencies
Open three terminals from the repository root:

```powershell
cd backend
npm.cmd install
```

```powershell
cd frontend
npm.cmd install
```

### 2. Start Temporal
Install the Temporal CLI from https://docs.temporal.io/cli and start the local development server:

```powershell
temporal server start-dev
```

Temporal listens on localhost:7233.

### 3. Start the backend API
```powershell
cd backend
npm.cmd run dev:api
```
The API and mock suppliers listen on http://localhost:4000.

### 4. Start the Temporal worker
In another terminal:
```powershell
cd backend
npm.cmd run dev:worker
```

### 5. Start the frontend
In another terminal:
```powershell
cd frontend
npm.cmd run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## API
- POST /api/search-hotels — starts a Temporal workflow; body: city, checkIn, checkOut.
- GET /api/search-hotels/:workflowId — waits for and returns the workflow result.
- DELETE /api/search-hotels/:workflowId — requests workflow cancellation.
- GET /supplierA/hotels and GET /supplierB/hotels — mock supplier endpoints.
- GET /health — health check.

## Mock scenarios
The supplier endpoints accept a scenario query parameter for manual testing:
- a-cheaper, b-cheaper, same
- a-fails, b-fails, both-fail
- a-empty, b-empty, both-empty
- a-slow, b-slow, both-slow
- a-retry (Supplier A fails twice, then succeeds)

Example: http://localhost:4000/supplierA/hotels?scenario=a-cheaper

## Tests
Unit tests:
```powershell
cd backend
npm.cmd test
npm.cmd run build
```

End-to-end Temporal workflow scenarios (start Temporal, API, and worker first):
```powershell
cd backend
npm.cmd run test:integration
```
The integration suite exercises price selection, tie-breaking, supplier failures, empty results, retries, timeout fallback, and workflow cancellation.

## Design notes and limitations
- Supplier APIs are local mocks, not real hotel inventory providers.
- Prices are illustrative and are not live offers.
- Each supplier activity has a five-second start-to-close timeout and a bounded retry policy.
- Equal prices are resolved deterministically in favour of Supplier A.
- The workflow returns the cheapest hotel among successful, non-empty supplier responses.
- User cancellation is exposed through the DELETE endpoint.
- This is an assignment/demo application; production use would require authentication, input rate limiting, observability, and real supplier credentials.
