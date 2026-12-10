# Role-Based Dashboard Application

A web-based dashboard application developed as part of a technical test.

The application provides user authentication, role-based access control (RBAC), office-level data restrictions, dashboard visualization, component library access, and user management.

## Features

- User authentication and logout.
- Secure password hashing using Argon2.
- Dashboard with charts and transaction tables.
- Role-based access control (RBAC).
- Office-level data restrictions using PostgreSQL Row-Level Security (RLS).
- Component Library.
- User Management with add, edit, delete, and permission assignment.
- Responsive user interface.

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React

### Backend
- Node.js
- Express.js
- PostgreSQL
- Argon2
- JSON Web Token (JWT)
- Cookie Parser

## Project Structure

```text
alexa-dashboard/
├── backend-am/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seedDashboard.sql
│   ├── src/
│   │   ├── api/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── scripts/
│   │       └── seedUsers.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── pnpm-lock.yaml
│
├── frontend-am/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── pnpm-lock.yaml
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Requirements

- Node.js
- pnpm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone REPOSITORY_URL
cd alexa-dashboard
```

### 2. Database Setup

1. Create a PostgreSQL database named `alexa_test_db`.
2. Execute `backend-am/database/schema.sql` using a PostgreSQL admin account.
3. Configure the database role and password according to the backend environment configuration.
4. Copy `backend-am/.env.example` to `backend-am/.env` and update the configuration values.
5. Install backend dependencies and run the user seeding script:

```bash
cd backend-am
pnpm install
node src/scripts/seedUsers.js
```

6. Execute `database/seedDashboard.sql` to insert the dashboard sample data.

**Note:** The SQL schema and seed scripts are intended for a fresh database setup.

### 3. Run the Backend

Inside the `backend-am` directory:

```bash
pnpm install
pnpm dev
```

Backend URL: `http://localhost:5000`

### 4. Run the Frontend

Open another terminal inside the `frontend-am` directory:

```bash
pnpm install
pnpm dev
```

Frontend URL: `http://localhost:5173`

## Dummy Accounts

| Role | Username | Password |
|---|---|---|
| Superadmin | `superadmin` | `Admin123!` |
| User 2 | `user2` | `User2123!` |
| User 3 | `user3` | `User3123!` |
| User 4 | `user4` | `User4123!` |

## Access Permissions

| Feature | Superadmin | User 2 | User 3 | User 4 |
|---|---|---|---|---|
| Dashboard Chart | Yes | Yes | No | Yes |
| Dashboard Table | Yes | No | Yes | Yes |
| Component Library | Yes | No | No | Yes |
| User Management | Yes | No | No | No |
| Office Access | All Offices | Jakarta | Surabaya | All Offices |

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get authenticated user |
| POST | `/api/auth/logout` | User logout |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/chart` | Get dashboard chart data |
| GET | `/api/dashboard/table` | Get dashboard table data |

### Component Library

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/components` | Get component library data |

### User Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Get all users |
| POST | `/api/users` | Create a user |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |

Protected endpoints require authentication and the appropriate permissions.

## Security

- Passwords are hashed using Argon2.
- JWT authentication uses HttpOnly cookies.
- Backend middleware validates authentication and user permissions.
- PostgreSQL RLS restricts dashboard data based on assigned office access.
- Sensitive environment variables are excluded from version control.

## Testing

The application was tested using all four dummy accounts.

Testing includes:

- Login and logout.
- Authentication and session validation.
- Dashboard chart and table permissions.
- Component Library access.
- User Management authorization.
- Office-level data restrictions.
- User creation, update, and deletion.
- Backend API authorization.

---

Developed as part of a Junior Developer technical test.