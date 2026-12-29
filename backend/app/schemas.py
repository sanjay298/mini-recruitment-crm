from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field

StageType = Literal["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"]
JobStatusType = Literal["Open", "Closed"]


# --- Client Schemas ---
class ClientCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    industry: str = Field(default="Technology", max_length=100)
    contact_name: Optional[str] = Field(default=None, max_length=120)
    contact_email: Optional[str] = Field(default=None, max_length=150)


class ClientOut(ClientCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- Job Opening Schemas ---
class JobCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=150)
    department: str = Field(default="Engineering", max_length=100)
    location: str = Field(default="Remote", max_length=120)
    status: JobStatusType = "Open"
    client_id: int


class JobStatusUpdate(BaseModel):
    status: JobStatusType


class JobOut(BaseModel):
    id: int
    title: str
    department: str
    location: str
    status: str
    client_id: int
    client_name: str
    created_at: datetime


# --- Interview Feedback Schemas ---
class FeedbackCreate(BaseModel):
    interviewer_name: str = Field(..., min_length=1, max_length=120)
    stage: StageType
    rating: int = Field(..., ge=1, le=5)
    comments: str = Field(..., min_length=1)


class FeedbackOut(BaseModel):
    id: int
    candidate_id: int
    interviewer_name: str
    stage: str
    rating: int
    comments: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- Candidate Schemas ---
class CandidateCreate(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=150)
    email: str = Field(..., min_length=3, max_length=150)
    phone: Optional[str] = Field(default=None, max_length=40)
    skills: str = Field(default="", max_length=300)
    experience_years: int = Field(default=0, ge=0, le=50)
    stage: StageType = "Applied"
    job_id: int


class CandidateStageUpdate(BaseModel):
    stage: StageType


class CandidateOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone: Optional[str]
    skills: str
    experience_years: int
    stage: str
    job_id: int
    job_title: str
    client_id: int
    client_name: str
    avg_rating: Optional[float]
    feedback_count: int
    feedbacks: List[FeedbackOut] = []
    created_at: datetime
