# 🚀 Quick Start Guide - Infaq Jemma School Portal

This guide will get you up and running in under 10 minutes.

## Prerequisites

Before you start, make sure you have:
- ✅ Node.js (v18+) installed
- ✅ PostgreSQL database (can use free tiers from [Neon](https://neon.tech/) or [Supabase](https://supabase.com/))
- ✅ Cloudinary account (free tier works - sign up at [cloudinary.com](https://cloudinary.com/))

## Step-by-Step Setup

### 1️⃣ Backend Setup (5 minutes)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

**Edit `.env` file** with your credentials:
```env
DATABASE_URL="postgresql://username:password@host:5432/database"
JWT_SECRET="make-this-a-long-random-string"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-key"
CLOUDINARY_API_SECRET="your-secret"
FRONTEND_URL="http://localhost:5173"
```

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with demo data
npm run db:seed

# Start backend server
npm run dev
```

✅ Backend running on `http://localhost:4000`

### 2️⃣ Frontend Setup (3 minutes)

**Open a new terminal:**

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

**Edit `.env` file:**
```env
VITE_API_URL=http://localhost:4000
```

```bash
# Start frontend server
npm run dev
```

✅ Frontend running on `http://localhost:5173`

### 3️⃣ Login & Explore! (1 minute)

Open your browser to `http://localhost:5173`

**Try these accounts:**

👑 **Admin Access:**
- Username: `admin`
- Password: `admin123`

👨‍🏫 **Teacher Access:**
- Username: `ustaz.ahmed`
- Password: `teacher123`

🎓 **Student Access:**
- Username: `bilal.m`
- Password: `student123`

## 📱 What to Test

### As Admin:
1. View dashboard statistics
2. Create a new teacher or student
3. View all scores and rankings
4. Export ranking as CSV

### As Teacher:
1. Create a new course
2. Add students to your course
3. Upload a PDF or video material
4. Create an assessment and enter marks
5. Send advice to your course

### As Student:
1. Browse your courses
2. View materials and videos
3. Check your test scores
4. View your overall rank
5. Read advice from teachers

## 🔧 Troubleshooting

### "Cannot connect to database"
- Double-check your `DATABASE_URL` in backend `.env`
- Make sure PostgreSQL is running
- Try running `npm run db:push` again

### "CORS error"
- Ensure backend is running on port 4000
- Check `FRONTEND_URL` in backend `.env` matches `http://localhost:5173`

### "File upload failed"
- Verify Cloudinary credentials in backend `.env`
- Check your Cloudinary account is active

### "npm install fails"
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Make sure you're using Node.js v18 or higher

## 🎯 Next Steps

1. **Customize the theme**: Edit `frontend/tailwind.config.js`
2. **Add more languages**: Edit files in `frontend/src/i18n/locales/`
3. **Change seeded data**: Edit `backend/src/seed.ts`
4. **Deploy**: See main README.md for deployment instructions

## 🆘 Need Help?

- Check the full README.md in the root folder
- Review backend/README.md for API documentation
- Review frontend/README.md for frontend architecture

---

**You're all set! Happy coding! 🎉**
