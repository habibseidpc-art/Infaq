# Infaq Jemma School Portal

A complete full-stack school management system with three roles: Admin, Teacher, and Student.

## 🎯 Features

### Admin
- **Dashboard**: View statistics (teachers, students, courses count)
- **User Management**: CRUD for teachers and students (create accounts with username/password)
- **Scores Overview**: View all marks with filters by course/teacher
- **Ranking System**: Student ranking by total scores with CSV export
- **Account Management**: Reset passwords for any user

### Teacher
- **Course Management**: Create and manage courses
- **Student Enrollment**: Add/remove students from courses
- **Materials**: Upload PDFs and videos with progress tracking
- **Assessments**: Create tests, enter marks, release scores to students
- **Advice System**: Send messages to entire courses or individual students

### Student
- **Dashboard**: View all enrolled courses grouped by teacher
- **Course View**: Access materials (PDFs/videos) and released test scores
- **Summary**: Overall total score and class rank
- **Advice Inbox**: Receive messages from teachers with unread badges

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT in httpOnly cookies
- **Security**: bcrypt, helmet, cors, express-rate-limit
- **File Upload**: multer + Cloudinary (PDFs and videos)
- **Validation**: Zod

### Frontend
- **Framework**: React 18 with Vite
- **Language**: TypeScript
- **Routing**: React Router v6
- **State Management**: TanStack Query (React Query)
- **HTTP Client**: Axios with credentials
- **Forms**: react-hook-form + Zod validation
- **Styling**: Tailwind CSS (mobile-first)
- **i18n**: react-i18next (English & Amharic)
- **Notifications**: react-toastify

## 📁 Project Structure

```
infaq/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # Database schema
│   ├── src/
│   │   ├── lib/
│   │   │   ├── prisma.ts        # Prisma client
│   │   │   ├── jwt.ts           # JWT utilities
│   │   │   └── cloudinary.ts    # File upload config
│   │   ├── middleware/
│   │   │   └── auth.ts          # Auth & role guards
│   │   ├── routes/
│   │   │   ├── auth.ts          # Login/logout/me
│   │   │   ├── admin.ts         # Admin endpoints
│   │   │   ├── teacher.ts       # Teacher endpoints
│   │   │   └── student.ts       # Student endpoints
│   │   ├── seed.ts              # Database seeder
│   │   └── index.ts             # Express app
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── api/                 # API client & endpoints
    │   ├── components/          # Reusable components
    │   ├── context/             # Auth context
    │   ├── hooks/               # Custom hooks
    │   ├── i18n/                # Translations (EN/AM)
    │   ├── pages/
    │   │   ├── admin/           # Admin pages
    │   │   ├── teacher/         # Teacher pages
    │   │   └── student/         # Student pages
    │   ├── types/               # TypeScript types
    │   ├── App.tsx              # Main app with routes
    │   ├── main.tsx             # Entry point
    │   └── index.css            # Global styles
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── .env.example
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database (Neon, Supabase, or local)
- Cloudinary account (for file uploads)

### Backend Setup

1. **Navigate to backend folder**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your values:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/infaq_jemma"
   JWT_SECRET="your-super-secret-jwt-key"
   CLOUDINARY_CLOUD_NAME="your-cloud-name"
   CLOUDINARY_API_KEY="your-api-key"
   CLOUDINARY_API_SECRET="your-api-secret"
   FRONTEND_URL="http://localhost:5173"
   PORT=4000
   ```

4. **Generate Prisma client**:
   ```bash
   npm run db:generate
   ```

5. **Run migrations**:
   ```bash
   npm run db:migrate
   ```
   Or for quick setup without migration history:
   ```bash
   npm run db:push
   ```

6. **Seed database**:
   ```bash
   npm run db:seed
   ```

7. **Start development server**:
   ```bash
   npm run dev
   ```

Backend runs on `http://localhost:4000`

### Frontend Setup

1. **Navigate to frontend folder** (in a new terminal):
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```env
   VITE_API_URL=http://localhost:4000
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

Frontend runs on `http://localhost:5173`

## 👤 Demo Accounts

After running the seed script, use these credentials:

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

## 📊 Database Schema

The system uses 8 main models:

- **User**: Stores admin, teacher, and student accounts
- **Course**: Courses created by teachers
- **Enrollment**: Student-course relationship
- **Material**: PDFs and videos for courses
- **Assessment**: Tests/exams for courses
- **Score**: Student marks for assessments
- **Advice**: Messages from teachers to students/courses
- **AdviceRead**: Tracks which students have read advice

## 🔒 Security Features

- JWT authentication with httpOnly cookies
- Password hashing with bcrypt (cost factor: 12)
- Role-based access control (RBAC)
- Rate limiting on login endpoint (10 attempts per 15 minutes)
- CORS configuration
- Helmet security headers
- Input validation with Zod
- SQL injection protection via Prisma

## 📱 Mobile-First Design

- Bottom navigation on mobile, sidebar on desktop
- Responsive cards and tables
- Touch-friendly buttons and forms
- Optimized for small screens
- Progressive enhancement

## 🌍 Internationalization

- English and Amharic support
- Language switcher in navbar
- Persistent language preference (localStorage)
- Easy to add more languages

## 📦 Build & Deploy

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
```
Build output in `dist/` folder ready for deployment.

## 🔧 Development Commands

### Backend
- `npm run dev` - Start dev server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run production build
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:push` - Push schema without migrations
- `npm run db:seed` - Seed database with demo data
- `npm run db:studio` - Open Prisma Studio GUI

### Frontend
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🎨 Customization

### Theme Colors
Edit `frontend/tailwind.config.js`:
```javascript
colors: {
  primary: {
    // Customize color palette
  }
}
```

### Add Translations
Edit `frontend/src/i18n/locales/en.json` and `am.json`

## 📝 API Documentation

See individual README files:
- Backend: `backend/README.md`
- Frontend: `frontend/README.md`

## 🐛 Troubleshooting

### Database Connection Error
- Check `DATABASE_URL` in `.env`
- Ensure PostgreSQL is running
- Verify database exists and credentials are correct

### File Upload Error
- Check Cloudinary credentials in `.env`
- Verify file size is under 500MB
- Check file type (PDF or video formats only)

### CORS Error
- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check that credentials are enabled in Axios config

## 📄 License

This project is for educational purposes.

## 👥 Credits

Built for **Infaq Jemma** - A modern Islamic school management system.

---

**Happy Teaching & Learning! 📚🎓**
