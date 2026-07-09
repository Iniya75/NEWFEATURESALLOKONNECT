# AlloKonnect — Advanced Employee Management & AI Engagement System

AlloKonnect has been enhanced with state-of-the-art **AI-Based Leave Handling**, a **Gamified Leaderboard & Reward System**, an **Employee Community Hub**, and a comprehensive **Workplace Health & Wellness Center**.

All components have been designed with a **modern, professional, corporate glassmorphism UI**, organized into clean modular files, and built on a **scalable full-stack architecture** (FastAPI Python backend + SQLite Database + Modular HTML5/CSS3/ES6 Frontend with offline/fallback resilience).

---

## 📂 Project Structure & Clean File Separation

```
zipfeatures/
├── README.md                      # Complete system documentation & architecture guide
├── allokonnect.html               # Original prototype reference
│
├── backend/                       # Python FastAPI Backend & SQLite DB
│   ├── requirements.txt           # Python package dependencies
│   ├── schema.sql                 # Clean SQL definition of all 15 tables
│   ├── seed.py                    # Seeding script with realistic multi-department dataset
│   ├── allokonnect.db             # Initialized SQLite database instance
│   │
│   └── app/                       # FastAPI application module
│       ├── __init__.py
│       ├── main.py                # Server entrypoint, CORS setup, API routers
│       ├── database.py            # SQLite connection pool & initialization helpers
│       ├── schemas.py             # Pydantic request & response models
│       │
│       ├── services/              # Business Logic & AI Engines
│       │   ├── __init__.py
│       │   ├── ai_engine.py       # Modular AI Leave Verification, Candidate Replacement Scoring & Wellness Coach
│       │   └── gamification.py    # Point calculation rules, Badge criteria checking & achievement unlocker
│       │
│       └── routes/                # REST API Endpoint Routers
│           ├── __init__.py
│           ├── employees.py       # Profile, skill coverage, role switching & notification endpoints
│           ├── leave.py           # 6-step AI Leave Handling workflow & schedule updates
│           ├── leaderboard.py     # Points logs, Leaderboard filtering & Badge status
│           ├── community.py       # Community feed, Poll voting, Idea points (+50 pts) & Event registration
│           ├── wellness.py        # Daily wellness check-in, mood history & active challenges
│           └── analytics.py       # Executive overview KPI data & coverage statistics
│
└── frontend/                      # Modern, Professional, Responsive Corporate Frontend
    ├── index.html                 # Main single-page application shell with navigation & role switching
    ├── css/
    │   └── style.css              # Comprehensive Design System: variables, dark/light themes, glassmorphism
    └── js/
        ├── app.js                 # Main application bootstrap & event controller
        ├── api.js                 # API Client with robust local fallback data for instant offline running
        ├── auth.js                # Role-based access control (Admin, HR, Manager, Employee switching)
        ├── charts.js              # Lightweight interactive chart rendering (SVG & custom gauges)
        │
        ├── components/
        │   └── navbar.js          # Sidebar, Topbar header, Notification drawer & mobile bottombar
        │
        └── modules/
            ├── dashboard.js       # Executive overview view with live metrics & quick actions
            ├── leave.js           # AI Leave Handling UI (Steps 1 to 6 with replacement cards & approval actions)
            ├── leaderboard.js     # Leaderboard tables, filtering, trend indicators & 8 achievement badges
            ├── community.js       # Feed, announcements, ideas (+50 pts), event registration & poll voting bars
            └── wellness.js        # Daily wellness check-in form, AI coaching tips & 7-day mood trend
```

---

## 🚀 Key Modules & Workflow Implementation

### 1. 🤖 AI-Based Leave Handling (6-Step Autonomous Workflow)
* **Step 1 — Employee Applies:** Employee submits Leave Type (`Casual`, `Sick`, `Earned`, `Maternity`), dates, and reason via the interactive modal.
* **Step 2 — AI Verification:** The `AILeaveEngine` checks available leave balance against requested duration, analyzes active shift schedules, ensures department staffing minimums (`>= 2` staff on shift), verifies no conflicting critical milestones, and checks skill coverage.
* **Step 3 — AI Replacement Recommendation:** If a staffing gap exists on the shift, AI scores candidate colleagues using a weighted multi-criteria algorithm:
  $$\text{Score} = (45 \times \text{Skill Overlap}) - (40 \times \text{Current Workload}) - (0.6 \times \text{Scheduled Hours}) + 25 \text{ (if matching shift)}$$
* **Step 4 — Manager Approval:** Managers receive the request with coverage status and recommended replacement details, along with `Approve & Auto-Update Schedule` and `Reject` buttons.
* **Step 5 — Automatic Schedule Update:** Upon approval, available leave balance is deducted, the employee's shift is marked `On Leave`, the recommended replacement is assigned `Replaced Coverage`, and attendance records are automatically synced.
* **Step 6 — Smart Notifications:** Instant notifications are dispatched to the employee (Approved), the replacement (Shift Assigned confirmation), and the manager (Coverage completed successfully).

---

### 2. 🏆 Gamified Employee Leaderboard & Reward System
* **Comprehensive Point System:**
  * **Attendance:** On-time Login (`+10`), Perfect Attendance Day (`+20`), Complete Full Workday (`+10`), Late Logins (`-5` to `-20`), Early Logout (`-15`), Unapproved Leave (`-50`).
  * **Productivity:** Task Completed (`+15`), Before Deadline (`+20`), Daily Tasks Complete (`+15`), Project Milestone (`+40`), Missed Deadline (`-30`), Ignore Assigned Task (`-25`).
  * **Learning:** Mandatory Training (`+30`), Optional Training (`+20`), Certification (`+50`).
  * **Team Contribution:** Help Colleague (`+15`), Manager Appreciation (`+25`), Peer Appreciation (`+10`), Approved Innovation Idea (`+50`).
  * **Company Events:** Workshop (`+20`), Seminar (`+20`), Hackathon (`+40`), Sports Day (`+30`), Cultural Event (`+30`), Blood Donation (`+40`), CSR Activity (`+50`), Annual Day (`+25`).
* **Dynamic Leaderboard:** Filtering supported across `Weekly`, `Monthly`, `Quarterly`, `Yearly`, `Department` (`Customer Support`, `Engineering`, `HR`, `Operations`), and `Branch` (`Main Campus`, `Tech Hub Bangalore`). Displays Rank, Badges, and Weekly Rank Changes (`▲ / ▼`).
* **8 Exclusive Achievement Badges:** Perfect Attendance (`+200 pts`), Early Bird (`+150 pts`), Star Performer (`+250 pts`), Team Player (`+150 pts`), Learning Champion (`+200 pts`), Innovation Badge (`+300 pts`), Event Enthusiast (`+200 pts`), Consistency Champion (`+400 pts`).

---

### 3. 💬 Community Hub & Engagement Wall
* **Discussion Feed & Announcements:** Categorized posts featuring company updates, peer recognition shoutouts, and technical discussions.
* **Idea & Suggestion Box:** Employees can submit improvement ideas (`+15 pts` on submission, `+50 bonus points` automatically awarded upon HR approval).
* **Interactive Polls & Surveys:** Dynamic real-time voting with instant percentage bar calculation.
* **Event Registration:** One-click registration for workshops, hackathons, sports days, and CSR drives that immediately awards participation points.
* **Birthday & Anniversary Celebrations:** Dedicated celebration cards with `Send Wishes (+10 Pts)` action triggers.

---

### 4. 🌿 Workplace Health & Wellness Center
* **Daily Wellness Check-In:** Employees report emotional mood (`😄, 🙂, 😐, 😔, 😣`), stress level slider (`1–10`), energy level slider (`1–10`), and sleep quality (`Yes/Somewhat/No`).
* **AI Wellness Coach:** The `AIWellnessEngine` analyzes the responses and delivers instant, tailored vitality suggestions (e.g., 5-minute breathing break for high stress, 20-20-20 eye rest rule for fatigue).
* **7-Day Mood Trend Tracker:** Visual chart plotting emotional rhythm and stress fluctuation over the past week.
* **Reminders & Challenges:** Toggles for Hydration (`every 2 hrs`) and Mindful Break (`every 90 mins`) alongside active challenges (`7-Day Hydration`, `10,000 Steps`) with points and badges.

---

## 🛠️ How to Run & Verify

### A. Running the Python Backend Server
1. Open terminal inside `backend/`:
   ```powershell
   cd "c:\Users\Iniya N\Desktop\zipfeatures\backend"
   python -m pip install -r requirements.txt
   ```
2. Initialize or re-seed the SQLite database:
   ```powershell
   python seed.py
   ```
3. Start the FastAPI API server:
   ```powershell
   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   * *The REST API and OpenAPI interactive documentation are now live at `http://localhost:8000/docs`.*

### B. Launching the Frontend Web Application
You can run the frontend in **two ways**:
1. **Directly open (`index.html`) in your browser:**
   Double-click `frontend/index.html` (or open with Chrome/Edge). Thanks to our `ApiClient.handleFallback()` engine, the UI works smoothly out of the box with realistic local data even if the backend is not running!
2. **With a local web server (Recommended):**
   ```powershell
   cd "c:\Users\Iniya N\Desktop\zipfeatures\frontend"
   python -m http.server 3000
   ```
   Then open `http://localhost:3000` in your web browser.

---

## 🔐 Role-Based Access Control Simulator
Use the **Role Selector dropdown** located at the bottom of the sidebar (or top right header on mobile) to seamlessly switch between:
* **👑 Admin / Manager (`mgr_1` — Vikram Singhania):** Unlocks Step 4 Manager approval actions for leave requests, organization-wide coverage metrics, and recognition authority.
* **👩‍💻 Employee (`e6` — Iniya Kumar):** Unlocks Step 1 Leave Application submission, check-in forms, peer appreciations (`+10 pts`), and community participation.
* **👩‍💼 HR (`hr_1` — Ananya Verma):** Unlocks announcement posting, innovation idea approvals, and wellness challenge monitoring.
