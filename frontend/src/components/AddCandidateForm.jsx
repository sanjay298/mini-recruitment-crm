import React, { useState } from "react";
import { STAGES } from "./PipelineBoard";

export default function AddCandidateForm({ jobs, onClose, onCreate }) {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    skills: "",
    experience_years: 1,
    stage: "Applied",
    job_id: jobs[0]?.id || "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.job_id) return;
    await onCreate({
      ...form,
      experience_years: Number(form.experience_years),
      job_id: Number(form.job_id),
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Candidate</h2>
          <button className="btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="stack-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Full Name *"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email *"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            type="text"
            placeholder="Skills (comma separated, e.g. React, Python, SQL)"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
          />
          <div className="form-row">
            <input
              type="number"
              min="0"
              max="50"
              placeholder="Years Exp"
              value={form.experience_years}
              onChange={(e) =>
                setForm({ ...form, experience_years: e.target.value })
              }
            />
            <select
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value })}
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <select
            value={form.job_id}
            onChange={(e) => setForm({ ...form, job_id: e.target.value })}
            required
          >
            <option value="">Select Job Opening *</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.client_name})
              </option>
            ))}
          </select>
          <button className="btn-primary" type="submit">
            Save Candidate
          </button>
        </form>
      </div>
    </div>
  );
}
