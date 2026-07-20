# FinTrack — Personal Finance Tracker

A production-oriented MERN application for securely tracking income, expenses, budgets, analytics, and monthly reports.

## Prerequisites

- Node.js 20.19 or newer
- npm 10 or newer
- A MongoDB Atlas connection string (required from the database step onward)

## Local development

1. Copy `server/.env.example` to `server/.env`.
2. Copy `client/.env.example` to `client/.env`.
3. Run `npm install` from the project root.
4. Run `npm run dev`.

The client runs at `http://localhost:5173` and the API at `http://localhost:5000`.

## Demo mode

The frontend runs with persistent browser-based demo data by default. Set
`VITE_DEMO_MODE=false` in `client/.env` to use the MongoDB-backed API.

## Production

`npm run build` generates the React application and the Express server serves it
when `NODE_ENV=production`. A multi-stage `Dockerfile` and Render Blueprint are
included. Configure `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` in your host.
