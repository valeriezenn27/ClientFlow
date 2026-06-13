# ClientFlow

A full-stack **client and project management** app — track clients, projects, tasks, time logs, and invoices with role-based access and a clean dashboard.

Built with **Node.js / Express**, **Prisma**, **PostgreSQL**, **React 18**, **TypeScript**, and **Tailwind CSS**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, React Router v6 |
| Forms | React Hook Form + Zod |
| HTTP | Axios |
| Charts | Recharts |
| Backend | Node.js, Express, TypeScript |
| ORM | Prisma |
| Database | PostgreSQL ≥ 14 |
| Auth | JWT |
| CI | GitHub Actions |

---

## Project Structure

```
ClientFlow/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       └── index.ts
├── frontend/
│   └── src/
│       ├── components/layout/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── types/
└── .github/workflows/ci.yml
```

---

## Local Setup

### Requirements

- Node.js ≥ 20
- PostgreSQL ≥ 14
- npm

---

### 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/ClientFlow.git
cd ClientFlow
```

---

### 2. Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` — fill in your real values:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/clientflow"
JWT_SECRET="run: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

```bash
npm install
npx prisma migrate dev --name init   # creates tables
npx prisma db seed                   # loads demo data (optional)
npm run dev                          # starts on http://localhost:3001
```

---

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# .env already set to: VITE_API_URL=http://localhost:3001/api
npm install
npm run dev    # starts on http://localhost:5173
```

---

## Demo Accounts

After running `npx prisma db seed`, use these to log in.  
**Password for all accounts: `Admin123!`**

| Role | Email |
|------|-------|
| Admin | admin@clientflow.dev |
| Project Manager | pm@clientflow.dev |
| Developer | dev@clientflow.dev |
| Client | client@clientflow.dev |

---

## Environment Variables

> ⚠️ **Never commit `.env` files.** Only `.env.example` files are tracked.

### `backend/.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | Random secret for signing tokens |
| `JWT_EXPIRES_IN` | | Token expiry, default `7d` |
| `PORT` | | API port, default `3001` |
| `NODE_ENV` | | `development` or `production` |
| `CORS_ORIGIN` | | Frontend URL allowed by CORS |

### `frontend/.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | ✅ | Backend API base URL |

---

## Pages

| Route | Description |
|-------|-------------|
| `/login` | Sign in |
| `/register` | Create account |
| `/dashboard` | Stats + charts |
| `/clients` | Manage clients |
| `/projects` | Project list |
| `/projects/:id` | Project detail — tasks, time logs, invoices |
| `/tasks` | All tasks |
| `/timelogs` | Time entries |
| `/invoices` | Invoice list |
| `/invoices/:id` | Printable invoice |
| `/audit-logs` | Admin audit trail |

---

## API Reference

Base URL: `http://localhost:3001/api`  
Swagger UI: `http://localhost:3001/api-docs`

All endpoints except `/auth/*` require:
```
Authorization: Bearer <token>
```

```
POST   /api/auth/register
POST   /api/auth/login

GET    /api/clients              POST   /api/clients
GET    /api/clients/:id          PUT    /api/clients/:id       DELETE /api/clients/:id

GET    /api/projects             POST   /api/projects
GET    /api/projects/:id         PUT    /api/projects/:id      DELETE /api/projects/:id

GET    /api/tasks                POST   /api/tasks
PATCH  /api/tasks/:id/status

GET    /api/timelogs             POST   /api/timelogs

GET    /api/invoices             POST   /api/invoices
GET    /api/invoices/:id         PATCH  /api/invoices/:id/status

GET    /api/dashboard/stats

GET    /api/audit-logs

GET    /api/users
```

---

## CI/CD

GitHub Actions runs on push to `main`/`develop` and on PRs to `main`.

- **backend**: installs deps → generates Prisma client → runs migrations → builds TypeScript
- **frontend**: installs deps → runs `vite build`

See `.github/workflows/ci.yml`.

---

## License

MIT
