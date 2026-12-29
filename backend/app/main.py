from typing import List, Optional
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from .database import Base, SessionLocal, engine, get_db
from .models import PIPELINE_STAGES, Candidate, Client, InterviewFeedback, JobOpening
from .schemas import (
    CandidateCreate,
    CandidateOut,
    CandidateStageUpdate,
    ClientCreate,
    ClientOut,
    FeedbackCreate,
    FeedbackOut,
    JobCreate,
    JobOut,
    JobStatusUpdate,
)
from .seed import seed_database

app = FastAPI(
    title="Mini Recruitment CRM API",
    description="Simple Recruitment CRM API for managing clients, job openings, candidates, pipeline stages, and interview feedback.",
    version="1.0.0",
)

# Allow React dev server to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


def serialize_candidate(c: Candidate) -> CandidateOut:
    ratings = [f.rating for f in c.feedbacks]
    avg_rating = round(sum(ratings) / len(ratings), 1) if ratings else None
    return CandidateOut(
        id=c.id,
        full_name=c.full_name,
        email=c.email,
        phone=c.phone,
        skills=c.skills,
        experience_years=c.experience_years,
        stage=c.stage,
        job_id=c.job_id,
        job_title=c.job.title,
        client_id=c.job.client_id,
        client_name=c.job.client.name,
        avg_rating=avg_rating,
        feedback_count=len(c.feedbacks),
        feedbacks=[FeedbackOut.model_validate(f) for f in c.feedbacks],
        created_at=c.created_at,
    )


@app.get("/api/health")
def health_check():
    return {"status": "ok", "stages": PIPELINE_STAGES}


@app.get("/api/stats")
def get_pipeline_stats(db: Session = Depends(get_db)):
    counts = {stage: 0 for stage in PIPELINE_STAGES}
    for candidate in db.query(Candidate).all():
        if candidate.stage in counts:
            counts[candidate.stage] += 1
    return {
        "total_clients": db.query(Client).count(),
        "open_jobs": db.query(JobOpening).filter(JobOpening.status == "Open").count(),
        "total_candidates": sum(counts.values()),
        "stages": counts,
    }


# ---------------- Clients ----------------
@app.get("/api/clients", response_model=List[ClientOut])
def list_clients(db: Session = Depends(get_db)):
    return db.query(Client).order_by(Client.created_at.desc()).all()


@app.post("/api/clients", response_model=ClientOut, status_code=201)
def create_client(payload: ClientCreate, db: Session = Depends(get_db)):
    existing = db.query(Client).filter(Client.name == payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Client with this name already exists.")
    client = Client(**payload.model_dump())
    db.add(client)
    db.commit()
    db.refresh(client)
    return client


@app.delete("/api/clients/{client_id}", status_code=204)
def delete_client(client_id: int, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found.")
    db.delete(client)
    db.commit()


# ---------------- Job Openings ----------------
@app.get("/api/jobs", response_model=List[JobOut])
def list_jobs(
    client_id: Optional[int] = Query(default=None),
    status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(JobOpening).options(joinedload(JobOpening.client))
    if client_id is not None:
        query = query.filter(JobOpening.client_id == client_id)
    if status:
        query = query.filter(JobOpening.status == status)
    jobs = query.order_by(JobOpening.created_at.desc()).all()
    return [
        JobOut(
            id=j.id,
            title=j.title,
            department=j.department,
            location=j.location,
            status=j.status,
            client_id=j.client_id,
            client_name=j.client.name,
            created_at=j.created_at,
        )
        for j in jobs
    ]


@app.post("/api/jobs", response_model=JobOut, status_code=201)
def create_job(payload: JobCreate, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.id == payload.client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found.")
    job = JobOpening(**payload.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return JobOut(
        id=job.id,
        title=job.title,
        department=job.department,
        location=job.location,
        status=job.status,
        client_id=job.client_id,
        client_name=client.name,
        created_at=job.created_at,
    )


@app.patch("/api/jobs/{job_id}", response_model=JobOut)
def update_job_status(job_id: int, payload: JobStatusUpdate, db: Session = Depends(get_db)):
    job = (
        db.query(JobOpening)
        .options(joinedload(JobOpening.client))
        .filter(JobOpening.id == job_id)
        .first()
    )
    if not job:
        raise HTTPException(status_code=404, detail="Job opening not found.")
    job.status = payload.status
    db.commit()
    db.refresh(job)
    return JobOut(
        id=job.id,
        title=job.title,
        department=job.department,
        location=job.location,
        status=job.status,
        client_id=job.client_id,
        client_name=job.client.name,
        created_at=job.created_at,
    )


@app.delete("/api/jobs/{job_id}", status_code=204)
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(JobOpening).filter(JobOpening.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job opening not found.")
    db.delete(job)
    db.commit()


# ---------------- Candidates & Pipeline ----------------
@app.get("/api/candidates", response_model=List[CandidateOut])
def list_candidates(
    search: Optional[str] = Query(default=None),
    stage: Optional[str] = Query(default=None),
    job_id: Optional[int] = Query(default=None),
    client_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Candidate)
        .join(JobOpening)
        .options(
            joinedload(Candidate.job).joinedload(JobOpening.client),
            joinedload(Candidate.feedbacks),
        )
    )
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Candidate.full_name.ilike(term),
                Candidate.email.ilike(term),
                Candidate.skills.ilike(term),
            )
        )
    if stage:
        query = query.filter(Candidate.stage == stage)
    if job_id is not None:
        query = query.filter(Candidate.job_id == job_id)
    if client_id is not None:
        query = query.filter(JobOpening.client_id == client_id)

    candidates = query.order_by(Candidate.created_at.desc()).all()
    return [serialize_candidate(c) for c in candidates]


@app.post("/api/candidates", response_model=CandidateOut, status_code=201)
def create_candidate(payload: CandidateCreate, db: Session = Depends(get_db)):
    job = (
        db.query(JobOpening)
        .options(joinedload(JobOpening.client))
        .filter(JobOpening.id == payload.job_id)
        .first()
    )
    if not job:
        raise HTTPException(status_code=404, detail="Job opening not found.")
    candidate = Candidate(**payload.model_dump())
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    candidate = (
        db.query(Candidate)
        .options(
            joinedload(Candidate.job).joinedload(JobOpening.client),
            joinedload(Candidate.feedbacks),
        )
        .filter(Candidate.id == candidate.id)
        .first()
    )
    return serialize_candidate(candidate)


@app.patch("/api/candidates/{candidate_id}/stage", response_model=CandidateOut)
def update_candidate_stage(
    candidate_id: int, payload: CandidateStageUpdate, db: Session = Depends(get_db)
):
    candidate = (
        db.query(Candidate)
        .options(
            joinedload(Candidate.job).joinedload(JobOpening.client),
            joinedload(Candidate.feedbacks),
        )
        .filter(Candidate.id == candidate_id)
        .first()
    )
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    candidate.stage = payload.stage
    db.commit()
    db.refresh(candidate)
    return serialize_candidate(candidate)


@app.delete("/api/candidates/{candidate_id}", status_code=204)
def delete_candidate(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    db.delete(candidate)
    db.commit()


# ---------------- Interview Feedback ----------------
@app.get("/api/candidates/{candidate_id}/feedback", response_model=List[FeedbackOut])
def list_feedback(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    return (
        db.query(InterviewFeedback)
        .filter(InterviewFeedback.candidate_id == candidate_id)
        .order_by(InterviewFeedback.created_at.desc())
        .all()
    )


@app.post("/api/candidates/{candidate_id}/feedback", response_model=FeedbackOut, status_code=201)
def add_feedback(
    candidate_id: int, payload: FeedbackCreate, db: Session = Depends(get_db)
):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found.")
    feedback = InterviewFeedback(candidate_id=candidate_id, **payload.model_dump())
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback
