 HEAD
# 🛡️ HOSTEL GUARDIAN

> **“Report it. Track it. Fix it. Verify it. Prevent it.”**  
> *A Smart, Transparent, and Data-Driven Hostel Maintenance, Accountability, and Preventive-Maintenance Platform for Colleges.*

---

## 📌 1. PRODUCT VISION & CORE DIFFERENTIATOR

Hostel Guardian transforms college hostel maintenance from an informal, opaque complaint process into an airtight, trackable, and data-driven accountability loop.

### The Fundamental Differentiator:
> **A complaint is never considered permanently resolved merely because staff marks it as completed. The resident student must verify the repair.**  
> Furthermore, historical complaint data is analyzed by a pattern-clustering engine to uncover recurring infrastructure decay before major pipe bursts, electrical fires, or campus-wide disruptions occur.

### Positioned Around Real Differentiators:
We acknowledge that standard hostel-management and college ERP products already exist with ticketing features. Hostel Guardian is specifically positioned around:
1. **Student Verification Gate:** The student is the final sign-off authority.
2. **Photographic Repair Evidence:** Mandatory after-repair photo, repair notes, and parts/materials used.
3. **Accountability Reopen Workflow:** 1-click rejection transitions tickets back to technicians with immediate supervisor alerts.
4. **Recurring Pattern Intelligence:** Automated 30-day clustering detects systemic pipeline and electrical failures.
5. **Interactive Hostel Problem Heatmap:** Visual floor-by-floor room health monitoring (Green / Yellow / Red).
6. **Smart Intent Classification:** Automated category, severity, and response SLA suggestion with zero fake claims.

---

## 👥 2. USER ROLES & CAPABILITIES

### 🎓 1. Student
- **Submit Complaint:** Smart category and severity auto-suggestion, upload photos, specify location.
- **Track Lifecycle:** Real-time visual timeline from submission to resolution.
- **Inspect Repair Proof:** View technician before/after photos, notes, and parts used.
- **Verify or Reopen:**
  - `[ YES, PROBLEM FIXED ]` ➔ Closes ticket permanently with 5-star rating & feedback.
  - `[ NO, PROBLEM STILL EXISTS ]` ➔ Reopens ticket with reason and photo evidence, notifying supervisor.
- **Complaint History:** Complete audit trail of past issues in their room.

### 🏛️ 2. Warden / Chief Admin
- **Supervisor Command Center:** Overview of all tickets across all hostels and blocks.
- **Smart Queue & Filters:** Filter by Hostel, Building, Floor, Room, Category, Severity, and Status.
- **Dispatch Technicians:** Assign complaints to specialized staff with customized response SLA hours.
- **Priority Override:** Adjust priority and severity with audited reason logged in the timeline.
- **Preventive Maintenance Intelligence:** Review recurring pattern alerts (e.g. *"Plumbing complaints have increased significantly in Gargi Girls Hostel Block B"*).
- **Interactive Hostel Heatmap:** Floor-by-floor room health visualization.
- **Staff Directory & Workload:** Monitor technician active tasks, completion rate, and student feedback ratings.

### 🔧 3. Maintenance Staff (Technicians)
- **Workbench:** View assigned tasks, room numbers, priority badges, and SLA deadlines.
- **Status Transitions:** Mark work as `IN_PROGRESS` upon arrival.
- **Submit Repair Proof:** Upload mandatory after-repair photo, repair description, and materials used.
- **Student Verification Gate:** Submit work for resident student sign-off (`WAITING_FOR_STUDENT_VERIFICATION`).
- **Reopened Task Alerts:** Dedicated queue for tasks rejected by students with student explanations.

---

## 🔄 3. COMPLAINT LIFECYCLE

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: Student files problem (Smart Categorization)
    SUBMITTED --> UNDER_REVIEW: Warden reviews
    SUBMITTED --> ASSIGNED: Warden dispatches staff
    UNDER_REVIEW --> ASSIGNED: Warden assigns staff
    ASSIGNED --> IN_PROGRESS: Staff clicks Start Work
    IN_PROGRESS --> REPAIR_COMPLETED: Staff fixes problem
    REPAIR_COMPLETED --> WAITING_FOR_STUDENT_VERIFICATION: Staff uploads repair photo & notes
    
    state "Student Verification Gate" as SVG {
        WAITING_FOR_STUDENT_VERIFICATION --> VERIFIED: Student clicks "YES, PROBLEM FIXED"
        WAITING_FOR_STUDENT_VERIFICATION --> REOPENED: Student clicks "NO, PROBLEM STILL EXISTS"
    }
    
    VERIFIED --> CLOSED: Ticket permanently closed
    REOPENED --> IN_PROGRESS: Returned to technician with alert
    
    IN_PROGRESS --> ESCALATED: Overdue SLA breach
    ASSIGNED --> ESCALATED: Overdue SLA breach
    ESCALATED --> ASSIGNED: Supervisor re-dispatches
    
    CLOSED --> [*]
```

---

## 🏗️ 4. SYSTEM ARCHITECTURE

```mermaid
graph TD
    subgraph Frontend ["Frontend (React 19 + Vite + Tailwind CSS)"]
        UI[Responsive Modern UI]
        DemoBar["1-Click Demo Bar (Jury Persona Switcher)"]
        StudentDash[Student Dashboard & Verification Banner]
        WardenDash[Warden Analytics & Dispatch Center]
        StaffDash[Maintenance Staff Workbench]
        HeatmapView[Interactive Hostel Heatmap]
        Charts[Recharts Data Visualizations]
    end

    subgraph Backend ["Backend (Node.js + Express REST API)"]
        API[Express Router /api]
        AuthCtrl[JWT Auth & Role Guard]
        ComplaintCtrl[Complaint Lifecycle Engine]
        Classifier[Smart Intent Classifier Service]
        RecurringEngine[Recurring Issue Detection Engine]
        NotifService[In-App Notification Center]
        UploadService[Multer Evidence Storage]
    end

    subgraph Database ["Relational Database (Prisma ORM + SQLite)"]
        UserTable[(Users & Profiles)]
        HostelTable[(Hostels & Rooms)]
        ComplaintTable[(Complaints & Lifecycle)]
        EvidenceTable[(Repair Evidence)]
        TimelineTable[(Immutable Audit Timeline)]
        PreventiveTable[(Preventive Inspections)]
    end

    UI --> API
    API --> AuthCtrl
    API --> ComplaintCtrl
    API --> Classifier
    API --> RecurringEngine
    API --> NotifService
    API --> UploadService
    ComplaintCtrl --> Database
    RecurringEngine --> Database
    AuthCtrl --> Database
```

---

## 🗄️ 5. DATABASE ENTITY-RELATIONSHIP DESIGN

```mermaid
erDiagram
    USER ||--o| STUDENT_PROFILE : has
    USER ||--o| WARDEN_PROFILE : has
    USER ||--o| MAINTENANCE_PROFILE : has
    USER ||--o{ COMPLAINT : files
    USER ||--o{ COMPLAINT : assigned_to
    USER ||--o{ NOTIFICATION : receives

    HOSTEL ||--o{ ROOM : contains
    HOSTEL ||--o{ COMPLAINT : located_in
    HOSTEL ||--o{ PREVENTIVE_INSPECTION : generates

    COMPLAINT ||--o{ COMPLAINT_IMAGE : contains
    COMPLAINT ||--o{ COMPLAINT_TIMELINE : tracks
    COMPLAINT ||--o{ REPAIR_EVIDENCE : documents
    COMPLAINT ||--o{ VERIFICATION : verifies

    COMPLAINT {
        string id PK
        string complaintCode UK
        string studentId FK
        string hostelId FK
        string roomNumber
        string category
        string severity
        string priority
        string status
        string assignedStaffId FK
        datetime slaDeadline
        int reopenedCount
    }

    REPAIR_EVIDENCE {
        string id PK
        string complaintId FK
        string staffId FK
        string beforeImageUrl
        string afterImageUrl
        string repairNotes
        string partsUsed
    }

    VERIFICATION {
        string id PK
        string complaintId FK
        string studentId FK
        boolean isFixed
        int feedbackRating
        string studentComments
    }
```

---

## 📊 6. COMPETITOR & EXISTING PLATFORMS COMPARISON

| Feature / Capability | Conventional Campus ERPs | Hostel Guardian |
| :--- | :--- | :--- |
| **Final Resolution Authority** | Staff or Admin only | **Student Verification Gate (Mandatory sign-off)** |
| **Repair Proof** | Optional text note | **Mandatory after-repair photo, notes & parts logged** |
| **Reopen Flow** | File entirely new ticket | **1-Click Reopen with supervisor notification** |
| **Recurring Issue Intelligence** | None (tickets are isolated) | **Automated 30-day clustering & inspection alerts** |
| **Visual Hostel Heatmap** | Generic tabular reports | **Floor-by-floor Green/Yellow/Red room health map** |
| **Classification Engine** | Manual dropdown | **Deterministic NLP + AI intent analysis** |
| **Audit Timeline** | Basic timestamps | **Chronological immutable timeline with actor roles** |

---

## 🚀 7. QUICK START GUIDE

### Prerequisites
- **Node.js** (v18+ or v22+)
- **npm** (v9+ or v10+)

### One-Command Setup & Seed:
Clone the repository and run:

```bash
# 1. Install root dependencies
npm install

# 2. Setup backend & database
cd backend
npm install
npx prisma db push
npm run seed
cd ..

# 3. Setup frontend
cd frontend
npm install
cd ..
```

### Running the Application:

#### Option A: Unified Start (Both Backend and Frontend)
```bash
npm run dev
```

#### Option B: Separate Terminals
```bash
# Terminal 1 - Backend (Port 5000)
cd backend
npm run dev

# Terminal 2 - Frontend (Port 5173)
cd frontend
npm run dev
```

Open your browser at:  
👉 **`http://localhost:5173`** (Frontend connects to Backend at `http://localhost:5000`)

---

## 🔑 8. DEMO CREDENTIALS

> 💡 **Tip for Ideathon Judges:** Use the interactive **DEMO SWITCHER bar** at the top of the app to switch personas with a single click without typing passwords!

| Role | Name & Details | Email | Password |
| :--- | :--- | :--- | :--- |
| **Student** | Aarav Sharma (Aryabhatta Hostel, Room A103) | `aarav.student@hostelguardian.edu` | `password123` |
| **Student** | Priya Patel (Gargi Hostel, Room B204) | `priya.student@hostelguardian.edu` | `password123` |
| **Chief Warden** | Dr. Ramesh Kumar (Aryabhatta / Campus) | `warden.ramesh@hostelguardian.edu` | `password123` |
| **Senior Warden** | Prof. Sunita Menon (Gargi Girls Hostel) | `warden.sunita@hostelguardian.edu` | `password123` |
| **Plumber** | Raju M. (Senior Plumbing Specialist) | `raju.plumber@hostelguardian.edu` | `password123` |
| **Electrician** | Vikram Sharma (Electrical & AC Specialist) | `vikram.electrician@hostelguardian.edu` | `password123` |
| **Carpenter** | Suresh Kumar (Furniture Specialist) | `suresh.carpenter@hostelguardian.edu` | `password123` |

---

## 🎬 9. COMPLETE END-TO-END DEMO SCENARIO

Follow this 6-step walkthrough during ideathon presentations:

1. **Student Reports a Problem:**
   - Click **Student (Aarav)** on the Demo Bar.
   - Click **`+ REPORT A PROBLEM`**.
   - Type title: *"Water is continuously leaking from bathroom ceiling"*.
   - Notice the **Smart Classification Banner**: Instantly suggests `Category: Plumbing`, `Severity: HIGH`, `SLA: 4h`.
   - Submit the ticket. Ticket code generated (e.g. `HG-2026-0022`).

2. **Warden Dispatches Technician:**
   - Click **Warden (Dr. Ramesh)** on the Demo Bar.
   - View new complaint in the queue. Click **Assign**.
   - Select **Raju M. (Plumbing)** and set 4h SLA. Submit assignment.

3. **Technician Repairs & Uploads Proof:**
   - Click **Staff (Raju Plumber)** on the Demo Bar.
   - Click **[ START WORK ]** (Status transitions to `IN_PROGRESS`).
   - Click **[ UPLOAD PROOF ]**, enter repair note: *"Replaced brass valve adapter and silicone seal"*, attach after-photo, and submit.
   - Status transitions to `WAITING_FOR_STUDENT_VERIFICATION`.

4. **Student Accountability Gate (Testing Reopen):**
   - Click **Student (Aarav)** on the Demo Bar.
   - An eye-catching purple card appears: *"Has this problem been fixed?"*.
   - Click **[ NO, PROBLEM STILL EXISTS ]**.
   - Enter reason: *"Slow drip still visible from the upper joint"*.
   - Status becomes **`REOPENED`**; technician and warden receive urgent alerts.

5. **Final Sign-off & Confetti Closure:**
   - Technician re-fixes joint.
   - Student clicks **[ YES, PROBLEM FIXED ]** with 5-star rating!
   - Celebration confetti fires, ticket status permanently becomes **`CLOSED`**.

6. **Warden Recurring Intelligence & Heatmap:**
   - Switch to **Warden (Dr. Ramesh)**.
   - Open **Recurring Patterns** tab: Show **`⚠ RECURRING ISSUE DETECTED: 4 Plumbing complaints in Gargi Girls Hostel Block B`** and recommendation *"Inspect the main water riser line, floor trap joints, and valve seals"*.
   - Open **Hostel Heatmap** tab: Explore the visual Green/Yellow/Red room health map and click any room to inspect complaint history.

---

## 📡 10. REST API SPECIFICATION

| Method | Endpoint | Description | Auth Role |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Email & password login | Public |
| `POST` | `/api/auth/quick-login` | 1-click demo persona switcher | Public |
| `POST` | `/api/auth/register` | Register student profile | Public |
| `GET` | `/api/auth/me` | Fetch active user session | Authenticated |
| `POST` | `/api/complaints/suggest` | Real-time smart classification | Public / Auth |
| `GET` | `/api/complaints` | Filterable complaints list | Role-based |
| `POST` | `/api/complaints` | File a new complaint | Student / Warden |
| `GET` | `/api/complaints/:id` | Full complaint details & timeline | Role-based |
| `POST` | `/api/complaints/:id/assign` | Assign technician & SLA | Warden |
| `POST` | `/api/complaints/:id/start` | Transition to `IN_PROGRESS` | Staff / Warden |
| `POST` | `/api/complaints/:id/complete` | Upload repair evidence & submit for sign-off | Staff |
| `POST` | `/api/complaints/:id/verify` | Student sign-off (Verify or Reopen) | Student |
| `PATCH`| `/api/complaints/:id/priority` | Override priority with audit reason | Warden |
| `POST` | `/api/complaints/:id/escalate` | Flag ticket as `ESCALATED` | Warden / Student |
| `GET` | `/api/analytics/overview` | KPI metrics, charts & recurring issues | Warden |
| `GET` | `/api/analytics/heatmap` | Room-level health data (Green/Yellow/Red) | Warden |
| `GET` | `/api/analytics/recurring-issues` | Clustering detection results | Warden |
| `GET` | `/api/notifications` | User notifications queue | Authenticated |
| `PATCH`| `/api/notifications/:id/read` | Mark notification read | Authenticated |
| `POST` | `/api/upload` | Upload complaint/repair photo | Authenticated |

---

## 🔮 11. FUTURE ROADMAP

1. **IoT Sensor Mesh:** Integration with ultrasonic water-flow sensors and vibration monitors on main water risers.
2. **Predictive Inventory:** Automatic spare-parts requisition based on recurring failure patterns.
3. **Multi-College SaaS Tenant Architecture:** Single deployment supporting thousands of campus hostels across university districts.
4. **Push Notifications:** Firebase Cloud Messaging (FCM) and WhatsApp Business API integration.

---

## 📜 12. LICENSE
Developed for college ideathons and campus operations. Released under the MIT License.


