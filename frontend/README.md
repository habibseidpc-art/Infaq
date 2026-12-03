# Infaq Jemma Frontend

React + Vite + TypeScript + TanStack Query + Tailwind CSS

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` with your backend URL:
```
VITE_API_URL=http://localhost:4000
```

### 3. Start development server
```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

## Login Credentials

After running backend seed:

| Role    | Username       | Password    |
|---------|----------------|-------------|
| Admin   | admin          | admin123    |
| Teacher | ustaz.ahmed    | teacher123  |
| Teacher | ustaza.fatima  | teacher123  |
| Student | bilal.m        | student123  |

## Features

### Admin
- Dashboard with statistics
- Manage teachers and students
- View all scores and filter by course/teacher
- Student ranking with CSV export

### Teacher
- Create and manage courses
- Enroll/remove students
- Upload PDFs and videos with progress tracking
- Create assessments and enter marks
- Release scores to students
- Send advice to courses or individual students

### Student
- View enrolled courses grouped by teacher
- Access course materials (PDFs and videos)
- View released test scores
- Check overall total and rank
- Receive and read advice from teachers

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Navigation
- **TanStack Query** - Data fetching and caching
- **Axios** - HTTP client
- **React Hook Form** + **Zod** - Form validation
- **Tailwind CSS** - Styling
- **react-i18next** - Internationalization (English & Amharic)
- **react-toastify** - Notifications

## Folder Structure

```
src/
├── api/          # API client and endpoints
├── components/   # Reusable UI components
├── context/      # Auth context
├── hooks/        # Custom React hooks
├── i18n/         # Internationalization
├── pages/        # Route pages
│   ├── admin/    # Admin pages
│   ├── teacher/  # Teacher pages
│   └── student/  # Student pages
└── types/        # TypeScript types
```
