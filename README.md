# Willow Telephony Backend

Webhook-based telephony backend built with Node.js, Express, and TypeScript.

## Setup

```bash
npm install
cp .env.example .env   # edit as needed
```

## Development

```bash
npm run dev
```

## Build & Run

```bash
npm run build
npm start
```

## Type Check

```bash
npm run typecheck
```

## Endpoints

| Method | Path      | Description        |
|--------|-----------|--------------------|
| GET    | /health   | Health check       |

## Project Structure

```
/src
  server.ts          # Express app entry point
  routes/            # Route handlers
  services/          # Business logic
  utils/             # Shared utilities
.env                 # Environment variables
package.json
tsconfig.json
```
