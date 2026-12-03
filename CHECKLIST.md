# ✅ Development Checklist - Infaq Jemma School Portal

Use this checklist to verify your setup and track development progress.

## Initial Setup

### Prerequisites
- [ ] Node.js v18+ installed (`node --version`)
- [ ] PostgreSQL database ready (Neon/Supabase account created)
- [ ] Cloudinary account created (free tier)
- [ ] Git installed (for version control)

### Backend Setup
- [ ] `cd backend` navigated to backend folder
- [ ] `npm install` dependencies installed
- [ ] `.env` file created from `.env.example`
- [ ] `DATABASE_URL` configured in `.env`
- [ ] `JWT_SECRET` set (long random string)
- [ ] Cloudinary credentials added to `.env`
- [ ] `npm run db:generate` Prisma client generated
- [ ] `npm run db:push` schema pushed to database
- [ ] `npm run db:seed` demo data seeded
- [ ] `npm run dev` backend running on port 4000
- [ ] Test endpoint: `http://localhost:4000/auth/me` returns 401

### Frontend Setup
- [ ] `cd frontend` navigated to frontend folder
- [ ] `npm install` dependencies installed
- [ ] `.env` file created from `.env.example`
- [ ] `VITE_API_URL` set to `http://localhost:4000`
- [ ] `npm run dev` frontend running on port 5173
- [ ] Browser opens to `http://localhost:5173`

## Feature Testing

### Authentication
- [ ] Login page loads correctly
- [ ] Language switcher works (EN ↔ አማ)
- [ ] Can login as admin (admin / admin123)
- [ ] Can login as teacher (ustaz.ahmed / teacher123)
- [ ] Can login as student (bilal.m / student123)
- [ ] Invalid credentials show error message
- [ ] Logout works and redirects to login
- [ ] Protected routes redirect to login when not authenticated
- [ ] Role-based access works (admin can't access teacher pages)

### Admin Features
- [ ] Dashboard shows correct statistics (2 teachers, 5 students, 4 courses)
- [ ] Can create a new teacher
- [ ] Can edit teacher name/username
- [ ] Can reset teacher password
- [ ] Can delete teacher (with confirmation)
- [ ] Can create a new student
- [ ] Can edit student details
- [ ] Can delete student
- [ ] All Scores page shows marks with filters
- [ ] Can filter scores by course ID
- [ ] Can filter scores by teacher ID
- [ ] Ranking page shows students sorted by total
- [ ] Top 3 students have medal badges
- [ ] Can export ranking as CSV
- [ ] CSV downloads with correct filename

### Teacher Features
- [ ] Can view list of own courses
- [ ] Can create a new course
- [ ] Can edit course name
- [ ] Can delete course (with confirmation)
- [ ] Course card shows counts (students, materials, assessments)

#### Students Tab
- [ ] Can view enrolled students
- [ ] Can add new student from dropdown
- [ ] Cannot add same student twice
- [ ] Can remove student from course
- [ ] Empty state shows when no students

#### Materials Tab
- [ ] Can upload PDF file
- [ ] Can upload video file
- [ ] Upload progress bar shows during upload
- [ ] Material appears in list after upload
- [ ] Can view/open material in new tab
- [ ] Can delete material
- [ ] Material deletion removes from Cloudinary

#### Assessments Tab
- [ ] Can create new assessment
- [ ] Can edit assessment title and max mark
- [ ] Can delete assessment
- [ ] Can enter marks for each student
- [ ] Marks save correctly
- [ ] Can toggle release status
- [ ] Released badge shows correct state

#### Advice
- [ ] Can send advice to entire course
- [ ] Can send advice to individual student
- [ ] Sent advice appears in history
- [ ] Can delete sent advice
- [ ] Read count shows (if applicable)

### Student Features
- [ ] Dashboard groups courses by teacher
- [ ] Course cards show material and assessment counts
- [ ] Can click course to view details

#### Course View
- [ ] Materials section shows PDFs and videos
- [ ] Can view PDF in new tab
- [ ] Can download PDF
- [ ] Can watch video in new tab
- [ ] Test scores section shows only released scores
- [ ] Course total calculates correctly
- [ ] Unreleased scores don't appear

#### Summary
- [ ] Total score shows correctly
- [ ] Rank displays with correct badge (🥇🥈🥉 or #N)
- [ ] Score breakdown lists all released scores
- [ ] Each score shows course, teacher, and percentage

#### Advice
- [ ] Advice inbox shows messages from teachers
- [ ] Unread badge appears in bottom nav
- [ ] Unread messages have "New" badge
- [ ] Clicking message marks it as read
- [ ] Unread count updates after reading
- [ ] Messages sorted by newest first

## Mobile Responsiveness

### General
- [ ] Bottom navigation appears on mobile (<768px)
- [ ] Bottom navigation hidden on desktop
- [ ] Navbar shows on all screen sizes
- [ ] All pages scrollable on mobile
- [ ] No horizontal scroll on mobile

### Specific Pages
- [ ] Admin dashboard cards stack on mobile
- [ ] Teacher/Student tables become cards on mobile
- [ ] Forms are thumb-friendly on mobile
- [ ] Modals fit on mobile screens
- [ ] Course tabs work on mobile
- [ ] Material upload works on mobile devices

## Browser Compatibility
- [ ] Works in Chrome/Edge
- [ ] Works in Firefox
- [ ] Works in Safari
- [ ] Works on iOS Safari
- [ ] Works on Android Chrome

## Security Checks

### Authentication
- [ ] JWT stored in httpOnly cookie (not localStorage)
- [ ] JWT contains no sensitive data
- [ ] Logout clears JWT cookie
- [ ] Token expires after 7 days

### Authorization
- [ ] Admin cannot be accessed by teacher/student
- [ ] Teacher cannot access other teacher's courses
- [ ] Student cannot see unreleased scores
- [ ] Student cannot access other students' data
- [ ] File upload restricted to authenticated users

### Input Validation
- [ ] Form inputs validated on frontend (react-hook-form + zod)
- [ ] Form inputs validated on backend (zod)
- [ ] SQL injection prevented (Prisma)
- [ ] XSS prevented (React escaping)
- [ ] CSRF protected (httpOnly cookie + SameSite)

### Rate Limiting
- [ ] Login endpoint limited to 10 attempts per 15 minutes
- [ ] Rate limit message shows after too many attempts

## Performance Checks

### Frontend
- [ ] Initial page load < 3 seconds
- [ ] React Query caches data
- [ ] No unnecessary re-renders
- [ ] Images/videos load from CDN
- [ ] No console errors in production build

### Backend
- [ ] API responses < 500ms (average)
- [ ] Database queries optimized (use Prisma Studio to check)
- [ ] File uploads stream to Cloudinary
- [ ] No N+1 queries (check with Prisma logging)

## Data Integrity

### Cascade Deletes
- [ ] Deleting teacher removes their courses
- [ ] Deleting course removes enrollments, materials, assessments
- [ ] Deleting student removes their enrollments and scores
- [ ] Deleting assessment removes associated scores

### Relationships
- [ ] Cannot enroll student in non-existent course
- [ ] Cannot create material for non-existent course
- [ ] Cannot create score for non-enrolled student
- [ ] Advice survives course/student deletion (sets to null)

## Error Handling

### Frontend
- [ ] Network errors show toast notification
- [ ] 401 errors redirect to login
- [ ] Form validation errors display inline
- [ ] Empty states show when no data
- [ ] Loading skeletons show while fetching

### Backend
- [ ] Validation errors return 400 with details
- [ ] Auth errors return 401
- [ ] Permission errors return 403
- [ ] Not found errors return 404
- [ ] Server errors return 500 without exposing internals
- [ ] All errors logged to console

## Internationalization

### Translations
- [ ] All UI text uses i18n keys
- [ ] English translations complete
- [ ] Amharic translations complete
- [ ] Language persists after refresh
- [ ] Language affects date/time formatting
- [ ] Demo account credentials remain in English

## Production Readiness

### Environment Variables
- [ ] All secrets in `.env` (not committed)
- [ ] `.env.example` files have all required keys
- [ ] Production uses strong JWT_SECRET
- [ ] Production DATABASE_URL is secure
- [ ] CORS configured for production domain

### Build & Deploy
- [ ] Backend builds without errors (`npm run build`)
- [ ] Frontend builds without errors (`npm run build`)
- [ ] No TypeScript errors
- [ ] No ESLint errors (if configured)
- [ ] Production build tested locally

### Database
- [ ] Migrations created for schema changes
- [ ] Database backed up regularly
- [ ] Connection pooling configured
- [ ] SSL enabled for production database

### Monitoring
- [ ] Error tracking set up (optional: Sentry)
- [ ] Logging configured (optional: Winston)
- [ ] Uptime monitoring (optional: UptimeRobot)

## Documentation

- [ ] README.md is up to date
- [ ] QUICKSTART.md tested by new developer
- [ ] ARCHITECTURE.md reflects current design
- [ ] API endpoints documented
- [ ] Environment variables documented
- [ ] Demo credentials documented

## Future Enhancements (Optional)

- [ ] Email notifications for advice
- [ ] Real-time updates (WebSocket)
- [ ] Advanced search functionality
- [ ] Pagination for large lists
- [ ] Bulk operations (import students)
- [ ] Grade reports (PDF generation)
- [ ] Academic calendar
- [ ] Parent portal
- [ ] Attendance tracking
- [ ] Fee management
- [ ] Dark mode
- [ ] PWA support
- [ ] Mobile apps (React Native)

---

**Status**: 🚀 Ready for Development
**Last Reviewed**: December 2026

**Notes**:
_Use this checklist during development and before deployment to ensure nothing is missed._
