from sqlalchemy.orm import Session
from .models import Candidate, Client, InterviewFeedback, JobOpening


def seed_database(db: Session) -> None:
    """Populate realistic sample data once if the database is empty."""
    if db.query(Client).first() is not None:
        return

    # 1. Clients
    client_a = Client(
        name="Apex Cloud Systems",
        industry="Cloud & SaaS",
        contact_name="Priya Nair",
        contact_email="priya.nair@apexcloud.example",
    )
    client_b = Client(
        name="FinPulse Analytics",
        industry="FinTech",
        contact_name="Rahul Verma",
        contact_email="rahul.verma@finpulse.example",
    )
    db.add_all([client_a, client_b])
    db.flush()

    # 2. Job Openings
    job_fe = JobOpening(
        title="Frontend Engineer (React)",
        department="Engineering",
        location="Hyderabad / Hybrid",
        status="Open",
        client_id=client_a.id,
    )
    job_be = JobOpening(
        title="Backend Developer (Python/FastAPI)",
        department="Platform",
        location="Remote",
        status="Open",
        client_id=client_a.id,
    )
    job_da = JobOpening(
        title="Data Analyst (SQL & Python)",
        department="Analytics",
        location="Bengaluru / Hybrid",
        status="Open",
        client_id=client_b.id,
    )
    db.add_all([job_fe, job_be, job_da])
    db.flush()

    # 3. Candidates across pipeline stages
    candidates = [
        Candidate(
            full_name="Ananya Sharma",
            email="ananya.sharma@example.com",
            phone="+91-9876500101",
            skills="React, TypeScript, CSS, REST APIs",
            experience_years=4,
            stage="Interview",
            job_id=job_fe.id,
        ),
        Candidate(
            full_name="Karthik Reddy",
            email="karthik.reddy@example.com",
            phone="+91-9876500102",
            skills="Python, FastAPI, PostgreSQL, Docker",
            experience_years=5,
            stage="Offer",
            job_id=job_be.id,
        ),
        Candidate(
            full_name="Meera Iyer",
            email="meera.iyer@example.com",
            phone="+91-9876500103",
            skills="React, Redux, Jest, Tailwind",
            experience_years=2,
            stage="Applied",
            job_id=job_fe.id,
        ),
        Candidate(
            full_name="Rohan Kulkarni",
            email="rohan.k@example.com",
            phone="+91-9876500104",
            skills="SQL, Python, PowerBI, PostgreSQL",
            experience_years=3,
            stage="Screening",
            job_id=job_da.id,
        ),
        Candidate(
            full_name="Sneha Patel",
            email="sneha.patel@example.com",
            phone="+91-9876500105",
            skills="Python, Django, FastAPI, AWS",
            experience_years=6,
            stage="Hired",
            job_id=job_be.id,
        ),
    ]
    db.add_all(candidates)
    db.flush()

    # 4. Interview Feedback
    feedbacks = [
        InterviewFeedback(
            candidate_id=candidates[0].id,
            interviewer_name="Arjun Mehta",
            stage="Screening",
            rating=4,
            comments="Strong React fundamentals and clear communication about component state.",
        ),
        InterviewFeedback(
            candidate_id=candidates[1].id,
            interviewer_name="Deepak Rao",
            stage="Interview",
            rating=5,
            comments="Excellent FastAPI & PostgreSQL schema design. Recommended for offer.",
        ),
        InterviewFeedback(
            candidate_id=candidates[4].id,
            interviewer_name="Priya Nair",
            stage="Offer",
            rating=5,
            comments="Accepted offer. Great backend architecture experience.",
        ),
    ]
    db.add_all(feedbacks)
    db.commit()
