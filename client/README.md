# Slotlify – Frontend

React app for booking clinic appointments. Talks to the Slotlify Express API.

**Stack:** React 19 · React Router 8 · Tailwind CSS 4 · Vite · Vitest + React Testing Library

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 (the API must be running on port 4000)
npm test           # 22 component and unit tests
npm run lint
npm run build      # production build in dist/
```

In development, Vite forwards every `/api` request to `http://localhost:4000` (see `vite.config.js`).
In production, set `VITE_API_URL` to the backend's address **before building**.

## Pages

| URL | Page | Who |
|---|---|---|
| `/` | Services, with search and clinic hours | Everyone |
| `/login`, `/register` | Log in / create an account | Everyone |
| `/book/:serviceId` | Pick a date → pick a time → confirm | Logged in |
| `/my-bookings` | Upcoming and past bookings, cancel | Logged in |
| `/admin/bookings` | All bookings, filter by date/status, cancel | Admin |
| `/admin/services` | Add, edit, activate/deactivate services | Admin |
| `/admin/hours` | Weekly opening hours | Admin |

## Folder structure

```
src/
├── main.jsx                 Router + AuthProvider around the app
├── App.jsx                  All routes
├── api/                     One file per backend area; client.js handles tokens and errors
├── context/                 AuthContext (the shared "box") + AuthProvider (fills it)
├── hooks/                   useAuth, useApiData (shared loading logic), useServices,
│                            useSlots, useMyBookings, useDebounce
├── components/
│   ├── layout/              Layout, Navbar
│   ├── routing/             ProtectedRoute, AdminRoute
│   ├── ui/                  Button, Input, Alert, Modal, Loader, ErrorMessage, EmptyState
│   ├── services/            ServiceCard, ServiceForm, ClinicHours
│   ├── booking/             DateSelector, SlotPicker, BookingSummary
│   ├── bookings/            BookingCard, BookingList, StatusBadge, CancelBookingModal
│   └── admin/               WorkingHoursForm
├── pages/                   One component per route (pages/admin for admin pages)
├── utils/                   Formatting (₹, dates, times), date maths, API error parsing
└── test/                    Test setup and helpers
```

**Rule of thumb used throughout:** pages load data and hold state; components receive props and display them.
