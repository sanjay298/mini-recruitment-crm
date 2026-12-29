import React, { useState } from "react";

export default function JobsPanel({
  jobs,
  clients,
  onCreateJob,
  onToggleStatus,
  onDeleteJob,
}) {
  const [form, setForm] = useState({
    title: "",
    department: "Engineering",
    location: "Remote",
    client_id: clients[0]?.id || "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.client_id) return;
    await onCreateJob({
      ...form,
      client_id: Number(form.client_id),
    });
    setForm({ ...form, title: "" });
  };

  return (
    <div className="panel">
      <form className="inline-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Job Title (e.g. Full Stack Engineer)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Department"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
        />
        <input
          type="text"
          placeholder="Location"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
        <select
          value={form.client_id}
          onChange={(e) => setForm({ ...form, client_id: e.target.value })}
          required
        >
          <option value="">Select Client</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button className="btn-primary" type="submit">
          + Add Job
        </button>
      </form>

      <table className="data-table">
        <thead>
          <tr>
            <th>Role</th>
            <th>Client</th>
            <th>Department</th>
            <th>Location</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <strong>{job.title}</strong>
              </td>
              <td>{job.client_name}</td>
              <td>{job.department}</td>
              <td>{job.location}</td>
              <td>
                <span
                  className={`status-pill ${
                    job.status === "Open" ? "open" : "closed"
                  }`}
                >
                  {job.status}
                </span>
              </td>
              <td className="actions-cell">
                <button
                  className="btn-secondary"
                  onClick={() =>
                    onToggleStatus(
                      job.id,
                      job.status === "Open" ? "Closed" : "Open"
                    )
                  }
                >
                  {job.status === "Open" ? "Close" : "Reopen"}
                </button>
                <button
                  className="btn-danger"
                  onClick={() => onDeleteJob(job.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
