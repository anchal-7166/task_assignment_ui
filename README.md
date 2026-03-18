## Task Management System

A full-stack task management application built with **Node.js + TypeScript** (backend) and **Next.js 14 App Router + TypeScript** (frontend), using **Redux Toolkit** for state management and **PostgreSQL** as the database.



## Project Overview

TaskFlow is a full-stack task management system that allows users to:

- Register and log in securely
- Create, view, edit, and delete personal tasks
- Filter tasks by status and priority
- Search tasks by title or description
- Track progress through a visual dashboard

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| TypeScript | Type safety |
| Prisma ORM | Database access layer |
| PostgreSQL | Relational database |
| JWT | Access & refresh token authentication |
| bcryptjs | Password hashing |
| express-validator | Request validation |
| helmet | Security headers |
| cors | Cross-origin resource sharing |
| express-rate-limit | Rate limiting |

### Frontend
| Technology | Purpose |
|---|---|
| Next.js 14 (App Router) | React framework with file-based routing |
| TypeScript | Type safety |
| Redux Toolkit | State management |
| React Redux | Connect Redux to React components |
| Axios | HTTP client with interceptors |
| react-hot-toast | Toast notifications |
| CSS Modules | Scoped component styling |
| lucide-react | Icon library |
| date-fns | Date formatting |

---

## Folder Structure

### Backend

```
backend/
├── prisma/
│   └── schema.prisma          # Database schema (User, Task, RefreshToken)
├── src/
│   ├── controllers/
│   │   ├── auth.controller.ts # Login, register, refresh, logout, getMe
│   │   └── task.controller.ts # CRUD + toggle + stats
│   ├── middleware/
│   │   ├── auth.middleware.ts  # JWT guard — protects routes
│   │   └── validate.middleware.ts # express-validator error handler
│   ├── routes/
│   │   ├── auth.routes.ts     # /auth/* route definitions
│   │   └── task.routes.ts     # /tasks/* route definitions
│   ├── utils/
│   │   ├── jwt.utils.ts       # Token generation and verification
│   │   └── response.utils.ts  # Standardized API response helpers
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   ├── app.ts                 # Express app (middleware, routes, error handling)
│   └── server.ts              # Entry point — starts HTTP server
├── .env.example
├── package.json
└── tsconfig.json
```

### Frontend

```
frontend/
├── app/                       # Next.js App Router (UI Layer)
│   ├── globals.css            # CSS variables and design tokens
│   ├── layout.tsx             # Root layout — Redux Provider + Toaster
│   ├── page.tsx               # Root redirect (/ → /dashboard or /auth/login)
│   ├── auth/
│   │   ├── layout.tsx         # Auth layout — split screen (branding + form)
│   │   ├── login/
│   │   │   ├── page.tsx       # Login page
│   │   │   └── login.module.css
│   │   └── register/
│   │       ├── page.tsx       # Register page with password strength
│   │       └── register.module.css
│   └── dashboard/
│       ├── layout.tsx         # Sidebar layout + auth guard
│       ├── page.tsx           # Dashboard home — stats + recent tasks
│       ├── home.module.css
│       └── tasks/
│           ├── page.tsx       # Full task list — CRUD + filter + pagination
│           └── tasks.module.css
├── components/                # Reusable UI components
│   ├── TaskCard.tsx           # Task card (grid view)
│   ├── TaskCard.module.css
│   ├── TaskModal.tsx          # Create / Edit task modal
│   ├── TaskModal.module.css
│   ├── DeleteDialog.tsx       # Delete confirmation dialog
│   ├── DeleteDialog.module.css
│   ├── FilterBar.tsx          # Search + filter + sort controls
│   ├── FilterBar.module.css
│   ├── Pagination.tsx         # Page navigation
│   └── Pagination.module.css
├── store/                     # State Layer — Redux Toolkit
│   ├── store.ts               # configureStore + typed hooks
│   ├── authSlice.ts           # Auth state + async thunks
│   ├── taskSlice.ts           # Task state + async thunks
│   └── ReduxProvider.tsx      # Wraps app with Redux <Provider>
├── lib/
│   └── apiClient.ts           # Axios instance + token refresh interceptor
├── types/
│   └── index.ts               # All TypeScript interfaces and types
├── .env.example
├── next.config.js
├── package.json
└── tsconfig.json
```

---

## Backend Setup

### Prerequisites

- Node.js v18+
- PostgreSQL running locally or a cloud database (e.g. Neon)

### Steps

**1. Navigate to the backend folder**
```bash
cd backend
```

**2. Install dependencies**
```bash
npm install
```

**3. Create environment file**
```bash
cp .env.example .env
```

**4. Edit `.env` with your values**
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/taskflow"
JWT_ACCESS_SECRET=your-secret-access-key
JWT_REFRESH_SECRET=your-secret-refresh-key
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
CORS_ORIGIN=http://localhost:3000
```

**5. Generate Prisma client**
```bash
npx prisma generate
```

**6. Push schema to database (creates all tables)**
```bash
npx prisma db push
```

**7. Start development server**
```bash
npm run dev
```

Backend runs at: `http://localhost:5000`

Health check: `http://localhost:5000/health`

---

## Frontend Setup

### Prerequisites

- Node.js v18+
- Backend server running

### Steps

**1. Navigate to the frontend folder**
```bash
cd frontend
```

**2. Install dependencies**
```bash
npm install
```

**3. Create environment file**
```bash
cp .env.example .env.local
```

**4. Edit `.env.local`**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

**5. Start development server**
```bash
npm run dev
```

Frontend runs at: `http://localhost:3000`

---

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Login and receive tokens | No |
| POST | `/auth/refresh` | Get new access token using refresh token | No |
| POST | `/auth/logout` | Invalidate refresh token | No |
| GET | `/auth/me` | Get current logged-in user | Yes |

### Tasks

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| GET | `/tasks` | Get all tasks (paginated, filtered, searchable) | Yes |
| POST | `/tasks` | Create a new task | Yes |
| GET | `/tasks/stats` | Get task counts by status | Yes |
| GET | `/tasks/:id` | Get a single task | Yes |
| PATCH | `/tasks/:id` | Update a task | Yes |
| DELETE | `/tasks/:id` | Delete a task | Yes |
| PATCH | `/tasks/:id/toggle` | Cycle task status (PENDING → IN_PROGRESS → COMPLETED) | Yes |

### Query Parameters for `GET /tasks`

| Parameter | Example | Description |
|---|---|---|
| `page` | `?page=2` | Page number (default: 1) |
| `limit` | `?limit=20` | Items per page (max: 50, default: 10) |
| `status` | `?status=PENDING` | Filter by status |
| `priority` | `?priority=HIGH` | Filter by priority |
| `search` | `?search=meeting` | Search in title and description |
| `sortBy` | `?sortBy=dueDate` | Sort field |
| `sortOrder` | `?sortOrder=asc` | Sort direction (asc or desc) |

### Example Request & Response

**POST /auth/login**
```json
// Request body
{
  "email": "user@example.com",
  "password": "Password123"
}

// Response
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "clx123abc",
      "name": "Jane Doe",
      "email": "user@example.com",
      "createdAt": "2025-01-01T00:00:00.000Z"
    },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

---

## Architecture

### Backend — MVC Pattern

```
Request → Route → Middleware → Controller → Database → Response
```

- **Routes** define endpoints and apply validation rules
- **Middleware** handles auth guards and input validation
- **Controllers** contain business logic and database queries
- **Utils** provide reusable JWT and response helpers

### Frontend — Layered Architecture

```
UI (pages + components)
        ↓  dispatch(action)
  State Layer (Redux slices)
        ↓  apiClient.get/post/patch/delete
   HTTP Client (apiClient.ts)
        ↓
    Backend API
```

| Layer | Location | Responsibility |
|---|---|---|
| UI Layer | `app/` + `components/` | Render UI, dispatch Redux actions |
| State Layer | `store/` | Hold app state, make API calls via axios |
| HTTP Client | `lib/apiClient.ts` | Axios instance with token auto-refresh |

### Token Strategy

- **Access Token** — short-lived (15 min), sent in `Authorization: Bearer` header on every request
- **Refresh Token** — long-lived (7 days), stored in database, used to silently get a new access token
- **Auto-refresh** — the axios response interceptor automatically retries failed requests after refreshing the token

---

## Features

### Authentication
- User registration with password strength validation
- Secure login with JWT access and refresh tokens
- Automatic token refresh — users stay logged in without re-authenticating
- Secure logout that invalidates the refresh token on the server

### Task Management
- Create tasks with title, description, status, priority, and due date
- Edit any task field individually
- Delete tasks with confirmation dialog
- Toggle task status through cycle: `PENDING → IN_PROGRESS → COMPLETED`

### Dashboard
- Stats cards showing total, pending, in-progress, and completed counts
- Visual progress bar showing overall completion percentage
- Recent tasks list with quick status overview

### Task List
- Grid view and list view toggle
- Real-time search with 400ms debounce
- Filter by status and priority simultaneously
- Sort by date created, last updated, due date, or title
- Pagination with smart page number display

### UI & UX
- Fully responsive — works on mobile, tablet, and desktop
- Sidebar navigation with mobile drawer
- Toast notifications for all user actions
- Loading states and empty states throughout
- CSS Modules with design tokens — no Tailwind dependency

---

## Environment Variables

### Backend `.env`

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/taskflow` |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens | `your-secret-key` |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | `your-other-secret-key` |
| `ACCESS_TOKEN_EXPIRY` | Access token lifetime | `15m` |
| `REFRESH_TOKEN_EXPIRY` | Refresh token lifetime | `7d` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:3000` |

### Frontend `.env.local`

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:5000` |

---

## Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run compiled production build |
| `npx prisma generate` | Generate Prisma client from schema |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |