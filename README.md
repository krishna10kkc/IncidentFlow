# 🚨 IncidentFlow – Smart Incident Management System

> **A modern, full-stack MERN platform for reporting, assigning, tracking, and resolving organization incidents in real time.**

[![Live Web App](https://img.shields.io/badge/Live_App-incident--flow--sigma.vercel.app-blue?style=for-the-badge&logo=vercel)](https://incident-flow-sigma.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend_API-incidentflow--tasc.onrender.com-green?style=for-the-badge&logo=render)](https://incidentflow-tasc.onrender.com/api/health)
[![Database](https://img.shields.io/badge/Database-MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/atlas)
[![GitHub](https://img.shields.io/badge/GitHub-IncidentFlow-181717?style=for-the-badge&logo=github)](https://github.com/krishna10kkc/IncidentFlow)

---

## 🌐 Live Production Links

* 💻 **Frontend Web App (Vercel):** [https://incident-flow-sigma.vercel.app](https://incident-flow-sigma.vercel.app)
* ⚙️ **Backend API (Render):** [https://incidentflow-tasc.onrender.com](https://incidentflow-tasc.onrender.com)
* 🩺 **Live Health Check:** [https://incidentflow-tasc.onrender.com/api/health](https://incidentflow-tasc.onrender.com/api/health)

---

## 💡 What is IncidentFlow?

In schools, offices, hospitals, and stadiums, things break every day: network cables fail, elevators stall, power drops, or safety hazards appear. Usually, these issues get lost in emails or WhatsApp messages.

**IncidentFlow** solves this problem completely:
1. Anyone can **report** an incident in seconds with a title, description, category, and location.
2. Managers & Admins **review** the report and **assign** the best technician for the job.
3. Technicians **accept** the ticket, post updates, add internal notes, and **resolve** the issue.
4. Leaders get **real-time visual dashboards** with charts tracking resolution speed, open hazards, and team workload.

---

## 🔑 Try It Instantly (Demo Accounts)

You can sign up for a new account or use the **1-Click Demo Login** buttons on the login page:

| Role | Email | Password | What Can They Do? |
| :--- | :--- | :--- | :--- |
| 👑 **Administrator** | `admin@incidentflow.io` | `Admin@12345` | Full access: assign tickets, manage users, see system analytics & trends |
| 🔧 **Technician** | `alex.tech@incidentflow.io` | `Tech@12345` | Accept assigned tickets, update statuses, add resolution & private notes |
| 👤 **Reporter** | `sarah.reporter@incidentflow.io` | `Report@12345` | Submit new tickets, track personal issues, comment on tickets |

---

## 🔄 How It Works (Simple 4-Step Flow)

```
  1. REPORT                   2. ASSIGN                 3. WORK & RESOLVE             4. CLOSE
┌──────────────┐          ┌──────────────┐          ┌───────────────────┐          ┌──────────────┐
│ User submits │ ───────► │ Admin triage │ ───────► │ Technician works  │ ───────► │ Ticket closed│
│ new incident │          │ & assigns    │          │ & marks Resolved  │          │ with audit   │
└──────────────┘          └──────────────┘          └───────────────────┘          └──────────────┘
```

1. **Submit Incident:** Staff or visitors report an issue (e.g. `Broken HVAC in Building B`). The system assigns a readable ticket number like `INC-2026-0001`.
2. **Assign Technician:** The Administrator reviews the ticket priority (`Low`, `Medium`, `High`, `Critical`) and assigns an available technician.
3. **Resolve:** The technician gets an in-app notification, accepts the ticket, investigates, updates status to `In Progress`, and logs resolution notes when finished.
4. **Close & Audit:** The incident is marked `Resolved` or `Closed`. Every action, comment, and timestamp is permanently recorded in the ticket history.

---

## ✨ Key Features

* 📊 **Interactive Analytics Dashboard:** Real-time graphs showing 30-day incident trends, priority breakdowns, category distributions, and technician workload.
* 🎫 **Ticket Lifecycle Management:** Structured status transitions (`Open` ➔ `Assigned` ➔ `In Progress` ➔ `On Hold` ➔ `Resolved` ➔ `Closed`).
* 👥 **Role-Based Access Control (RBAC):** Dedicated permissions for Admins, Technicians, and Reporters.
* 💬 **Discussion & Internal Notes:** Communicate directly on ticket records. Technicians can write private internal diagnosis notes hidden from reporters.
* 🔔 **In-App Notifications:** Instant bell notifications when a ticket is assigned, resolved, or updated.
* 🔍 **Fast Search & Filter:** Filter tickets by status, priority, department, date, or keywords.
* 🔒 **Enterprise-Grade Security:** Passwords hashed with `bcrypt`, authentication via `JWT` tokens and secure HTTP cookies, protected by `helmet` and CORS.

---

## 🛠 Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v7, Recharts, Lucide Icons, Axios |
| **Backend** | Node.js (ES Modules), Express.js, Mongoose ODM, express-validator |
| **Database** | MongoDB Atlas (Cloud Cluster with automated indexing & aggregation) |
| **Security** | JSON Web Tokens (JWT), bcryptjs password hashing, Helmet, Rate Limiter |
| **Testing** | Node.js native test runner (`node --test`), Supertest, MongoMemoryServer |
| **Deployment** | Vercel (Frontend SPA) + Render (Backend Web Service) |

---

## 📁 Project Structure

```
IncidentFlow/
├── frontend/                 # React + Vite Client Application
│   ├── src/
│   │   ├── components/       # UI Components (Navbar, Sidebar, Charts, Modals)
│   │   ├── context/          # React AuthContext & Global State
│   │   ├── pages/            # Dashboard, Incidents, Login, Register, Users
│   │   └── services/         # Centralized Axios API services
│   └── package.json
│
├── backend/                  # Node.js + Express API Server
│   ├── config/               # Database connection (MongoDB Atlas)
│   ├── controllers/          # Business logic (Auth, Incidents, Users, Comments)
│   ├── middleware/           # Auth guard, Role verification, Error handler
│   ├── models/               # Schemas: User, Incident, Comment, Activity, Notification
│   ├── routes/               # REST API route handlers
│   ├── tests/                # Automated integration test suite
│   └── package.json
│
└── README.md
```

---

## 🚀 Quick Start (Run Locally)

### 1. Clone the repository
```bash
git clone https://github.com/krishna10kkc/IncidentFlow.git
cd IncidentFlow
```

### 2. Configure Environment Files
Create a `.env` file in `backend/`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
FRONTEND_URL=http://localhost:5173
CLIENT_URL=http://localhost:5173
```

Create a `.env` file in `frontend/`:
```env
VITE_API_BASE_URL=/api
```

### 3. Install & Run
```bash
# Terminal 1: Run Backend API
cd backend
npm install
npm run dev

# Terminal 2: Run Frontend Client
cd frontend
npm install
npm run dev
```

Visit **http://localhost:5173** in your web browser.

---

## 🧪 Automated Testing

IncidentFlow includes an end-to-end integration test suite covering registration, login, role restrictions, incident lifecycle, comments, and analytics:

```bash
cd backend
npm test
```

✅ **32 automated tests passing with 0 failures.**

---

## ☁️ Deployment Architecture

* **Frontend:** Deployed on **Vercel** with automatic SPA rewrites (`vercel.json`) and direct connection to Render backend.
* **Backend:** Deployed on **Render** running Node.js, listening on `0.0.0.0` with CORS configured for the Vercel domain.
* **Database:** Hosted on **MongoDB Atlas** with automated connection pooling and resilient timeout handling.

---

## 📄 License
This project was built for educational and portfolio demonstration purposes. Distributed under the ISC License.
