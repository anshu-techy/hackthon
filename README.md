# Smart Curriculum Activity & Attendance App

Production-style monorepo with a **Node.js + Express + MongoDB** API (JWT, Socket.io, QR attendance) and a **React + Vite + Tailwind** client (Chart.js, dark mode, CSV export).

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [MongoDB](https://www.mongodb.com/) running locally or a connection URI (MongoDB Atlas)

## 1. Backend setup (`server/`)

```bash
cd server
cp .env.example .env
# Edit .env: MONGODB_URI, JWT_SECRET, PORT=5000, CLIENT_URL=http://localhost:5173
npm install
npm run seed
npm run dev
```

The API listens on `http://localhost:5000` by default. Health check: `GET http://localhost:5000/api/health`.

### First admin user

- Register once with role **Admin** if no admin exists yet (the API blocks further open admin registration after the first admin).
- Or register a normal user and temporarily change `role` in the database to `admin`.

### Seed data

`npm run seed` inserts sample **Activity** documents used by the smart suggestion engine.

## 2. Frontend setup (`client/`)

```bash
cd client
cp .env.example .env
# Optional: VITE_API_URL and VITE_SOCKET_URL if not using the Vite dev proxy
npm install
npm run dev
```

Open `http://localhost:5173`. In development, Vite proxies `/api` and `/socket.io` to the backend on port 5000 (see `client/vite.config.js`).

## 3. Demo workflow

1. **Admin**: Register admin → create timetable rows (pick teachers from the list) → assign **class group** to student users.
2. **Teacher**: Register → add timetable rows for your classes (same **class group** string as students, e.g. `CS-2024-A`).
3. **Student**: Register with matching **class group** → open **Timetable** / **Dashboard** → teacher starts a session from **Teacher dashboard** → student opens **Scan QR** (or follows QR link) → marks attendance.
4. Teacher sees **live roster** updates over Socket.io; **Export CSV** downloads attendance for that session.

## Project structure

```
hackthon/
├── server/src
│   ├── config/          # Mongo connection
│   ├── controllers/     # MVC controllers
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── middleware/      # JWT + RBAC
│   ├── services/        # Suggestions, free time, notifications
│   ├── socket/          # Socket.io auth + rooms
│   └── index.js         # HTTP + Socket.io entry
└── client/src
    ├── api.js           # Axios instance
    ├── context/         # Auth + theme
    ├── components/
    ├── pages/
    └── hooks/useSocket.js
```

## API overview

| Area            | Prefix                 |
|----------------|------------------------|
| Auth           | `/api/auth`            |
| Attendance     | `/api/attendance`      |
| Timetable      | `/api/timetable`       |
| Activities     | `/api/activities`      |
| Dashboards     | `/api/dashboard`       |
| Notifications  | `/api/notifications`   |
| Admin          | `/api/admin`           |

All protected routes expect `Authorization: Bearer <jwt>`.

## Production notes

- Use a strong `JWT_SECRET` and HTTPS.
- Set `CLIENT_URL` to the deployed SPA origin for CORS and QR deep links.
- Build the client with `npm run build` and serve `client/dist` behind the same host or configure `VITE_API_URL` / `VITE_SOCKET_URL` for the API origin.
