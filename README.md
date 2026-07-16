# Daily Work Tracker

A modern full-stack application to track your daily work tasks with analytics, calendar view, and history.

## Tech Stack

- **Frontend:** Angular 20, Tailwind CSS, Chart.js, Angular Signals, Reactive Forms
- **Backend:** Node.js, Express.js, MSSQL
- **Database:** SQL Server (`testivf`)

## Prerequisites

- Node.js 18+
- SQL Server with the `testivf` database
- SQL Server Authentication credentials

## Database Setup

1. Connect to your SQL Server instance (e.g. via SSMS).
2. Run the schema script:

```sql
-- Execute: backend/database/schema.sql
```

## Backend Setup

1. Navigate to the backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file from the example:

```bash
copy .env.example .env
```

4. Update `.env` with your SQL Server credentials:

```env
DB_SERVER=208.91.198.59
DB_USER=satish
DB_PASSWORD=your_password_here
DB_NAME=testivf
PORT=3000
```

5. Start the API server:

```bash
npm start
```

The API runs at `http://localhost:3000`.

## Frontend Setup

1. Navigate to the frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm start
```

The app runs at `http://localhost:4200` and proxies API calls to the backend.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (with filters) |
| GET | `/api/tasks/today` | Get today's tasks |
| GET | `/api/tasks/history` | Get previous day tasks |
| GET | `/api/tasks/by-date?date=YYYY-MM-DD` | Get tasks by date |
| GET | `/api/dashboard` | Dashboard analytics |
| POST | `/api/task` | Create a task |
| PUT | `/api/task/:id` | Update a task |
| DELETE | `/api/task/:id` | Delete a task |
| PUT | `/api/task/complete/:id` | Mark task complete |
| POST | `/api/task/duplicate/:id` | Duplicate a task |

## Features

- Add, edit, delete, complete, and duplicate tasks
- Search and filter by status, priority, category, and date
- Dashboard with stats cards, progress bar, and Chart.js charts
- Monthly calendar view with task count dots
- History page with date range filters and Excel export
- Dark mode toggle
- Auto-save draft for new tasks
- Keyboard shortcuts: `Ctrl+S` (save), `Ctrl+Enter` (complete first pending task)
- Responsive mobile layout with glassmorphism UI

## Project Structure

```
tracker/
├── backend/
│   ├── config/dbconfig.js
│   ├── controllers/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── server.js
└── frontend/
    └── src/app/
        ├── components/
        ├── models/
        ├── pages/
        └── services/
```
