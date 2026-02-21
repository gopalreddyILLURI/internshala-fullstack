# Intershala Backend API

## Run locally

1. Copy `.env.example` to `.env` and set values.
2. Install dependencies:
   - `npm install`
3. Run migrations:
   - `npm run migrate`
4. Start server:
   - `npm run dev`

Base URL: `http://localhost:5000`

## Swagger Setup

- Swagger configuration file: `src/config/swagger.js`
- OpenAPI spec file (all auth/task docs): `src/docs/openapi.js`
- Swagger UI route: `GET /api-docs`
- Raw OpenAPI JSON: `GET /api-docs.json`

After starting the server, open:
- `http://localhost:5000/api-docs`

## Auth APIs

- `POST /api/v1/auth/register`
  - Request: `{ "name": "John", "email": "john@example.com", "password": "password123" }`
  - Success: `201 Created`
- `POST /api/v1/auth/login`
  - Request: `{ "email": "john@example.com", "password": "password123" }`
  - Success: `200 OK`
- `GET /api/v1/auth/me`
  - Header: `Authorization: Bearer <token>`
  - Success: `200 OK`
- `GET /api/v1/auth/admin-only`
  - Header: `Authorization: Bearer <token>`
  - Requires role: `admin`
  - Success: `200 OK`

## Task APIs

All task endpoints require `Authorization: Bearer <token>`.

- `POST /api/v1/tasks`
  - Request: `{ "title": "Task 1", "description": "Write docs", "status": "pending" }`
  - Success: `201 Created`
- `GET /api/v1/tasks`
  - Optional query: `?status=pending|in_progress|completed`
  - Success: `200 OK`
- `GET /api/v1/tasks/:id`
  - Success: `200 OK`
- `PATCH /api/v1/tasks/:id`
  - Request: any of `{ "title" }`, `{ "description" }`, `{ "status" }`
  - Success: `200 OK`
- `DELETE /api/v1/tasks/:id`
  - Success: `204 No Content`

Access control:
- Normal users can only access tasks where `created_by = their user id`.
- Admin users can access all tasks.

## Error status codes

- `400` Validation errors
- `401` Invalid credentials or missing/invalid token
- `403` Role-based access denied
- `404` Route/user not found
- `409` Email already exists
- `500` Internal server error

## Frontend (Next.js)

The frontend lives in `frontend`.

1. Create env file:
   - copy `frontend/.env.example` to `frontend/.env.local`
2. Install dependencies:
   - `cd frontend`
   - `npm install`
3. Start frontend:
   - `npm run dev`

Frontend URL: `http://localhost:3000`

Pages:
- `/register`
- `/login`
- `/dashboard` (protected)
