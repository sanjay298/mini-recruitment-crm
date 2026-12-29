const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Request failed");
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getStats: () => request("/api/stats"),

  // Clients
  getClients: () => request("/api/clients"),
  createClient: (data) =>
    request("/api/clients", { method: "POST", body: JSON.stringify(data) }),
  deleteClient: (id) => request(`/api/clients/${id}`, { method: "DELETE" }),

  // Jobs
  getJobs: () => request("/api/jobs"),
  createJob: (data) =>
    request("/api/jobs", { method: "POST", body: JSON.stringify(data) }),
  updateJobStatus: (id, status) =>
    request(`/api/jobs/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  deleteJob: (id) => request(`/api/jobs/${id}`, { method: "DELETE" }),

  // Candidates
  getCandidates: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.stage) params.set("stage", filters.stage);
    if (filters.job_id) params.set("job_id", filters.job_id);
    if (filters.client_id) params.set("client_id", filters.client_id);
    const qs = params.toString();
    return request(`/api/candidates${qs ? `?${qs}` : ""}`);
  },
  createCandidate: (data) =>
    request("/api/candidates", { method: "POST", body: JSON.stringify(data) }),
  moveCandidateStage: (id, stage) =>
    request(`/api/candidates/${id}/stage`, {
      method: "PATCH",
      body: JSON.stringify({ stage }),
    }),
  deleteCandidate: (id) =>
    request(`/api/candidates/${id}`, { method: "DELETE" }),

  // Interview Feedback
  addFeedback: (candidateId, data) =>
    request(`/api/candidates/${candidateId}/feedback`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
