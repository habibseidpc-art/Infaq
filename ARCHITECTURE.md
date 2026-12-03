# 🏗 Architecture Overview - Infaq Jemma School Portal

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  React App (Vite + TypeScript)                        │ │
│  │  - React Router (SPA routing)                         │ │
│  │  - TanStack Query (data fetching & caching)          │ │
│  │  - Axios (HTTP client with credentials)              │ │
│  │  - Tailwind CSS (mobile-first styling)               │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │  HTTP/REST
                            │  (withCredentials: true)
                            │
┌─────────────────────────────────────────────────────────────┐
│                       SERVER LAYER                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Express.js API (TypeScript)                          │ │
│  │  - JWT Auth Middleware (httpOnly cookies)            │ │
│  │  - Role-based Access Control                         │ │
│  │  - Rate Limiting (login endpoint)                    │ │
│  │  - Helmet (security headers)                         │ │
│  │  - CORS (credentials enabled)                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                            │                                 │
│                            │  Prisma Client                  │
│                            │                                 │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Cloudinary Integration                               │ │
│  │  - File upload handling (multer)                     │ │
│  │  - PDF & Video storage                               │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │  SQL Queries
                            │
┌─────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  PostgreSQL (Relational Database)                     │ │
│  │  - 8 tables (User, Course, Enrollment, etc.)         │ │
│  │  - Foreign key constraints                            │ │
│  │  - Cascade deletes                                    │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Component Hierarchy

```
App.tsx (AuthProvider, QueryClientProvider, Router)
├── Login.tsx (public)
└── Layout.tsx (authenticated)
    ├── Navbar.tsx
    │   └── LanguageSwitcher.tsx
    ├── Outlet (page content)
    │   ├── Admin Pages
    │   │   ├── Dashboard.tsx
    │   │   ├── Teachers.tsx (Modal, ConfirmDialog)
    │   │   ├── Students.tsx (Modal, ConfirmDialog)
    │   │   ├── AllScores.tsx
    │   │   └── Ranking.tsx
    │   │
    │   ├── Teacher Pages
    │   │   ├── Courses.tsx (Modal, ConfirmDialog)
    │   │   ├── CoursePage.tsx (tabs)
    │   │   │   ├── StudentsTab (Modal, ConfirmDialog)
    │   │   │   ├── MaterialsTab (Modal, Progress Bar)
    │   │   │   └── AssessmentsTab (Modal, ConfirmDialog)
    │   │   └── Advice.tsx (ConfirmDialog)
    │   │
    │   └── Student Pages
    │       ├── Dashboard.tsx
    │       ├── Course.tsx
    │       ├── Summary.tsx
    │       └── Advice.tsx
    │
    └── BottomNav.tsx (mobile only)
```

### State Management

```
┌──────────────────────────────────────────────┐
│  React Query (TanStack Query)                │
│  ┌──────────────────────────────────────────┐│
│  │ Query Keys Structure:                    ││
│  │ ['auth', 'me']                          ││
│  │ ['admin', 'stats']                      ││
│  │ ['admin', 'teachers']                   ││
│  │ ['admin', 'students']                   ││
│  │ ['teacher', 'courses']                  ││
│  │ ['teacher', 'course', id, 'students']   ││
│  │ ['teacher', 'course', id, 'materials']  ││
│  │ ['student', 'courses']                  ││
│  │ ['student', 'course', id]               ││
│  │ ['student', 'summary']                  ││
│  │ ['student', 'advice']                   ││
│  └──────────────────────────────────────────┘│
│                                              │
│  - Automatic caching (2min stale time)       │
│  - Automatic refetching                      │
│  - Optimistic updates                        │
│  - Cache invalidation on mutations           │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│  Auth Context (React Context)                │
│  - User data                                 │
│  - Loading state                             │
│  - Refetch function                          │
└──────────────────────────────────────────────┘
```

## Backend Architecture

### API Structure

```
/auth
├── POST   /login          → Authenticate & set JWT cookie
├── POST   /logout         → Clear JWT cookie
└── GET    /me             → Get current user (requireAuth)

/admin (requireAuth + requireRole('ADMIN'))
├── GET    /stats          → Dashboard statistics
├── GET    /teachers       → List all teachers
├── POST   /teachers       → Create teacher
├── PUT    /teachers/:id   → Update teacher
├── DELETE /teachers/:id   → Delete teacher
├── GET    /students       → List all students
├── POST   /students       → Create student
├── PUT    /students/:id   → Update student
├── DELETE /students/:id   → Delete student
├── GET    /scores         → All scores (with filters)
├── GET    /ranking        → Student ranking
└── GET    /ranking/export → Download CSV

/teacher (requireAuth + requireRole('TEACHER'))
├── GET    /courses                              → Own courses
├── POST   /courses                              → Create course
├── PUT    /courses/:id                          → Update course
├── DELETE /courses/:id                          → Delete course
├── GET    /courses/:id/students                 → List enrolled
├── POST   /courses/:id/students                 → Enroll student
├── DELETE /courses/:id/students/:studentId      → Remove student
├── GET    /courses/:id/materials                → List materials
├── POST   /courses/:id/materials                → Upload (multipart)
├── DELETE /courses/:courseId/materials/:id      → Delete material
├── GET    /courses/:id/assessments              → List assessments
├── POST   /courses/:id/assessments              → Create assessment
├── PUT    /courses/:courseId/assessments/:id    → Update assessment
├── DELETE /courses/:courseId/assessments/:id    → Delete assessment
├── PUT    /assessments/:id/scores               → Enter marks
├── PATCH  /assessments/:id/release              → Toggle release
├── GET    /advice                               → Sent history
├── POST   /advice                               → Send advice
└── DELETE /advice/:id                           → Delete advice

/student (requireAuth + requireRole('STUDENT'))
├── GET    /courses                   → Enrolled courses
├── GET    /courses/:id               → Course details (released only)
├── GET    /summary                   → Total & rank
├── GET    /advice                    → Inbox
├── PATCH  /advice/:id/read           → Mark read
└── GET    /advice/unread-count       → Unread count
```

### Middleware Chain

```
Request → Rate Limiter (login only)
       → helmet (security headers)
       → cors (with credentials)
       → cookieParser
       → express.json()
       → requireAuth (verify JWT)
       → requireRole (check user role)
       → ownsCourse (teacher ownership)
       → Route Handler
       → Error Handler
```

## Database Schema

### Entity Relationship Diagram

```
┌──────────────┐
│     User     │
│──────────────│
│ id (PK)      │◄──────┐
│ name         │       │
│ username     │       │  1:N
│ passwordHash │       │
│ role         │       │
└──────────────┘       │
       △               │
       │               │
       │ 1:N           │
       │               │
┌──────────────┐       │
│   Course     │       │
│──────────────│       │
│ id (PK)      │       │
│ name         │       │
│ teacherId(FK)├───────┘
└──────────────┘
       △
       │
       │ 1:N
       │
┌──────────────┐    ┌──────────────┐
│ Enrollment   │    │   Material   │
│──────────────│    │──────────────│
│ id (PK)      │    │ id (PK)      │
│ studentId(FK)│    │ courseId(FK) │
│ courseId(FK) │    │ type         │
└──────────────┘    │ title        │
                    │ fileUrl      │
┌──────────────┐    └──────────────┘
│  Assessment  │
│──────────────│
│ id (PK)      │    ┌──────────────┐
│ courseId(FK) │    │    Score     │
│ title        │    │──────────────│
│ maxMark      │◄───┤ assessmentId │
│ released     │ 1:N│ studentId(FK)│
└──────────────┘    │ mark         │
                    └──────────────┘

┌──────────────┐    ┌──────────────┐
│   Advice     │    │  AdviceRead  │
│──────────────│    │──────────────│
│ id (PK)      │◄───┤ adviceId(FK) │
│ teacherId(FK)│ 1:N│ studentId(FK)│
│ courseId(FK) │    │ readAt       │
│ studentId(FK)│    └──────────────┘
│ title        │
│ message      │
└──────────────┘
```

## Security Model

### Authentication Flow

```
1. User submits login form
   │
2. Backend validates credentials (bcrypt compare)
   │
3. Backend generates JWT with userId & role
   │
4. Backend sets httpOnly cookie with JWT
   │
5. Frontend stores no token (cookie only)
   │
6. All requests include cookie automatically
   │
7. Backend verifies JWT on protected routes
   │
8. Backend attaches user to request object
```

### Authorization Layers

```
Layer 1: Authentication
└─> requireAuth middleware checks JWT validity

Layer 2: Role-Based Access
└─> requireRole(['ADMIN']) allows only specific roles

Layer 3: Resource Ownership (Teachers only)
└─> ownsCourse() checks if teacher owns the course

Layer 4: Data Filtering (Students)
└─> WHERE clauses filter by studentId
└─> Only show released scores
```

## Data Flow Examples

### Teacher Uploads Material

```
[Frontend]
1. User selects file & fills form
2. FormData created with file, title, type
3. Axios POST with onUploadProgress callback
4. Progress bar updates in real-time

[Backend]
5. Multer middleware intercepts file
6. File uploaded to Cloudinary
7. Cloudinary returns public URL
8. Material record saved to database
9. Response sent to frontend

[Frontend]
10. TanStack Query invalidates materials cache
11. UI refetches and updates automatically
```

### Student Views Ranking

```
[Frontend]
1. Navigate to /student/summary
2. TanStack Query checks cache
3. If stale, fetch from /student/summary

[Backend]
4. Fetch student's released scores
5. Calculate student's total
6. Fetch ALL students
7. Calculate each student's total
8. Sort by total (descending)
9. Assign ranks (handle ties)
10. Return student's rank & total

[Frontend]
11. Update cache with response
12. Render rank badge (🥇🥈🥉 or #N)
```

## Performance Optimizations

### Frontend
- **Code Splitting**: React.lazy for large pages
- **Caching**: 2-minute stale time for queries
- **Pagination**: Not implemented (future enhancement)
- **Debouncing**: Search inputs (future enhancement)
- **Image Optimization**: Cloudinary transformations

### Backend
- **Connection Pooling**: Prisma manages connections
- **Indexing**: Database indexes on foreign keys
- **N+1 Prevention**: Prisma `include` for eager loading
- **Rate Limiting**: 10 requests/15min on /auth/login
- **Compression**: Can add with compression middleware

### Database
- **Indexes**: Auto-created on PKs and FKs
- **Cascade Deletes**: Prevent orphaned records
- **Transactions**: Prisma handles automatically

## Deployment Architecture

```
┌──────────────────────┐
│   CDN / Static Host  │  (Vercel, Netlify)
│   - Frontend (React) │  - Build: npm run build
└──────────────────────┘  - Env: VITE_API_URL

┌──────────────────────┐
│   App Server         │  (Railway, Render, AWS)
│   - Backend (Node)   │  - Build: npm run build
│   - Express API      │  - Start: npm start
└──────────────────────┘  - Env: DATABASE_URL, JWT_SECRET, etc.

┌──────────────────────┐
│   Database           │  (Neon, Supabase, AWS RDS)
│   - PostgreSQL       │  - Run migrations
└──────────────────────┘  - Regular backups

┌──────────────────────┐
│   File Storage       │  (Cloudinary)
│   - PDFs & Videos    │  - Auto CDN
└──────────────────────┘  - Transformations
```

## Scalability Considerations

### Current Scale (Small School)
- **Users**: < 1000
- **Requests**: < 10K/day
- **Storage**: < 10GB
- **Cost**: Free tiers sufficient

### Future Scale (Large School)
- Add Redis for session storage
- Implement pagination on lists
- Add search indexing (Elasticsearch)
- Use S3 for file storage
- Add read replicas for database
- Implement CDN for static assets
- Add monitoring (Sentry, Datadog)

## Testing Strategy

### Backend (Not Implemented)
- Unit tests for utilities (JWT, validation)
- Integration tests for routes
- E2E tests for critical flows

### Frontend (Not Implemented)
- Unit tests for components
- Integration tests for pages
- E2E tests with Playwright

## Monitoring & Logging

### Current (Basic)
- Console logs in development
- Express error handler

### Production Ready
- Structured logging (Winston)
- Error tracking (Sentry)
- Performance monitoring (New Relic)
- Uptime monitoring (UptimeRobot)

---

**Last Updated**: December 2026
