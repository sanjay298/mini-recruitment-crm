import React, { useState } from "react";

export const STAGES = [
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Hired",
  "Rejected",
];

export default function PipelineBoard({
  candidates,
  onMoveStage,
  onSelectCandidate,
}) {
  const [dragOverStage, setDragOverStage] = useState(null);

  const handleDragStart = (e, candidateId) => {
    e.dataTransfer.setData("text/plain", String(candidateId));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, stage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverStage !== stage) setDragOverStage(stage);
  };

  const handleDrop = (e, targetStage) => {
    e.preventDefault();
    setDragOverStage(null);
    const candidateId = Number(e.dataTransfer.getData("text/plain"));
    if (!candidateId) return;
    const candidate = candidates.find((c) => c.id === candidateId);
    if (candidate && candidate.stage !== targetStage) {
      onMoveStage(candidateId, targetStage);
    }
  };

  return (
    <div className="pipeline-board">
      {STAGES.map((stage) => {
        const items = candidates.filter((c) => c.stage === stage);
        const isOver = dragOverStage === stage;

        return (
          <div
            key={stage}
            className={`pipeline-column ${isOver ? "drag-over" : ""}`}
            onDragOver={(e) => handleDragOver(e, stage)}
            onDragLeave={() => setDragOverStage(null)}
            onDrop={(e) => handleDrop(e, stage)}
          >
            <div className="column-header">
              <span>{stage}</span>
              <span className="badge">{items.length}</span>
            </div>

            <div className="column-cards">
              {items.length === 0 && (
                <p className="empty-col">Drop candidate here</p>
              )}
              {items.map((c) => (
                <div
                  key={c.id}
                  className="candidate-card"
                  draggable
                  onDragStart={(e) => handleDragStart(e, c.id)}
                  onClick={() => onSelectCandidate(c)}
                >
                  <div className="card-top">
                    <strong>{c.full_name}</strong>
                    {c.avg_rating && (
                      <span className="rating-pill">★ {c.avg_rating}</span>
                    )}
                  </div>
                  <div className="card-role">{c.job_title}</div>
                  <div className="card-client">{c.client_name}</div>
                  <div className="card-meta">
                    <span>{c.experience_years} yrs exp</span>
                    <span>{c.feedback_count} feedback</span>
                  </div>
                  {c.skills && (
                    <div className="skill-tags">
                      {c.skills
                        .split(",")
                        .slice(0, 3)
                        .map((s, idx) => (
                          <span key={idx} className="skill-tag">
                            {s.trim()}
                          </span>
                        ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
