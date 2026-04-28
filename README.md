# PlannerHub API
Smart Task Scheduling REST API — ITIS 4166 Final Project

**Stack:** Node.js · Express · PostgreSQL · Prisma ORM · JWT · Zod · Swagger UI

---

## Local Setup

```bash
npm install
# Edit .env: set DATABASE_URL and JWT_SECRET
npx prisma migrate dev --name init
npm run seed
npm run dev
```
Swagger docs: `http://localhost:3000/api/docs`

---

## Seeded Credentials

| Email | Password | Role |
|---|---|---|
| admin@plannerhub.com | Admin123! | admin |
| leo@plannerhub.com | User123! | user |
| maddy@plannerhub.com | User123! | user |

---

## Render Deployment

1. Push repo to GitHub
2. Create Web Service on Render, connect repo
3. Build command: `npm install && npx prisma generate && npx prisma migrate deploy && node prisma/seed.js`
4. Start command: `node src/server.js`
5. Add env vars: `DATABASE_URL`, `JWT_SECRET`, `API_BASE_URL` (your Render URL)

---

## Testing Plan (Swagger UI)

Open `/api/docs`. Use **Try it out** on each endpoint.

**To authenticate:** POST /api/auth/login → copy `token` → click Authorize button → paste token.

---

### POST /api/auth/signup
**Access:** Public

**Success (201):** `{"username":"newuser","email":"new@test.com","password":"Password123!"}`

**400 – Missing username:** omit `username` field

**400 – Short password:** `"password":"abc"`

**409 – Email in use:** use `"email":"leo@plannerhub.com"`

---

### POST /api/auth/login
**Access:** Public

**Success (200):** `{"email":"leo@plannerhub.com","password":"User123!"}` → copy token, click Authorize

**400 – Missing field:** omit `password`

**401 – Bad credentials:** `"password":"wrong"`

---

### POST /api/tasks
**Access:** Authenticated

**Setup:** Login as leo, authorize.

**Success (201):** `{"title":"Swagger task","priority":"high","estimatedMinutes":45}`

**400:** omit `title`

**401:** remove token

---

### GET /api/tasks
**Access:** Authenticated (own); admin (all)

**Success (200) as leo:** returns only leo's tasks

**Success (200) as admin:** login as admin — returns all tasks

**Filter:** add query param `status=pending`

**401:** remove token

---

### GET /api/tasks/{id}
**Access:** Owner or admin

**Success (200):** use a valid task ID owned by leo while logged in as leo

**400:** id = `-5`

**401:** remove token

**403:** login as maddy, use leo's task ID

**404:** id = `9999`

---

### PUT /api/tasks/{id}
**Access:** Owner or admin

**Success (200):** `{"status":"completed"}` on leo's task

**400:** `{"status":"done"}` (invalid enum)

**401:** remove token

**403:** login as maddy, PUT leo's task ID

**404:** id = `9999`

---

### DELETE /api/tasks/{id}
**Access:** Owner or admin

**Setup:** POST a new task first, note its ID.

**Success (200):** DELETE that ID

**401:** remove token

**403:** login as maddy, DELETE leo's task

**404:** id = `9999`

---

### POST /api/schedules
**Access:** Authenticated

**Setup:** Login as leo, authorize.

**Success (201):** `{"date":"2025-06-01"}` — response includes ordered items array

**400 – Missing date:** `{}`

**400 – Bad format:** `{"date":"June 1"}`

**401:** remove token

**409 – Duplicate:** submit same date again

---

### GET /api/schedules
**Access:** Authenticated (own); admin (all)

**Success (200) as leo:** leo's schedules only

**Success (200) as admin:** all schedules

**Filter:** `date=2025-05-01`

**401:** remove token

---

### GET /api/schedules/{id}
**Access:** Owner or admin

**Success (200):** use a valid schedule ID while logged in as leo

**401:** remove token

**403:** login as maddy, use leo's schedule ID

**404:** id = `9999`

---

### PUT /api/schedules/{id}
**Access:** Owner or admin

**Setup:** Login as leo. GET /api/schedules/{id} to see task IDs in the schedule.

**Success (200):**
```json
{"items":[{"taskId":2,"startTime":"09:00","position":1},{"taskId":1,"startTime":"11:00","position":2}]}
```
(use real task IDs from the schedule)

**400 – TaskId not in schedule:** `{"items":[{"taskId":9999,"startTime":"09:00","position":1}]}`

**400 – Bad time format:** `"startTime":"9am"`

**401:** remove token

**403:** login as maddy, PUT leo's schedule

**404:** id = `9999`

---

### DELETE /api/schedules/{id}
**Access:** Owner or admin

**Setup:** POST a new schedule (`{"date":"2025-07-01"}`), note its ID.

**Success (200):** DELETE that ID

**401:** remove token

**403:** login as maddy, DELETE leo's schedule

**404:** id = `9999`

---

### POST /api/preferences
**Access:** Authenticated (creates own record — only one per user)

**Setup:** Create a new account (signup + login), authorize with that token.

**Success (201):** `{"workStart":"09:00","workEnd":"17:00","peakEnergyPeriod":"morning","breakDuration":10}`

**400 – Missing workStart:** `{"workEnd":"17:00"}`

**400 – Bad time:** `{"workStart":"9am","workEnd":"5pm"}`

**400 – Bad enum:** `{"workStart":"09:00","workEnd":"17:00","peakEnergyPeriod":"night"}`

**401:** remove token

**409 – Already exists:** submit again for same user

---

### GET /api/preferences
**Access:** Authenticated (own); admin (all)

**Success (200) as leo:** leo's preferences

**Success (200) as admin:** all preferences records

**401:** remove token

---

### GET /api/preferences/{id}
**Access:** Owner or admin

**Setup:** Login as leo. GET /api/preferences to find leo's preferences ID.

**Success (200):** use leo's ID

**400:** id = `-1`

**401:** remove token

**403:** login as maddy, use leo's preferences ID

**404:** id = `9999`

---

### PUT /api/preferences/{id}
**Access:** Owner or admin

**Success (200):** `{"workStart":"08:00","peakEnergyPeriod":"evening","breakDuration":15}`

**400:** `{"peakEnergyPeriod":"midnight"}`

**401:** remove token

**403:** login as maddy, PUT leo's preferences ID

**404:** id = `9999`

---

### DELETE /api/preferences/{id}
**Access:** Owner or admin

**Setup:** Create new user, POST preferences, note ID.

**Success (200):** DELETE that ID

**401:** remove token

**403:** login as different user, DELETE original user's preferences ID

**404:** id = `9999`
