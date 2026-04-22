# Project Index - WhatsApp Blast UPJ

Last updated: 2026-04-08 (Asia/Jakarta)

## 1) Top-level structure

```
/
|- backend/                Node.js + Express + Prisma API
|- frontend/               React + Vite app
|- run-backend-dev.bat     Shortcut run backend dev mode
|- run-frontend-dev.bat    Shortcut run frontend dev mode
|- upj_user_flow_campaign.svg
`- upj_whatsapp_blast_architecture.svg
```

## 2) Backend index (`backend/`)

### 2.1 Key folders

```
backend/
|- src/
|  |- app.js               Express middleware and route mounting
|  |- index.js             Server entry point
|  |- config/              env, database, redis, queue config
|  |- routes/              Route definitions
|  |- controllers/         HTTP layer
|  |- services/            Business logic
|  |- middleware/          Auth, validation, error handler, limiter
|  |- queues/              Bull queue processor
|  |- utils/               Logger, response helpers, validators
|  `- constants/           App constants
|- prisma/
|  |- schema.prisma        Data model
|  |- seed.js              Seed script
|  `- migrations/          DB migrations
|- logs/
|- uploads/
|- .env.example
|- README.md
|- QUICKSTART.md
|- STRUCTURE.md
`- SECURITY_*.md
```

### 2.2 Entry points and config

- Runtime entry: `backend/src/index.js`
- Express app: `backend/src/app.js`
- Main router prefix: `/api/v1`
- Health check: `GET /api/v1/health`

### 2.3 API route map

All routes are under `/api/v1`.

- Auth: `/auth`
- Campaigns: `/campaigns`
- Templates: `/templates`
- Contacts: `/contacts`
- Messages: `/messages`
- Dashboard: `/dashboard`

Discovered endpoints:

- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh`
- `GET /auth/me`
- `POST /campaigns`
- `GET /campaigns`
- `GET /campaigns/:id`
- `PATCH /campaigns/:id`
- `POST /campaigns/:id/start`
- `POST /campaigns/:id/pause`
- `POST /campaigns/:id/resume`
- `DELETE /campaigns/:id`
- `POST /templates`
- `GET /templates`
- `GET /templates/:id`
- `PATCH /templates/:id`
- `POST /templates/:id/approve`
- `POST /templates/:id/reject`
- `DELETE /templates/:id`
- `POST /contacts/groups`
- `GET /contacts/groups`
- `GET /contacts/groups/:id`
- `DELETE /contacts/groups/:id`
- `POST /contacts/import`
- `POST /contacts/add-to-campaign`
- `GET /contacts`
- `GET /messages`
- `GET /messages/campaign/:campaignId/stats`
- `GET /messages/queue/stats`
- `GET /dashboard/stats`
- `GET /dashboard/campaign/:campaignId/metrics`
- `GET /dashboard/campaign/:campaignId/trends`

### 2.4 Backend scripts (`backend/package.json`)

- `npm run dev` -> run with nodemon
- `npm run start` -> run production mode
- `npm run prisma:generate`
- `npm run prisma:migrate`
- `npm run prisma:studio`
- `npm run seed`

## 3) Frontend index (`frontend/`)

### 3.1 Key folders

```
frontend/
|- src/
|  |- main.tsx             React root mount
|  |- App.tsx              Router and protected routes
|  |- api/client.ts        API client
|  |- context/AuthContext.tsx
|  |- hooks/useQueries.ts
|  |- layouts/MainLayout.tsx
|  |- pages/               Login, Dashboard, Campaigns, Templates, Contacts
|  |- components/Common.tsx
|  `- style.css
|- public/
|- index.html
|- vite.config.ts
|- tailwind.config.js
`- package.json
```

### 3.2 Frontend route map

- `/login`
- `/dashboard`
- `/campaigns`
- `/templates`
- `/contacts`
- `/` redirects to `/dashboard`

### 3.3 Frontend scripts (`frontend/package.json`)

- `npm run dev`
- `npm run build`
- `npm run preview`

## 4) Quick run

From project root:

- Backend: `cd backend && npm run dev`
- Frontend: `cd frontend && npm run dev`

Or use batch shortcuts at root:

- `run-backend-dev.bat`
- `run-frontend-dev.bat`

## 5) Notes

- Repository currently contains `node_modules/` under both backend and frontend.
- For code search/indexing, exclude these folders to keep results fast and focused.
- Existing backend docs are detailed in `backend/README.md`, `backend/QUICKSTART.md`, and `backend/STRUCTURE.md`.
