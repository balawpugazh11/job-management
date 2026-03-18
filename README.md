# Job Management Portal

A lightweight full-stack job board application built with:
- **Backend:** Node.js + Express + MySQL (`mysql2`)
- **Frontend:** Plain HTML/CSS/JavaScript (served statically by Express)

The app lists approved jobs, shows job details in a modal, and tracks view/application counters through API endpoints.

## Repository Structure

```text
.
├── backend/
│   ├── server.js        # Express server + API + static frontend hosting
│   ├── package.json     # Backend dependencies/scripts
│   ├── db_test.js       # Simple MySQL root password connectivity helper
│   └── out.log          # Runtime log output
├── frontend/
│   ├── index.html       # Main UI shell
│   ├── app.js           # Client logic, rendering, API calls, modal behavior
│   └── style.css        # Styling for layout/components
└── README.md
```

## Features

- Serves a responsive jobs UI from `frontend/`.
- Fetches jobs from `GET /api/jobs`.
- Opens a details modal and fetches `GET /api/jobs/:id` when needed.
- Applies to a job with `POST /api/jobs/:id/apply`.
- Tracks:
  - `view_count` (incremented on job detail request)
  - `application_count` (incremented on apply request)
- Falls back to built-in sample jobs on the frontend if API fetch fails.
- Supports **Grid** and **List** views.

## Prerequisites

- Node.js 18+ (recommended)
- npm
- MySQL server accessible at `localhost`

## Setup

1. Install backend dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Configure database connection in `backend/server.js`:

   ```js
   const dbConnection = mysql.createConnection({
     host: 'localhost',
     user: 'root',
     password: 'password',
     database: 'careerpath'
   });
   ```

   Update values to match your environment.

3. Ensure your MySQL database contains expected tables/columns used by queries:
   - `jobs`
   - `job_roles`

## Running the App

From `backend/`:

```bash
npm start
```

Then open:

- `http://localhost:3000`

The backend also serves frontend assets automatically.

## API Endpoints

### `GET /api/jobs`
Returns approved jobs, joined with role name:
- filters `jobs.status = 'APPROVED'`
- joins `job_roles` on `jobs.job_role_id = job_roles.id`
- orders by newest (`created_at DESC`)

### `GET /api/jobs/:id`
- increments `view_count`
- returns one job with role name
- returns `404` if not found

### `POST /api/jobs/:id/apply`
- increments `application_count`
- returns `{ message, apply_url }`
- returns `404` if job not found

## Frontend Behavior

- On load, the client tries `/api/jobs`; if unavailable, it keeps sample data.
- Clicking **View Details** opens a modal with full job information.
- Clicking **Apply** calls backend apply endpoint and opens returned URL in a new tab.
- Modal can be closed with the X button or by clicking outside the modal.

## Notes / Current Limitations

- `backend/db_test.js` tries a hardcoded list of root passwords; it is a local troubleshooting utility and should not be used in production.
- No authentication/authorization is implemented.
- No environment variable management is implemented yet.
- No formal backend/frontend test suite is configured.

## Suggested Next Improvements

- Move DB credentials to environment variables (`.env`).
- Add migration/schema scripts and seed data.
- Add input validation and stronger error handling.
- Add tests for API routes.
- Add linting/formatting and CI checks.
