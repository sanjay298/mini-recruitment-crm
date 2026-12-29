# How to Explain This Project to the Recruitment Team

Use this guide when walking recruiters, hiring managers, or technical interviewers through your **Mini Recruitment CRM**.

---

## 1. The 30-Second Elevator Pitch
> "I built a Mini Recruitment CRM using React, FastAPI, and PostgreSQL to give hiring teams a single, visual place to track clients, open roles, candidates, and interview feedback. Instead of juggling spreadsheets, recruiters can drag and drop candidates across hiring stages, filter by client or job role, and record structured interview ratings directly on each candidate profile."

---

## 2. How to Explain the 3 Core Bullet Points

### Bullet 1: Candidate Profiles, Job Openings, Clients & Interview Stages
- **What it does**: Models the real-world hiring hierarchy in PostgreSQL using four connected tables:
  1. **Clients** (companies you are hiring for)
  2. **Job Openings** (each job belongs to a Client and has an Open/Closed status)
  3. **Candidates** (each candidate applies to a Job Opening and sits in one of six stages: `Applied`, `Screening`, `Interview`, `Offer`, `Hired`, `Rejected`)
  4. **Interview Feedback** (multiple feedback entries per candidate, each with interviewer name, stage, 1–5 rating, and comments)
- **Why it matters**: Relational foreign keys keep data clean and prevent orphaned records.

### Bullet 2: Drag-and-Drop Recruitment Pipeline
- **What it does**: Displays all candidates in a Kanban-style board grouped by interview stage.
- **How it works technically**:
  - Uses React state + the browser's native HTML5 Drag-and-Drop API (`draggable`, `onDragStart`, `onDragOver`, `onDrop`).
  - When a recruiter drags a candidate card into a new column, the UI updates immediately (optimistic update) for a snappy experience and sends a `PATCH /api/candidates/{id}/stage` request to FastAPI.
  - FastAPI validates the stage using Pydantic and updates PostgreSQL. If the request fails, the UI rolls back cleanly.

### Bullet 3: Search, Filtering & Interview Feedback Management
- **What it does**:
  - **Search & Filter**: Recruiters can search by candidate name, email, or skills, and filter by Client, Job Opening, or Stage. All filtering is handled cleanly via query parameters (`GET /api/candidates?search=...&client_id=...&job_id=...&stage=...`) using SQLAlchemy queries in PostgreSQL.
  - **Interview Feedback**: Clicking any candidate card opens a detail modal showing their profile, average rating across interviewers, and a form to log new feedback for any stage.

---

## 3. Common Questions Recruiters / Interviewers Ask (With Simple Answers)

1. **Why did you choose FastAPI over Flask or Django?**
   - FastAPI is fast, lightweight, and gives automatic request validation via Pydantic plus interactive Swagger API documentation (`/docs`) out of the box—great for quick demos and team collaboration.

2. **Why PostgreSQL instead of MongoDB?**
   - Recruitment data is naturally relational: Clients have many Job Openings, Job Openings have many Candidates, and Candidates have many Interview Feedback entries. PostgreSQL enforces those relationships reliably with foreign keys and makes multi-table filtering simple.

3. **Why did you use native HTML5 Drag-and-Drop instead of a heavy library?**
   - For a clean Kanban stage-move workflow, native HTML5 Drag-and-Drop keeps the bundle small, avoids dependency issues, and makes the code easy for any developer on the team to maintain.

4. **How would you scale or extend this in a real company?**
   - Add JWT authentication & role-based access (Recruiter vs. Interviewer vs. Hiring Manager).
   - Add resume PDF upload (stored in AWS S3 or Google Cloud Storage).
   - Add automated email notifications when a candidate moves to `Interview` or `Offer`.
   - Add pagination for thousands of candidates.
