# Slotlify – Clinic Appointment Booking

[![CI/CD](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/ci-cd.yml)

An online booking app for a small clinic. Patients pick a service, see the free times and book an appointment. The clinic manages services, opening hours and bookings.

**Live demo:** https://slotlify.onrender.com
*(Free hosting: the first load can take about a minute.)*

![Booking page](docs/screenshots/booking.png)

## Features

- **Patients:** register, log in, search services, book a free time slot, see and cancel their bookings
- **Admin:** see all bookings, manage services, set opening hours
- **No double-booking:** two patients can never book the same time, even at the same moment

## Tech Stack

- **Frontend:** React, React Router, Tailwind CSS, Vite
- **Backend:** Node.js, Express, PostgreSQL
- **Testing:** Vitest, Supertest, React Testing Library (91 tests)
- **DevOps:** Docker, GitHub Actions, Render, Neon

## Architecture

```mermaid
flowchart LR
    U[Browser] --> W[React app<br/>Render]
    U --> A[Express API<br/>Render, Docker]
    A --> D[(PostgreSQL<br/>Neon)]
```

## CI/CD Pipeline

Every push to `main` goes through:

```
Lint → Test → Build Docker images → Migrate database → Deploy → Smoke test
```

If any step fails, nothing is deployed. The smoke test checks that the live site is running the new version.

## Highlights

- Double-booking is blocked by the **database itself**, so it works even when many people book at once
- Times are stored in UTC and shown in Indian time (IST)
- Passwords are hashed, inputs are validated, and admin pages are protected on the server

## Project Structure

```
├── client/                  React frontend
│   ├── src/
│   │   ├── api/             Calls to the backend
│   │   ├── components/      Reusable UI pieces
│   │   ├── context/         Login state
│   │   ├── hooks/           Data-loading hooks
│   │   └── pages/           One file per page
│   ├── Dockerfile
│   └── nginx.conf
├── server/                  Express backend
│   ├── src/
│   │   ├── availability/    Free-slot calculation
│   │   ├── controllers/     Request handling
│   │   ├── db/              Database connection, migrations, seed
│   │   ├── middleware/      Login checks, validation, errors
│   │   ├── models/          SQL queries
│   │   └── routes/          API endpoints
│   ├── tests/
│   └── Dockerfile
├── .github/workflows/       CI/CD pipeline
└── docker-compose.yml
```

## Run Locally

You need **Docker**.

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
cp .env.example .env      # fill in the values
docker compose up --build
```

Add the starting data (in a second terminal):

```bash
docker compose exec server node src/db/seed.js
```

Open http://localhost:8080

## Run Tests

```bash
cd server && npm test
cd client && npm test
```
