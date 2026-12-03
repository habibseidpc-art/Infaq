# Infaq Jemma Backend

Express.js + TypeScript + PostgreSQL + Prisma

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` with your actual values:
- `DATABASE_URL`: PostgreSQL connection string (Neon or Supabase)
- `JWT_SECRET`: A long random string
- `CLOUDINARY_*`: Your Cloudinary credentials
- `FRONTEND_URL`: Your frontend URL

### 3. Generate Prisma client
```bash
npm run db:generate
```

### 4. Run migrations
```bash
npm run db:migrate
```
Or for quick schema push (no migration history):
```bash
npm run db:push
```

### 5. Seed the database
```bash
npm run db:seed
```

### 6. Start development server
```bash
npm run dev
```

Server runs on `http://localhost:4000`

## Login Credentials (after seed)

| Role    | Username       | Password    |
|---------|----------------|-------------|
| Admin   | admin          | admin123    |
| Teacher | ustaz.ahmed    | teacher123  |
| Teacher | ustaza.fatima  | teacher123  |
| Student | bilal.m        | student123  |
| Student | aisha.o        | student123  |
| Student | yusuf.i        | student123  |
| Student | maryam.k       | student123  |
| Student | hassan.a       | student123  |

## API Endpoints

### Auth
- `POST /auth/login` — Login
- `POST /auth/logout` — Logout
- `GET /auth/me` — Current user

### Admin
- `GET /admin/stats` — Dashboard counts
- `GET/POST /admin/teachers` — List/create teachers
- `PUT/DELETE /admin/teachers/:id` — Update/delete teacher
- `GET/POST /admin/students` — List/create students
- `PUT/DELETE /admin/students/:id` — Update/delete student
- `GET /admin/scores` — All scores (filter: ?courseId=&teacherId=)
- `GET /admin/ranking` — Student ranking by total score
- `GET /admin/ranking/export` — Download ranking CSV

### Teacher
- `GET/POST /teacher/courses` — List/create courses
- `PUT/DELETE /teacher/courses/:id` — Update/delete course
- `GET/POST /teacher/courses/:id/students` — List/enroll students
- `DELETE /teacher/courses/:id/students/:studentId` — Remove student
- `GET/POST /teacher/courses/:id/materials` — List/upload materials
- `DELETE /teacher/courses/:courseId/materials/:materialId` — Delete material
- `GET/POST /teacher/courses/:id/assessments` — List/create assessments
- `PUT/DELETE /teacher/courses/:courseId/assessments/:id` — Update/delete assessment
- `PUT /teacher/assessments/:id/scores` — Enter/update scores
- `PATCH /teacher/assessments/:id/release` — Toggle score release
- `GET/POST /teacher/advice` — List/send advice
- `DELETE /teacher/advice/:id` — Delete advice

### Student
- `GET /student/courses` — Enrolled courses
- `GET /student/courses/:id` — Course details (materials + released scores)
- `GET /student/summary` — Total score and rank
- `GET /student/advice` — Advice inbox
- `PATCH /student/advice/:id/read` — Mark advice as read
- `GET /student/advice/unread-count` — Unread advice count
