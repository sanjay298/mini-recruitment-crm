import React, { useState } from "react";
import { STAGES } from "./PipelineBoard";

export default function CandidateModal({
  candidate,
  onClose,
  onMoveStage,
  onAddFeedback,
  onDelete,
}) {
  const [interviewer, setInterviewer] = useState("");
  const [stage, setStage] = useState(candidate.stage);
  const [rating, setRating] = useState(4);
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!interviewer.trim() || !comments.trim()) return;
    setSubmitting(true);
    try {
      await onAddFeedback(candidate.id, {
        interviewer_name: interviewer.trim(),
        stage,
        rating: Number(rating),
        comments: comments.trim(),
      });
      setInterviewer("");
      setComments("");
      setRating(4);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{candidate.full_name}</h2>
            <p className="muted">
              {candidate.job_title} · {candidate.client_name}
            </p>
          </div>
          <button className="btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-grid">
          <div>
            <strong>Email:</strong> {candidate.email}
          </div>
          <div>
            <strong>Phone:</strong> {candidate.phone || "—"}
          </div>
          <div>
            <strong>Experience:</strong> {candidate.experience_years} years
          </div>
          <div>
            <strong>Skills:</strong> {candidate.skills || "—"}
          </div>
        </div>

        <div className="stage-switcher">
          <label>
            <strong>Pipeline Stage:</strong>
          </label>
          <select
            value={candidate.stage}
            onChange={(e) => onMoveStage(candidate.id, e.target.value)}
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            className="btn-danger"
            onClick={() => {
              if (window.confirm(`Remove ${candidate.full_name}?`)) {
                onDelete(candidate.id);
              }
            }}
          >
            Delete Candidate
          </button>
        </div>

        <hr />

        <h3>
          Interview Feedback ({candidate.feedbacks.length})
          {candidate.avg_rating ? ` · Avg ★ ${candidate.avg_rating}` : ""}
        </h3>

        <form className="feedback-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              placeholder="Interviewer name"
              value={interviewer}
              onChange={(e) => setInterviewer(e.target.value)}
              required
            />
            <select value={stage} onChange={(e) => setStage(e.target.value)}>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} ★
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            placeholder="Add interview notes, strengths, or concerns..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            required
          />
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Add Feedback"}
          </button>
        </form>

        <div className="feedback-list">
          {candidate.feedbacks.length === 0 ? (
            <p className="muted">No interview feedback logged yet.</p>
          ) : (
            candidate.feedbacks.map((fb) => (
              <div key={fb.id} className="feedback-item">
                <div className="feedback-top">
                  <strong>{fb.interviewer_name}</strong>
                  <span className="pill">{fb.stage}</span>
                  <span className="rating-pill">★ {fb.rating}/5</span>
                </div>
                <p>{fb.comments}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
