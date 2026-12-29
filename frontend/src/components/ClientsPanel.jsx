import React, { useState } from "react";

export default function ClientsPanel({ clients, onCreateClient, onDeleteClient }) {
  const [form, setForm] = useState({
    name: "",
    industry: "Technology",
    contact_name: "",
    contact_email: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await onCreateClient(form);
    setForm({
      name: "",
      industry: "Technology",
      contact_name: "",
      contact_email: "",
    });
  };

  return (
    <div className="panel">
      <form className="inline-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Client Company Name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Industry"
          value={form.industry}
          onChange={(e) => setForm({ ...form, industry: e.target.value })}
        />
        <input
          type="text"
          placeholder="Contact Person"
          value={form.contact_name}
          onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
        />
        <input
          type="email"
          placeholder="Contact Email"
          value={form.contact_email}
          onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
        />
        <button className="btn-primary" type="submit">
          + Add Client
        </button>
      </form>

      <table className="data-table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Industry</th>
            <th>Contact Person</th>
            <th>Contact Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id}>
              <td>
                <strong>{client.name}</strong>
              </td>
              <td>{client.industry}</td>
              <td>{client.contact_name || "—"}</td>
              <td>{client.contact_email || "—"}</td>
              <td>
                <button
                  className="btn-danger"
                  onClick={() => onDeleteClient(client.id)}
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
