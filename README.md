# Student Grievance System

A Web Technology course project for Vishwakarma Institute of Technology, Pune. The system is being built as a professional foundation for managing student grievances through a transparent, structured and maintainable web application.

This repository currently contains the complete Level 0 architecture, Level 1 application foundation, Level 2 database layer and Level 3 authentication foundation. Future levels will add grievance workflows on top of this foundation.

## Project objective

The planned system will eventually support three roles:

- `STUDENT`: submit, track and respond to grievances
- `OFFICER`: investigate assigned grievances and record resolutions
- `ADMIN`: manage assignments, users, categories, departments and reports

The planned grievance lifecycle is:

```text
SUBMITTED -> UNDER REVIEW -> ASSIGNED -> IN PROGRESS -> RESOLVED -> CLOSED
					   ^                 |
					   |--- REOPENED <---|
```

The lifecycle, authentication and business operations are planned for later levels and are not implemented yet.

## Level 0: architecture and decisions

The deployed demo uses a three-layer architecture: the browser runs the React client, the Express API handles requests and business rules, and TiDB stores application data.

```mermaid
flowchart LR
    USERS["Student / Officer / Admin"] --> BROWSER["Browser"]

    subgraph RENDER["Render"]
        FRONTEND["Static site<br/>React + Vite"]
        API["Web service<br/>Node.js + Express<br/>Routes → middleware → controllers → services"]
        FILES["Temporary server disk<br/>uploaded file bytes"]
    end

    TIDB[("TiDB Cloud<br/>MySQL-compatible database")]
    GITHUB["GitHub repository<br/>main + render.yaml"]

    BROWSER -->|"Loads website"| FRONTEND
    BROWSER <-->|"HTTPS REST / JSON<br/>credentialed requests + HTTP-only JWT cookie"| API
    API -->|"TLS via mysql2<br/>accounts, grievances, attachment metadata"| TIDB
    API -->|"Multer stores uploaded files"| FILES
    GITHUB -->|"Deploys frontend and API"| FRONTEND
    GITHUB -->|"Blueprint configuration"| API
```

The frontend and backend are separate applications under `client/` and `server/`. The architecture is designed around separation of concerns, reusable modules, environment-based configuration, centralized error handling and role-based authorization.

### Technology stack

- Frontend: React, Vite, JavaScript, React Router, Axios, CSS and Lucide React
- Backend: Node.js, Express.js and REST API architecture
- Database: TiDB Cloud (MySQL-compatible) through `mysql2`
- Hosting: Render static site and web service, configured through `render.yaml`
- Development: npm and Nodemon
- API testing: Postman can be used with the backend endpoints
- Supporting libraries: bcrypt, JWT authentication, Multer file uploads and Express Validator

Uploaded file metadata is stored in TiDB, while file bytes are stored on the Render API's temporary filesystem and may disappear after a restart or redeploy.

No alternative framework, database or backend stack has been introduced.

## Level 1: implemented foundation

### Frontend

The React client includes:

- Vite application setup with production build support
- React Router configuration in `src/routes/AppRoutes.jsx`
- Responsive public navigation with Home, About, Contact, Login and Register links
- Responsive landing page for the Student Grievance Portal
- Login and registration UI-only forms
- About page describing the purpose and architecture
- Contact/help page with institute support information
- Dashboard placeholder route prepared for future protected functionality
- `ProtectedRoute.jsx` and `RoleRoute.jsx` extension points for later authorization
- Reusable `Button`, `Input`, `Card`, `PageHeader`, `LoadingSpinner` and `ErrorMessage` components
- Reusable `Navbar` and `Footer` layout components
- Centralized Axios service in `src/services/api.js`
- Health API service and placeholders for future auth, student, grievance, admin and notification APIs
- Responsive custom CSS design system with navy, blue, neutral and green academic styling
- Lucide icons instead of emoji or random Unicode symbols
- Environment-based frontend API URL through `VITE_API_URL`

Available frontend routes:

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/login` | UI-only login page |
| `/register` | UI-only registration page |
| `/about` | Project and system overview |
| `/contact` | Help and contact information |
| `/dashboard` | Protected dashboard placeholder |

### Backend

The Express server includes:

- `src/app.js` for Express application setup
- `src/server.js` for starting the HTTP server
- JSON request parsing
- CORS configuration using `CLIENT_URL`
- Environment loading through `dotenv`
- Centralized `errorHandler.js`
- Centralized `notFound.js`
- Health endpoint at `GET /api/health`
- Reusable MySQL connection pool in `src/config/database.js`
- Placeholder route architecture for future modules

The health endpoint returns:

```json
{
  "success": true,
  "message": "Student Grievance API is running"
}
```

Prepared API areas:

```text
/api/auth
/api/students
/api/officers
/api/admin
/api/grievances
/api/departments
/api/categories
/api/notifications
```

These placeholder routes intentionally return a not-implemented response. They do not contain fake business logic or fake data.

### Project hygiene and security foundation

- `.env` and `.env.local` are ignored by Git
- `.env.example` files contain safe placeholder values only
- Database credentials and JWT secrets are not hardcoded
- `node_modules`, build output, logs and uploads are ignored
- Backend errors are returned without exposing production stack traces
- Future database, authentication and upload modules have dedicated directories

## Folder structure

```text
student-grievance-system/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   └── layout/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 20 or newer
- npm
- MySQL 8 or newer for later database work
- Postman for optional API testing

## Environment setup

Create local environment files from the provided examples:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Never commit the local `.env` files.

### Server environment

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=student_grievance_db
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-value
JWT_EXPIRES_IN=1d
COOKIE_NAME=sgs_token
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
JWT_COOKIE_MAX_AGE_MS=86400000
BCRYPT_ROUNDS=12
NODE_ENV=development
```

### Client environment

```env
VITE_API_URL=http://localhost:5000/api
```

## Installation and running

Open two terminals from the project root.

### Backend

```powershell
cd server
npm install
npm run dev
```

The backend runs at `http://localhost:5000`.

### Frontend

```powershell
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Free demo deployment (Render + TiDB Cloud)

The repository includes a Render Blueprint in `render.yaml` for the static React site and Express API. The API uses TiDB Cloud Starter as a MySQL-compatible database. This free-tier setup is intended for a class demo, not a production service with uptime or durability guarantees.

### 1. Push the project to GitHub

Render deploys from a Git repository. Create a GitHub repository and push this project without any `.env` files, passwords, or other secrets. The existing ignore files exclude local environment files, dependencies, uploads, and build output.

### 2. Create and initialize TiDB Cloud

Create a TiDB Cloud Starter instance in MySQL-compatible mode. Keep its credentials private and note its connection host, port, username, and password. Ensure its network access settings permit connections from the API host. TiDB Starter requires TLS.

On a fresh database, run `server/database/schema.sql`, then `server/database/seed.sql` using TiDB's SQL editor or a TLS-enabled MySQL client. The schema already contains the Level 5 fields; do not run `level5_migration.sql` on a fresh database. The seed contains fictional demo student/officer accounts and data; never enter real student information.

### 3. Rotate demo logins and create your administrator

Do this before deploying the public API so the known local seed passwords are no longer valid. From a trusted local terminal, open the `server` directory and run:

Set `CLIENT_URL`, `JWT_SECRET`, `COOKIE_SECURE=true`, `TRUST_PROXY_HOPS=1`, `DB_SSL=true`, and the TiDB `DB_*` values in that terminal before running the commands. First rotate the seeded student/officer passwords, then create the administrator:

```powershell
npm ci
$env:NODE_ENV = 'production'
$env:CLIENT_URL = 'https://grievance-demo-web.onrender.com'
$env:JWT_SECRET = (node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))")
$env:COOKIE_SECURE = 'true'
$env:COOKIE_SAME_SITE = 'none'
$env:TRUST_PROXY_HOPS = '1'
$env:DB_SSL = 'true'
$env:DB_HOST = '<TiDB host>'
$env:DB_PORT = '4000'
$env:DB_USER = '<TiDB username>'
$securePassword = Read-Host 'TiDB password' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
    $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
}
$env:DB_NAME = 'student_grievance_db'
npm run rotate-demo-passwords
npm run create-admin -- demo-admin@example.com "Demo Administrator"
```

Both scripts generate one-time passwords and print them once. Save the credentials privately and share only the accounts needed for your demo with your instructor; never put the generated credentials in this repository. If an administrator password is exposed, reset it from the same trusted terminal with `npm run reset-admin-password -- demo-admin@example.com`; this replaces the password for that existing Admin account. The demo rotation invalidates the well-known local seed passwords on the public database.

### 4. Deploy the Render Blueprint

In Render, create a Blueprint from the GitHub repository and use the repository-root `render.yaml`. When prompted, provide `DB_HOST`, `DB_USER`, and `DB_PASSWORD` from TiDB. The Blueprint sets the TiDB port to `4000`, database name to `student_grievance_db`, and TLS on. It generates a JWT secret, configures secure cookies and the Render proxy, and builds the client with the API host.

Keep the static service name `grievance-demo-web`, because the API CORS origin is configured for `https://grievance-demo-web.onrender.com`. If Render requires a different available service name, update `CLIENT_URL` on the API to the static site's exact HTTPS origin.

### Free-tier limitations

- Render free APIs sleep after 15 minutes without traffic; the first request after sleep can take about a minute.
- TiDB Starter has monthly free quotas; if a quota is reached, new connections can be denied until reset or upgrade.
- Render's free service filesystem is not persistent. Uploaded attachments can disappear after a restart or redeploy; use only disposable demo uploads.
- Public registration and demo data are intended only for fictional coursework examples. Do not collect real personal or grievance information.

## Verification completed

The following Level 1 checks have been completed:

- React client production build passes with `npm run build`
- Client lint passes with `npm run lint`
- Server production-configuration tests pass with `npm test`
- Express server starts with `npm run dev`
- `GET /api/health` is implemented with API and database status reporting
- Vite serves the frontend with HTTP status `200`
- Client-side route fallback such as `/about` serves successfully
- Workspace diagnostics report no errors
- CORS is configured for the local frontend origin

The MySQL pool module is present and reusable. Live schema and seed execution has been verified, and current authentication verification is recorded in the Level 3 testing status below.

## Intentionally not implemented in Level 1

The following belong to Level 4 or later:

- Grievance creation, assignment and status updates
- Comments, timelines and notifications
- Multer file uploads
- Resolution documents and feedback
- Analytics, reports and Recharts dashboards
- Production deployment configuration

The complete Level 2 database schema, seed scripts and database health infrastructure are documented below. Level 3 authentication is documented in its own section.

## Level 2: database architecture

The database is designed around the principle that common account data belongs in `users`, while student and officer-specific data belongs in their profile tables. Administrators are represented by `users.role = 'ADMIN'`; no duplicate administrator table is needed at this stage.

### Database tables

| Table | Purpose |
| --- | --- |
| `users` | Common account, role, contact and password-hash data |
| `students` | Student identity and academic profile data |
| `officers` | Officer employment profile and department assignment |
| `departments` | Database-driven institutional departments |
| `categories` | Department-owned grievance categories |
| `grievances` | Central grievance record and lifecycle timestamps |
| `grievance_updates` | Immutable status-history timeline entries |
| `comments` | Conversation messages attached to a grievance |
| `attachments` | Uploaded-file metadata and storage paths |
| `notifications` | User notifications, optionally linked to a grievance |
| `feedback` | One student rating and comment per grievance |

The schema uses `BIGINT UNSIGNED AUTO_INCREMENT` identifiers, `utf8mb4`, InnoDB foreign keys, timestamps, unique constraints and targeted indexes. `ENUM` is used for the fixed role, priority, status and notification-type values because these values are controlled domain states rather than user-created records. Departments and categories remain normal tables because they are database-driven and may be managed later.

### Relationships and deletion policy

- One user can have at most one student profile or one officer profile through unique `user_id` values.
- A department contains officers and categories.
- A student submits many grievances; a grievance belongs to one student, category and department.
- An assigned officer is optional. Removing an officer reference sets `assigned_officer_id` to `NULL`, preserving the grievance history.
- Grievance updates, comments, attachments, notifications and feedback are dependent records and are removed with their grievance where appropriate.
- Departments, categories, students and comment authors use `RESTRICT` where deletion could damage historical meaning. Accounts and lookup records should normally be deactivated with `is_active` rather than deleted.
- Update authors and attachment uploaders use `SET NULL` so historical records remain when an account is removed.
- A grievance can have at most one feedback record through `UNIQUE (grievance_id)`.

### Important indexes

Unique indexes protect emails, student IDs, employee IDs, department/category names and grievance numbers. Filtering indexes cover grievance student, status, priority, department, category, assigned officer and creation date. Timeline, comment, attachment and notification indexes support joins and chronological views. Notifications also have a composite `(user_id, is_read)` index for unread counts.

### ER diagram

```mermaid
erDiagram
	USERS ||--o| STUDENTS : has
	USERS ||--o| OFFICERS : has
	DEPARTMENTS ||--o{ OFFICERS : contains
	DEPARTMENTS ||--o{ CATEGORIES : contains
	STUDENTS ||--o{ GRIEVANCES : submits
	CATEGORIES ||--o{ GRIEVANCES : categorizes
	DEPARTMENTS ||--o{ GRIEVANCES : handles
	OFFICERS o|--o{ GRIEVANCES : assigned
	GRIEVANCES ||--o{ GRIEVANCE_UPDATES : has
	USERS o|--o{ GRIEVANCE_UPDATES : records
	GRIEVANCES ||--o{ COMMENTS : has
	USERS ||--o{ COMMENTS : writes
	GRIEVANCES ||--o{ ATTACHMENTS : has
	USERS o|--o{ ATTACHMENTS : uploads
	USERS ||--o{ NOTIFICATIONS : receives
	GRIEVANCES o|--o{ NOTIFICATIONS : concerns
	GRIEVANCES ||--o| FEEDBACK : receives
	STUDENTS ||--o{ FEEDBACK : submits
```

### Level 2 implementation changes

- Added `server/database/schema.sql` with the normalized MySQL database, 11 tables, foreign keys, indexes, unique constraints, lifecycle timestamps and rating/file-size checks.
- Added `server/database/seed.sql` with development-only users, student/officer profiles, departments and grievance categories.
- Updated `server/src/config/database.js` to verify connectivity with a real `SELECT 1` query and safely release pooled connections.
- Added `server/src/controllers/healthController.js` for API/database status responses.
- Added `server/src/services/healthService.js` to keep database checks outside route definitions.
- Added `server/src/routes/healthRoutes.js` with `/api/health` and `/api/health/db`.
- Updated `server/src/routes/index.js` to use the new health route/controller/service structure.
- Documented foreign-key deletion policies, indexes, ER relationships and future transaction boundaries.

### Database files

- `server/database/schema.sql` creates the database, tables, constraints, foreign keys and indexes in dependency order.
- `server/database/seed.sql` inserts development departments, categories and one development user for each role, plus student/officer profiles.
- Seed accounts use a bcrypt-compatible development hash only. They are not production credentials and must be replaced before deployment.

### Database setup

1. Start MySQL 8 and create local credentials with permission to create `student_grievance_db`.
2. Copy `server/.env.example` to `server/.env` and set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_NAME`.
3. From the project root, run the schema script with the MySQL client:

```powershell
Get-Content server/database/schema.sql | mysql -h localhost -P 3306 -u root -p
Get-Content server/database/seed.sql | mysql -h localhost -P 3306 -u root -p
```

Replace `root` with the configured database user. The password is entered directly by the MySQL client and is never stored in the command or source code.

### Backend database health

The database connection remains behind the backend. The reusable pool is in `server/src/config/database.js`, and health access follows this path:

```text
route -> healthController -> healthService -> database pool
```

Available endpoints:

- `GET /api/health` reports API and database status together.
- `GET /api/health/db` verifies that the pool can acquire a connection and execute `SELECT 1`.

When MySQL is unavailable, these endpoints return HTTP `503` with `database: "disconnected"` and do not expose credentials or raw database details.

### Future transaction boundaries

Later service methods should use transactions for operations that change multiple records:

- Creating a grievance and its initial `grievance_updates` row
- Assigning an officer and recording the assignment update
- Changing status and recording the old/new status history
- Resolving or closing a grievance and setting lifecycle timestamps
- Creating feedback together with any future resolution confirmation

Level 2 prepared the schema and connection layer. Later student, officer and admin services use these transaction boundaries.

## Level 2 testing status

- Backend JavaScript syntax checks pass.
- Workspace diagnostics report no errors in the new backend files.
- MySQL 8.0 service is installed and running locally.
- All 11 schema tables exist in `student_grievance_db`.
- Seed data is present: 3 users, 1 student, 1 officer, 9 departments and 11 categories.
- `/api/health` and `/api/health/db` both report `database: "connected"`.
- An invalid grievance insert referencing a nonexistent student was rejected with `ER_NO_REFERENCED_ROW_2`.

## Level 3: authentication and authorization

Level 3 adds identity management without implementing grievance business functionality.

### Authentication architecture

```text
React
	|
	v
AuthProvider -> Axios with credentials
	|
	v
Express auth routes
	|
	+-> bcrypt password verification
	+-> JWT in HTTP-only cookie
	+-> authentication middleware
	+-> role middleware
	v
MySQL users and students tables
```

Implemented security controls:

- Student-only public registration creates a `users` row and a `students` row in one transaction.
- Passwords are hashed with bcrypt and never returned to the client.
- JWT payloads contain only `userId` and `role`.
- JWTs are stored in an HTTP-only cookie configured through environment variables.
- Backend middleware independently verifies authentication and roles; frontend role checks are only for navigation and user experience.
- Inactive accounts cannot log in or use authenticated routes.
- Authentication inputs are validated with `express-validator`.
- Login and registration are rate-limited.
- CORS allows only the configured client origin with credentials enabled.
- Authentication failures use generic login messages to reduce user enumeration.

### Authentication endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a student account |
| `POST` | `/api/auth/login` | Public | Authenticate and set the HTTP-only cookie |
| `POST` | `/api/auth/logout` | Public | Clear the authentication cookie |
| `GET` | `/api/auth/me` | Public | Restore the current session or return unauthenticated state |
| `GET` | `/api/auth/test` | Authenticated | Verify JWT authentication |
| `GET` | `/api/student/test` | `STUDENT` | Verify student authorization |
| `GET` | `/api/officer/test` | `OFFICER` | Verify officer authorization |
| `GET` | `/api/admin/test` | `ADMIN` | Verify admin authorization |

### Development accounts

These accounts are for local development and testing only. They use bcrypt hashes in the seed script and must never be used in production.

| Role | Email | Development password |
| --- | --- | --- |
| `STUDENT` | `student.dev@vit.edu` | `StudentDev123!` |
| `OFFICER` | `officer.dev@vit.edu` | `OfficerDev123!` |

These accounts are for local development and testing only. The seed does not create an administrator; use `npm run create-admin -- <email> "<display name>"` to create one with a randomly generated password.

### React authentication

- `AuthProvider` restores the session through `GET /api/auth/me` when the app starts.
- `useAuth()` exposes `user`, `loading`, `isAuthenticated`, `login`, `register`, `logout` and `refreshUser`.
- `ProtectedRoute` waits for session restoration before redirecting unauthenticated users.
- `RoleRoute` redirects authenticated users with the wrong role to `/unauthorized`.
- The Navbar changes between public and authenticated navigation and clears local auth state after logout.
- No JWT is stored in `localStorage` or `sessionStorage`.

### Level 3 files

- Backend: `authRoutes.js`, `authController.js`, `authService.js`, `authMiddleware.js`, `roleMiddleware.js`, `validation.js`, `sanitizeUser.js` and `protectedTestRoutes.js`.
- Frontend: `AuthContext.jsx`, `useAuth.js`, updated `api.js`, `ProtectedRoute.jsx`, `RoleRoute.jsx`, `Unauthorized.jsx`, `Login.jsx`, `Register.jsx` and `Navbar.jsx`.
- Configuration: JWT and cookie settings are documented in `server/.env.example`.

### Level 3 testing status

- Backend auth syntax checks pass and workspace diagnostics report no errors.
- Valid student registration returns `201`.
- Duplicate registration returns `409`.
- Invalid registration validation returns `400`.
- Login with bcrypt development credentials returns `200`.
- The response sets an HTTP-only cookie and does not expose a JWT or password hash in JSON.
- `/api/auth/me` restores the authenticated session.
- Logout returns `200` and subsequent protected access returns `401`.
- Students and officers receive `403` from the admin test route.
- Student, officer and admin role test routes return `200` for the correct role.
- Wrong-password login returns `401`.
- Inactive-account login returns `403`.
- Invalid JWT requests return `401`.
- Expired JWT requests return `401`.
- Client production build and lint pass.
- No `localStorage` or `sessionStorage` JWT usage exists in `client/src`.

## Level 4: complete student module

Level 4 implements only the student experience. Officer and admin business modules remain placeholders for later levels.

### Student workflow

```text
Login
	-> Student dashboard
	-> Submit grievance
	-> Search and filter own grievances
	-> Open details
	-> Track timeline and comments
	-> Reopen a resolved grievance when needed
	-> Submit resolution feedback
```

### Student pages

| Route | Purpose |
| --- | --- |
| `/student/dashboard` | Live grievance statistics and recent activity |
| `/student/grievances` | Searchable, filterable, paginated own grievances |
| `/student/grievances/new` | Validated grievance form with optional attachment |
| `/student/grievances/:id` | Details, metadata, timeline, comments, reopen and feedback |
| `/student/profile` | Student identity and editable phone number |
| `/student/notifications` | Student-owned read/unread notifications |

`/dashboard` now routes students to the student dashboard while officer/admin dashboard placeholders remain separate.

### Student API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/students/dashboard` | Live statistics and recent grievances |
| `GET` | `/api/students/profile` | Current student profile |
| `PUT` | `/api/students/profile` | Update phone number only |
| `GET` | `/api/categories` | Active categories, optionally filtered by department |
| `GET` | `/api/departments` | Active departments |
| `GET` | `/api/grievances` | Own grievances with search, filters, sorting and pagination |
| `POST` | `/api/grievances` | Create a submitted grievance with optional attachment |
| `GET` | `/api/grievances/:id` | Own grievance details |
| `GET` | `/api/grievances/:id/updates` | Own grievance timeline |
| `GET` | `/api/grievances/:id/comments` | Own grievance comments |
| `POST` | `/api/grievances/:id/comments` | Add an own-grievance comment |
| `POST` | `/api/grievances/:id/reopen` | Reopen only a `RESOLVED` own grievance |
| `GET` | `/api/grievances/:id/feedback` | Read own grievance feedback |
| `POST` | `/api/grievances/:id/feedback` | Submit one rating from 1 to 5 |
| `GET` | `/api/notifications` | Read own notifications |
| `PATCH` | `/api/notifications/:id/read` | Mark an own notification as read |

### Student security

- Every student route requires authentication and `STUDENT` authorization.
- Ownership is derived from `req.user.id -> students.user_id -> students.id`; client-supplied `student_id` is ignored.
- Details, comments, updates, reopen and feedback queries include the authenticated student owner.
- Cross-student detail access returns `404` without disclosing another grievance.
- New grievances always start as `SUBMITTED`; students cannot set arbitrary status or ownership.
- Category/department combinations are checked against active database rows.
- Grievance creation uses a transaction for the grievance, initial timeline row and attachment metadata.
- Multer limits attachments to 5 MB and PDF, JPG, PNG, DOC or DOCX MIME types with generated server filenames.
- Uploaded binary files are stored on the server and only metadata is stored in MySQL.
- Search, filters, sort order and pagination use controlled allowlists and parameterized queries.
- Feedback is limited by both application validation and the database unique grievance constraint.

### Level 4 implementation files

- Backend: `studentService.js`, `studentController.js`, `grievanceController.js`, `catalogController.js`, `notificationController.js`, `studentRoutes.js`, `grievanceRoutes.js`, `catalogRoutes.js`, `notificationRoutes.js` and `uploadMiddleware.js`.
- Frontend: `StudentDashboard.jsx`, `StudentGrievances.jsx`, `NewGrievance.jsx`, `GrievanceDetails.jsx`, `StudentProfile.jsx`, `StudentNotifications.jsx`, `StatusBadge.jsx`, `PriorityBadge.jsx`, `GrievanceTimeline.jsx`, `CommentList.jsx` and `AttachmentList.jsx`.

### Level 4 testing status

- Client production build passes.
- Student login, catalog loading, dashboard and grievance list return successful responses.
- Valid grievance creation returns `201`.
- Grievance details, timeline and comments return successful responses.
- Comment creation returns `201`.
- Valid reopen returns `200` for a `RESOLVED` grievance.
- Feedback submission returns `201`; duplicate feedback returns `409`.
- Cross-student grievance detail access returns `404`.
- Missing grievance access returns `404`.
- MySQL data is used for all dashboard, catalog and grievance responses; no frontend grievance fixtures were added.

## Level 5: grievance workflow engine

Level 5 centralizes lifecycle rules and prevents arbitrary status changes from the frontend or API client.

### Workflow lifecycle

```text
SUBMITTED
	|
	v
UNDER_REVIEW
	|
	v
ASSIGNED
	|
	v
IN_PROGRESS
	|
	v
RESOLVED -----> CLOSED
	|
	v
REOPENED -----> IN_PROGRESS
```

### Allowed transition matrix

| Current | Next | Role | Allowed |
| --- | --- | --- | --- |
| `SUBMITTED` | `UNDER_REVIEW` | `ADMIN` | Yes |
| `UNDER_REVIEW` | `ASSIGNED` | `OFFICER` or `ADMIN` | Yes, active matching officer required |
| `ASSIGNED` | `IN_PROGRESS` | `OFFICER` or `ADMIN` | Yes, grievance must be assigned |
| `IN_PROGRESS` | `RESOLVED` | `OFFICER` or `ADMIN` | Yes, meaningful resolution remark required |
| `RESOLVED` | `CLOSED` | Owning `STUDENT` or `ADMIN` | Yes, controlled acceptance only |
| `RESOLVED` | `REOPENED` | Owning `STUDENT` or `ADMIN` | Yes, meaningful reason required |
| `REOPENED` | `IN_PROGRESS` | `OFFICER` or `ADMIN` | Yes, assigned grievance required |
| Any invalid pair | Any | Any | No |

In the admin grievance detail view, first move a newly submitted grievance to `UNDER_REVIEW`, then assign an active officer from the matching department.

The authoritative definitions are in `server/src/constants/grievanceStatus.js`. The transactional business layer is `server/src/services/grievanceWorkflowService.js`. Controllers do not directly change status without passing through this service.

### Workflow APIs

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `PATCH` | `/api/grievances/:id/status` | Controlled role-aware transition endpoint |
| `POST` | `/api/grievances/:id/reopen` | Student-owned `RESOLVED -> REOPENED` transition |
| `POST` | `/api/grievances/:id/close` | Student-owned `RESOLVED -> CLOSED` acceptance |
| `GET` | `/api/grievances/:id/updates` | Immutable chronological audit trail |

The status endpoint accepts a target status, remark and optional `assignedOfficerId`. It derives actor identity and role from the authenticated JWT, never from request data.

### Level 5 implementation files

- Workflow rules: `server/src/constants/grievanceStatus.js`
- Workflow service: `server/src/services/grievanceWorkflowService.js`
- Notification service: `server/src/services/notificationService.js`
- SLA service: `server/src/services/slaService.js`
- Workflow controller/routes: `server/src/controllers/grievanceController.js` and `server/src/routes/grievanceRoutes.js`
- Student integration: `server/src/services/studentService.js`
- Upload cleanup: `server/src/middleware/errorHandler.js`
- Database definition: `server/database/schema.sql`
- Existing database migration: `server/database/level5_migration.sql`

### Student UI workflow changes

- `RESOLVED` grievances now show controlled `Accept & close` and `Reopen` actions.
- Students cannot see operational status-edit controls for submitted, review, assigned, in-progress, reopened or closed grievances.
- Resolution remarks are displayed on the grievance details page.
- SLA due dates and derived `Overdue` state are displayed without creating a new workflow status.
- Timeline entries continue to show status, timestamp, remark and actor information from the database.

### Applying the Level 5 migration

For an existing Level 2 database, run the migration once from the project root:

```powershell
Get-Content server/database/level5_migration.sql | mysql -h localhost -P 3306 -u root -p
```

The migration adds the resolution and SLA fields and backfills `due_at` for existing grievances. Fresh databases receive the same fields directly from `schema.sql`.

### Business rules and integrity

- Every transition locks and rereads the grievance inside a transaction.
- The update uses `WHERE id = ? AND status = ?` and rejects stale concurrent transitions.
- Every successful transition updates `grievances`, inserts one `grievance_updates` record and creates relevant notifications before commit.
- Students cannot change operational statuses, ownership or history.
- `RESOLVED` requires a resolution remark of at least 10 characters and stores it in `resolution_remark`.
- `CLOSED` is only possible from `RESOLVED`.
- `REOPENED` preserves the original resolution timestamp and requires a reason.
- Officer assignment validates that the officer is active and belongs to the grievance department.
- Historical updates are append-only; there are no student update-edit or update-delete APIs.

### Notifications

`server/src/services/notificationService.js` owns workflow notification creation. Status changes notify the grievance owner when the actor is different, assignments notify the assigned officer, and initial submission creates a student notification. A recent-event uniqueness check prevents duplicate notifications when the same transaction is retried.

### SLA foundation

`server/src/services/slaService.js` defines configurable development targets:

```text
LOW      -> 7 days
MEDIUM   -> 5 days
HIGH     -> 3 days
URGENT   -> 1 day
```

The migration adds `grievances.due_at` and `grievances.resolution_remark`. Overdue is derived at response time as `current time > due_at` while the grievance remains in its real workflow status. Raw lifecycle timestamps remain available for later reporting.

### Database migration

- Updated `server/database/schema.sql` with `resolution_remark` and `due_at`.
- Added `server/database/level5_migration.sql` for existing Level 2 databases.
- Existing rows are backfilled with due dates from their priority and submission timestamp.

### Level 5 testing status

- Workflow backend syntax checks pass.
- Client lint and production build pass.
- Invalid student close from `SUBMITTED` returns `409`.
- Admin review transition returns `200`.
- Officer assignment, start and resolution transitions return `200`.
- Student close after resolution returns `200`.
- Final closed grievance contains a resolution remark and SLA due date.
- Six chronological timeline entries were preserved for the multi-step workflow test.
- Workflow notifications are returned through the student notification API.
- Student ownership and IDOR checks from Level 4 remain passing.
- Temporary workflow test records and files were removed after verification.

## Level 6: final integration

Level 6 completes the approved React + Express + MySQL project without introducing a second architecture.

### Officer module

Routes:

```text
/officer/dashboard
/officer/grievances
/officer/grievances/:id
/officer/profile
/officer/notifications
```

Officer capabilities:

- View assigned-grievance statistics, overdue work and recent assignments.
- Search, filter, sort and paginate assigned grievances.
- Open only grievances assigned to the authenticated officer.
- View student, category, department, priority, SLA and timeline information.
- Add comments and view attachments.
- Use the Level 5 workflow engine for review, start work and resolution.
- Resolution remarks are required by both frontend and backend validation.
- Update only the officer phone number from the profile page.

Backend files:

- `server/src/services/officerService.js`
- `server/src/controllers/officerController.js`
- `server/src/routes/officerRoutes.js`

### Admin module

Routes:

```text
/admin/dashboard
/admin/grievances
/admin/grievances/:id
/admin/users
/admin/students
/admin/officers
/admin/departments
/admin/categories
/admin/profile
/admin/notifications
```

Admin capabilities:

- View system-wide grievance statistics and overdue counts.
- Search and inspect all grievances.
- Assign active officers through the Level 5 workflow service.
- View and activate/deactivate users, students and officers.
- Create officer accounts with bcrypt-hashed temporary passwords.
- Create departments and categories without destructive deletion.
- View admin notifications and profile information.

Backend files:

- `server/src/services/adminService.js`
- `server/src/controllers/adminController.js`
- `server/src/routes/adminRoutes.js`

### Role-aware navigation and routes

The Navbar now changes links by role. `RoleRoute` protects every Officer/Admin page, while backend middleware independently enforces `OFFICER` and `ADMIN` access. Officer access is additionally restricted to assigned grievances, and the workflow service rejects Officer transitions for grievances assigned to another officer.

### Final demo seed data

`server/database/seed.sql` now includes:

- 3 officers and 5 students; create an administrator separately with the secure `create-admin` script
- 9 departments and 11 categories
- 10 development grievances
- Examples covering `SUBMITTED`, `UNDER_REVIEW`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` and `REOPENED`
- Multiple priorities and SLA due dates

The fixed student/officer seed passwords are for local development and disposable demo data only.

### Final integration testing

- Student login and dashboard: `200`
- Officer login and dashboard: `200`
- Officer assigned-grievance list: `200`
- Admin login and dashboard: `200`
- Admin users, officers and grievances APIs: `200`
- Officer attempting Admin dashboard: `403`
- Admin attempting Student dashboard: `403`
- Student mark-all-read notifications: `200`
- Unauthorized/missing attachment download: `404`
- Postman collection added at `postman/Student-Grievance-System.postman_collection.json`.
- Final demo counts after creating an administrator: 9 users, 5 students, 3 officers and 10 grievances
- All seven workflow statuses are represented in the demo data
- Client production build passes
- Workspace diagnostics report no errors

### Final project commands

Backend:

```powershell
cd server
npm install
npm run dev
```

Frontend:

```powershell
cd client
npm install
npm run dev
```

The final demo uses:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health: `http://localhost:5000/api/health`

### Final verification note

Officer/Admin browser flows were validated through role API smoke tests, a production client build and workspace diagnostics. No automated browser test suite is included, but the Postman collection provides a repeatable API demo path.

## Completion status

```text
LEVEL 0: COMPLETE
LEVEL 1: COMPLETE
LEVEL 2: COMPLETE
LEVEL 3: COMPLETE
LEVEL 4: COMPLETE
LEVEL 5: COMPLETE
LEVEL 6: COMPLETE

PROJECT STATUS: FINAL / DEMO READY
```
