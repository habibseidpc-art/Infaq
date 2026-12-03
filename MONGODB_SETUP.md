# MongoDB Atlas Setup (Free - 5 minutes)

## Step 1: Create Free MongoDB Atlas Account
1. Go to https://cloud.mongodb.com
2. Sign up with Google or email (free)

## Step 2: Create a Free Cluster
1. Click "Build a Database"
2. Choose **FREE (M0 Shared)** tier
3. Select any region (e.g., AWS us-east-1)
4. Click "Create"

## Step 3: Create Database User
1. Under "Security > Database Access" → "Add New Database User"
2. Set username: `infaqadmin`
3. Set password: something strong (e.g., `Infaq2026!`)
4. Role: "Atlas admin" → Click "Add User"

## Step 4: Allow Your IP
1. Under "Security > Network Access" → "Add IP Address"
2. Click "Allow Access from Anywhere" (0.0.0.0/0)
3. Click "Confirm"

## Step 5: Get Connection String
1. Click "Connect" on your cluster
2. Choose "Drivers"
3. Copy the string — it looks like:
   mongodb+srv://infaqadmin:Infaq2026!@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority

## Step 6: Paste into .env
Open C:\infaq\backend\.env and set:

MONGODB_URI="mongodb+srv://infaqadmin:Infaq2026!@cluster0.xxxxx.mongodb.net/infaq_jemma?retryWrites=true&w=majority"

(Add /infaq_jemma before the ? — this is the database name)

## Step 7: Run Seed
In terminal:
  cd C:\infaq\backend
  npm run db:seed

## Done! Login at http://localhost:5173
  Admin:   admin / admin123
  Teacher: ustaz.ahmed / teacher123
  Student: bilal.m / student123
