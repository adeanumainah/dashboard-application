# Role-Based Dashboard Application

A web-based dashboard application developed as part of a Junior Developer technical test.

The application provides user authentication, role-based access control (RBAC), office-level data restrictions, dashboard visualization, component library access, and user management.

## Features

- User authentication and logout.
- Secure password hashing using Argon2.
- Dashboard with charts and transaction tables.
- Role-Based Access Control (RBAC).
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
dashboard-application/
├── backend-am/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── src/
│   │   ├── api/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── ...
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── pnpm-lock.yaml
│
├── frontend-am/
│   ├── public/
│   ├── src/
│   ├── .gitignore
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
git clone https://github.com/adeanumainah/dashboard-application.git
cd dashboard-application
```

### 2. Database Setup

Create a new PostgreSQL database named `alexa_test_db`.

Using a PostgreSQL administrator account, execute the following files in order:

1. `backend-am/database/schema.sql` — creates the application role, tables, indexes, database privileges, and Row-Level Security policy.
2. Set the password for the application database role:

```sql
ALTER ROLE alexa_app WITH PASSWORD 'your_database_password';
```

Use the same password configured in the backend `.env` file.

3. Execute `backend-am/database/seed.sql` — inserts the initial data, including:
   - 2 offices (Jakarta and Surabaya).
   - 4 access permissions.
   - 4 dummy user accounts.
   - User-permission assignments.
   - User-office assignments.
   - 6 dashboard sample records.

**Important:** Run `schema.sql` and `seed.sql` using a PostgreSQL administrator account. The SQL files are intended for a fresh database setup.

**Note:** The `src/scripts/seedUsers.js` file is provided as an alternative JavaScript-based user seeding script. It is not required for the standard database setup because all initial users, permissions, and office assignments are already included in `database/seed.sql`. Do not run this script when following the standard setup instructions.

### 3. Backend Configuration

Open the `backend-am` directory.

Copy `.env.example` to `.env` and configure the database credentials and JWT secret.

Example:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=alexa_test_db
DB_USER=alexa_app
DB_PASSWORD=your_database_password
JWT_SECRET=your_jwt_secret
SERVER_PORT=5000
```

Install dependencies and start the backend:

```bash
pnpm install
pnpm dev
```

Backend URL: `http://localhost:5000`

### 4. Frontend Setup

Open another terminal in the `frontend-am` directory.

Install dependencies and start the frontend:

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
- Database initialization using `schema.sql` and `seed.sql` on a fresh database.

---

Developed as part of a Junior Developer technical test.

