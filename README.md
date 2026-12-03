# TaskFlow

TaskFlow is a responsive daily task management system built with React, Node.js, Express, MySQL, REST APIs, and Bootstrap. The repository is split into independent frontend and backend applications.

## Project structure

```text
TaskFlow/
├── frontend/       React + Vite dashboard
├── backend/        Express REST API
│   └── database/   MySQL schema and sample data
└── package.json    Convenience scripts
```

## 1. Database setup

Create the database and sample tasks with MySQL:

```bash
mysql -u root -p < backend/database/schema.sql
```

## 2. Environment setup

Copy `backend/.env.example` to `backend/.env` and update the MySQL password if required. The frontend defaults to `http://localhost:5000/api`; copy `frontend/.env.example` to `frontend/.env` only when you need a different API URL.

## 3. Install and run

```bash
npm install
npm run install:all
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

If the API is unavailable, the frontend opens in clearly labeled preview mode with sample tasks. CRUD changes in preview mode last only until refresh.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/tasks` | List and filter tasks |
| GET | `/api/tasks/stats` | Task counts by status |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| PATCH | `/api/tasks/:id/status` | Change task status |
| DELETE | `/api/tasks/:id` | Delete a task |

