# Student Grievance System

A web application for students to submit and track grievances, administrators to review and assign them, and officers to manage assigned cases.

## Features

- **Students:** submit grievances, select a department and category, track progress, comment, and provide resolution feedback.
- **Administrators:** manage users and directory records, review grievances, and assign them to active officers in the matching department.
- **Officers:** view assigned grievances, communicate with students, and update grievance status.
- **Security:** role-based access, bcrypt password hashing, and JWT sessions in HTTP-only cookies.
- **Attachments:** upload PDF, JPG, PNG, DOC, or DOCX files up to 5 MB.

## Technology

- **Frontend:** React, Vite, React Router, Axios, CSS
- **Backend:** Node.js, Express REST API
- **Database:** TiDB Cloud (MySQL-compatible), accessed with `mysql2`
- **Hosting:** Render static site and web service
- **Other libraries:** bcrypt, JSON Web Token, Multer, Express Validator

## System architecture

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
    BROWSER <-->|"HTTPS REST / JSON<br/>HTTP-only JWT cookie"| API
    API -->|"TLS via mysql2<br/>application data + attachment metadata"| TIDB
    API -->|"Multer stores uploaded files"| FILES
    GITHUB -->|"Deploys frontend"| FRONTEND
    GITHUB -->|"Deploys API"| API
```

The browser communicates with the API; it never connects directly to the database. TiDB stores application records and attachment metadata. Uploaded file bytes are on the Render API's temporary filesystem and may disappear after a restart or redeploy.

## Database ER diagram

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

## Grievance workflow

```text
SUBMITTED → UNDER_REVIEW → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED
                                                       └→ REOPENED → IN_PROGRESS
```

An administrator reviews a submitted grievance before assigning it. The officer must belong to the grievance's department. Students can close or reopen a resolved grievance.

## Run locally

Prerequisites: Node.js 20+ and a MySQL-compatible database.

1. Create `server/.env` and `client/.env` from the supplied `.env.example` files. Set local database credentials and a long random `JWT_SECRET`; do not commit `.env` files.
2. In your database, run `server/database/schema.sql`, then `server/database/seed.sql`.
3. In a terminal:

   ```powershell
   cd server
   npm install
   npm run dev
   ```

4. In a second terminal:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

The API runs at `http://localhost:5000`; the website runs at `http://localhost:5173`. Check API and database connectivity at `http://localhost:5000/api/health`.

## Demo deployment

The repository-root `render.yaml` configures the Render frontend and API. The API can connect to a TiDB Cloud Starter database over TLS. For a fresh database, run `server/database/schema.sql` and then `server/database/seed.sql`; before exposing the API, use the scripts in `server/` to replace seeded demo passwords and create/reset the administrator. Keep generated credentials private.

Free-tier notes:

- The Render API may sleep when idle and take around a minute to wake.
- Uploaded files are temporary and can be lost when the API restarts or redeploys.
- TiDB Cloud Starter has usage quotas. This deployment is intended for a class demo, not a production service with uptime or data-durability guarantees.
- Use fictional demo information only; do not upload real student or grievance data.

## Key code locations

| Area | Files |
| --- | --- |
| React startup and routes | `client/src/main.jsx`, `client/src/routes/AppRoutes.jsx` |
| Frontend API client | `client/src/services/api.js` |
| Express startup and setup | `server/src/server.js`, `server/src/app.js` |
| API route registration | `server/src/routes/index.js` |
| Authentication | `server/src/services/authService.js`, `server/src/middleware/authMiddleware.js` |
| Grievance rules | `server/src/services/grievanceWorkflowService.js` |
| Database connection and schema | `server/src/config/database.js`, `server/database/schema.sql` |
| Render deployment | `render.yaml` |

## Validation

```powershell
cd client
npm run lint
npm run build

cd ..\server
npm test
```
