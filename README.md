# 🎓 Attendance Monitoring System (MERN Stack)

A full-stack Attendance Monitoring System built with MongoDB, Express.js, React.js, and Node.js.

---

## 📁 Project Structure

```
attendance-system/
├── backend/
│   ├── config/         → MongoDB connection
│   ├── middleware/     → JWT auth middleware
│   ├── models/         → MongoDB schemas (User, Subject, Attendance, Leave)
│   ├── routes/         → API routes
│   ├── seed.js         → Demo data seeder
│   ├── server.js       → Express app entry point
│   ├── .env            → Environment variables
│   └── package.json
└── frontend/
    ├── public/
    └── src/
        ├── context/    → AuthContext (global login state)
        ├── pages/
        │   ├── student/    → Dashboard, Attendance, Leaves
        │   ├── faculty/    → Dashboard, MarkAttendance, Reports, ManageLeaves
        │   └── admin/      → Dashboard, ManageUsers, ManageSubjects
        ├── components/
        ├── utils/      → Axios API helper
        ├── App.js      → Routes
        └── index.js
```

---

## 🚀 STEP-BY-STEP SETUP GUIDE

### ✅ Step 1 — Install Prerequisites

Make sure you have these installed on your PC:
- **Node.js** (v18+): https://nodejs.org
- **MongoDB Community Server**: https://www.mongodb.com/try/download/community
- **VS Code**: https://code.visualstudio.com
- **Git** (optional): https://git-scm.com

---

### ✅ Step 2 — Extract the Project

1. Extract the ZIP file to a folder, e.g. `C:\Projects\attendance-system`
2. Open VS Code
3. Click **File → Open Folder** and select `attendance-system`

---

### ✅ Step 3 — Setup the Backend

Open a **New Terminal** in VS Code (`Ctrl + `` ` ``):

```bash
# Navigate to backend folder
cd backend

# Install all dependencies
npm install

# (Optional but recommended) Open .env file and check settings
# The default settings work if MongoDB is running locally
```

Your `.env` file should look like:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/attendance_db
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
```

---

### ✅ Step 4 — Start MongoDB

**Option A — MongoDB installed locally:**
- Open a new terminal and run: `mongod`
- Or start it from Windows Services

**Option B — MongoDB Atlas (Cloud, Free):**
1. Go to https://www.mongodb.com/atlas
2. Create a free cluster
3. Get your connection string
4. Replace `MONGO_URI` in `.env` with your Atlas connection string

---

### ✅ Step 5 — Seed Demo Data

```bash
# Inside backend/ folder:
node seed.js
```

This creates demo accounts and sample attendance data.

---

### ✅ Step 6 — Start the Backend Server

```bash
# Inside backend/ folder:
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:5000
✅ MongoDB Connected: localhost
```

---

### ✅ Step 7 — Setup the Frontend

Open a **second terminal** in VS Code:

```bash
# Navigate to frontend folder
cd frontend

# Install all dependencies
npm install

# Start the React development server
npm start
```

The browser will open at **http://localhost:3000** automatically.

---

## 🔑 Demo Login Credentials

| Role    | Email               | Password |
|---------|---------------------|----------|
| Admin   | admin@demo.com      | 123456   |
| Faculty | faculty@demo.com    | 123456   |
| Student | student@demo.com    | 123456   |

---

## 🌟 Features

### Student Portal
- View dashboard with overall attendance percentage
- Subject-wise attendance breakdown with progress bars
- See how many classes needed to reach 75%
- Apply for leave and track application status

### Faculty Portal
- Mark attendance (present / absent / late) for entire class
- Bulk mark all present or all absent
- View attendance reports with bar charts
- Approve or reject student leave applications

### Admin Portal
- View system-wide statistics
- Manage all users (activate / deactivate accounts)
- Create and manage subjects
- Assign faculty to subjects

---

## 🛠️ Tech Stack

| Layer     | Technology          |
|-----------|---------------------|
| Frontend  | React.js 18         |
| Routing   | React Router v6     |
| HTTP      | Axios               |
| Charts    | Chart.js / react-chartjs-2 |
| Alerts    | React Toastify      |
| Backend   | Node.js + Express   |
| Database  | MongoDB + Mongoose  |
| Auth      | JWT + bcryptjs      |

---

## 📡 API Endpoints

```
POST   /api/auth/login          → Login
POST   /api/auth/register       → Register
GET    /api/auth/profile        → Get profile

GET    /api/subjects            → List subjects
POST   /api/subjects            → Create subject (admin)

POST   /api/attendance/mark     → Mark attendance (faculty)
GET    /api/attendance/student/:id  → Student's own attendance
GET    /api/attendance/subject/:id  → All attendance for subject
GET    /api/attendance/report/low   → Low attendance alert list

GET    /api/leaves              → My / all leave applications
POST   /api/leaves              → Apply for leave (student)
PUT    /api/leaves/:id          → Approve/reject leave (faculty)

GET    /api/admin/stats         → Dashboard statistics
GET    /api/admin/users         → All users
PUT    /api/admin/user/:id/toggle → Activate/deactivate user
```

---

## ❓ Troubleshooting

**"Cannot connect to MongoDB"**
→ Make sure MongoDB service is running. Run `mongod` in terminal.

**"npm install fails"**
→ Make sure Node.js v18+ is installed. Run `node -v` to check.

**"Port 3000 already in use"**
→ Kill the process or run `set PORT=3001 && npm start` (Windows)

**CORS errors in browser**
→ Make sure backend is running on port 5000. Check the `proxy` in frontend/package.json.
