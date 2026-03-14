# Job Management Portal

A comprehensive web-based platform for managing job listings and applications. The system supports two primary user roles: **Learners** (Job Seekers) and **Recruiters**. It features a modern, responsive UI and a robust data management system utilizing both `localStorage` for immediate client-side persistence and a MySQL backend for shared data.

## 🚀 Key Features

### For Learners
- **Job Search**: Search for jobs by title, description, or tags with a real-time search interface.
- **Job Listings**: View all available jobs with detailed information including salary, location, and company details.
- **Job Application**: Apply for jobs directly through the portal with a streamlined application form.
- **Application Tracking**: View "My Applications" to track the status of submitted applications.

### For Recruiters
- **Authentication**: Secure login for recruiters to access management tools.
- **Job Management**: Create, edit, and delete job postings.
- **Applicant Tracking**: View a list of applicants for posted jobs and manage their application status.
- **Dashboard**: A dedicated workspace for managing the entire hiring pipeline.

## 🛠️ Technology Stack

- **Frontend**:
  - HTML5 & CSS3 (Modern, responsive design with glassmorphism effects)
  - Vanilla JavaScript
  - [Font Awesome](https://fontawesome.com/) for iconography
  - `localStorage` for state management and fallback data persistence
- **Backend**:
  - [Node.js](https://nodejs.org/) & [Express](https://expressjs.com/)
  - [MySQL](https://www.mysql.com/) for persistent data storage
  - [JWT (JSON Web Tokens)](https://jwt.io/) & [Bcrypt](https://github.com/kelektiv/node.bcrypt.js) for secure authentication
  - [dotenv](https://github.com/motdotla/dotenv) for environment variable management

## 📂 Project Structure

```text
Job-management/
├── backend/            # Express server and database logic
│   ├── db/             # Database connection and scripts
│   ├── .env            # Environment variables (DB config, Secrets)
│   ├── server.js       # Main entry point for the backend
│   └── package.json    # Backend dependencies
├── frontend/           # Static frontend files
│   ├── index.html      # Homepage
│   ├── jobs.html       # Job browsing page
│   ├── recruiter.html  # Recruiter dashboard
│   ├── shared.js       # Shared utility functions and storage helpers
│   ├── style.css       # Unified design system
│   └── ...             # Other functional modules
└── README.md           # Project documentation
```

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server

### 1. Database Configuration
1. Create a MySQL database named `careerpath`.
2. Update the `.env` file in the `backend/` directory with your database credentials:
   ```env
   DB_HOST=localhost
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_NAME=careerpath
   JWT_SECRET=your_secure_secret
   ```

### 2. Install Dependencies
Navigate to the `backend/` directory and install the required NPM packages:
```bash
cd backend
npm install
```

### 3. Run the Application
Start the backend server:
```bash
npm start
```
The application will be accessible at `http://localhost:3000`. The frontend is served statically from the backend server.

## 💾 Data Persistence Note
The system uses a hybrid approach:
- **Primary**: MySQL Database (via the `/api` routes in `server.js`).
- **Secondary/Fallback**: `localStorage` (managed via `shared.js`). This ensures that basic functionality like job listings and applications works even during local development or when the backend is offline.

---
*Developed as part of the Rebelitech Career Path Portal.*
