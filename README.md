# Mini Recruitment CRM

A lightweight, full-stack Recruitment CRM built with **React.js**, **Python (FastAPI)**, and **PostgreSQL**.

## Key Features
- **Entity Management**: Manage **Clients**, **Job Openings**, **Candidate Profiles**, and **Interview Stages** in one place.
- **Drag-and-Drop Recruitment Pipeline**: Move candidates visually across stages (`Applied` → `Screening` → `Interview` → `Offer` → `Hired` / `Rejected`) with instant database persistence.
- **Search & Filtering**: Search candidates by name, email, or skills, and filter the pipeline by **Client**, **Job Opening**, or **Interview Stage**.
- **Interview Feedback Management**: Log interviewer feedback, 1–5 star ratings, stage notes, and view average candidate scores directly from each candidate card.

## Tech Stack
- **Frontend**: React 18 (Vite), Native HTML5 Drag-and-Drop API, Clean CSS
- **Backend**: Python 3.11+, FastAPI, SQLAlchemy ORM, Pydantic v2
- **Database**: PostgreSQL 16

## Project Structure
```text
mini-recruitment-crm/
├── backend/
│   ├── app/
│   │   ├── database.py      # PostgreSQL connection & session management
│   │   ├── models.py        # SQLAlchemy tables: Client, JobOpening, Candidate, InterviewFeedback
│   │   ├── schemas.py       # Pydantic request/response validation schemas
│   │   ├── seed.py          # Sample data loader (runs automatically if DB is empty)
│   │   └── main.py          # FastAPI REST API endpoints
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PipelineBoard.jsx    # Drag-and-drop Kanban board
│   │   │   ├── CandidateModal.jsx   # Candidate profile & interview feedback modal
│   │   │   ├── AddCandidateForm.jsx # Add new candidate modal
│   │   │   ├── JobsPanel.jsx        # Job openings management
│   │   │   └── ClientsPanel.jsx     # Client companies management
│   │   ├── api.js           # API client for FastAPI backend
│   │   ├── App.jsx          # Main layout, navigation tabs, search & filters
│   │   └── styles.css       # Clean responsive styling
│   ├── package.json
│   └── .env.example
├── docker-compose.yml       # One-command startup for Postgres + API + UI
├── INTERVIEW_GUIDE.md       # Plain-English guide to explain this project to recruiters
└── README.md
```

## Quick Start (Option 1: Docker — Easiest)
```bash
docker compose up --build
```
- Frontend UI: `http://localhost:5173`
- Backend API Docs (Swagger): `http://localhost:8000/docs`

## Quick Start (Option 2: Run Locally Without Docker)

### 1. Create the PostgreSQL Database
```sql
CREATE DATABASE recruitment_crm;
```

### 2. Run the FastAPI Backend
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Update DATABASE_URL in .env if your Postgres username/password differs
uvicorn app.main:app --reload
```
On first startup, the backend automatically creates all tables and seeds sample clients, jobs, candidates, and interview feedback.

### 3. Run the React Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

## API Endpoints Overview
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` / `POST` | `/api/clients` | List or create client companies |
| `DELETE` | `/api/clients/{id}` | Delete a client |
| `GET` / `POST` | `/api/jobs` | List or create job openings |
| `PATCH` / `DELETE` | `/api/jobs/{id}` | Update status (Open/Closed) or delete a job |
| `GET` / `POST` | `/api/candidates` | List (with `search`, `stage`, `job_id`, `client_id` filters) or add candidates |
| `PATCH` | `/api/candidates/{id}/stage` | Move candidate to a new pipeline stage (used by drag-and-drop) |
| `DELETE` | `/api/candidates/{id}` | Remove a candidate |
| `GET` / `POST` | `/api/candidates/{id}/feedback` | View or add interview feedback & ratings |
| `GET` | `/api/stats` | Pipeline counts by stage |

## Pushing This Project to GitHub
```bash
cd mini-recruitment-crm
git init
git add .
git commit -m "Initial commit: Mini Recruitment CRM (React, FastAPI, PostgreSQL)"
git branch -M main
git remote add origin https://github.com/<your-username>/mini-recruitment-crm.git
git push -u origin main
```
