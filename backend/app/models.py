from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from .database import Base

PIPELINE_STAGES = [
    "Applied",
    "Screening",
    "Interview",
    "Offer",
    "Hired",
    "Rejected",
]


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False, unique=True)
    industry = Column(String(100), nullable=False, default="Technology")
    contact_name = Column(String(120), nullable=True)
    contact_email = Column(String(150), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    jobs = relationship(
        "JobOpening", back_populates="client", cascade="all, delete-orphan"
    )


class JobOpening(Base):
    __tablename__ = "job_openings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    department = Column(String(100), nullable=False, default="Engineering")
    location = Column(String(120), nullable=False, default="Remote")
    status = Column(String(30), nullable=False, default="Open")  # Open | Closed
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    client = relationship("Client", back_populates="jobs")
    candidates = relationship(
        "Candidate", back_populates="job", cascade="all, delete-orphan"
    )


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=False, index=True)
    phone = Column(String(40), nullable=True)
    skills = Column(String(300), nullable=False, default="")
    experience_years = Column(Integer, nullable=False, default=0)
    stage = Column(String(40), nullable=False, default="Applied", index=True)
    job_id = Column(Integer, ForeignKey("job_openings.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    job = relationship("JobOpening", back_populates="candidates")
    feedbacks = relationship(
        "InterviewFeedback",
        back_populates="candidate",
        cascade="all, delete-orphan",
        order_by="InterviewFeedback.created_at.desc()",
    )


class InterviewFeedback(Base):
    __tablename__ = "interview_feedback"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    interviewer_name = Column(String(120), nullable=False)
    stage = Column(String(40), nullable=False)
    rating = Column(Integer, nullable=False)  # 1 to 5
    comments = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    candidate = relationship("Candidate", back_populates="feedbacks")
