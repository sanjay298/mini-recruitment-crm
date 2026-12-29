import React, { useEffect, useState } from "react";
import { api } from "./api";
import PipelineBoard, { STAGES } from "./components/PipelineBoard";
import CandidateModal from "./components/CandidateModal";
import AddCandidateForm from "./components/AddCandidateForm";
import JobsPanel from "./components/JobsPanel";
import ClientsPanel from "./components/ClientsPanel";

export default function App() {
  const [tab, setTab] = useState("pipeline");
  const [clients, setClients] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [showAddCandidate, setShowAddCandidate] = useState(false);
  const [error, setError] = useState("");

  // Search & Filters
  const [search, setSearch] = useState("");
  const [filterClient, setFilterClient] = useState("");
  const [filterJob, setFilterJob] = useState("");
  const [filterStage, setFilterStage] = useState("");

  const loadBaseData = async () => {
    const [cList, jList] = await Promise.all([api.getClients(), api.getJobs()]);
    setClients(cList);
    setJobs(jList);
  };

  const loadCandidates = async () => {
    const data = await api.getCandidates({
      search,
      client_id: filterClient,
      job_id: filterJob,
      stage: filterStage,
    });
    setCandidates(data);
  };

  useEffect(() => {
    loadBaseData().catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    loadCandidates().catch((err) => setError(err.message));
  }, [search, filterClient, filterJob, filterStage]);

  const handleMoveStage = async (candidateId, newStage) => {
    // Optimistic UI update so drag-and-drop feels instant
    const previous = candidates;
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, stage: newStage } : c))
    );
    try {
      const updated = await api.moveCandidateStage(candidateId, newStage);
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? updated : c))
      );
    } catch (err) {
      setCandidates(previous);
      setError(err.message);
    }
  };

  const handleCreateCandidate = async (payload) => {
    await api.createCandidate(payload);
    await loadCandidates();
  };

  const handleDeleteCandidate = async (id) => {
    await api.deleteCandidate(id);
    setSelectedCandidateId(null);
    await loadCandidates();
  };

  const handleAddFeedback = async (candidateId, payload) => {
    await api.addFeedback(candidateId, payload);
    await loadCandidates();
  };

  const selectedCandidate =
    candidates.find((c) => c.id === selectedCandidateId) || null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Mini Recruitment CRM</h1>
          <p className="muted">
            {clients.length} Clients · {jobs.filter((j) => j.status === "Open").length} Open Jobs · {candidates.length} Candidates Shown
          </p>
        </div>
        <div className="topbar-actions">
          <nav className="tabs">
            <button
              className={tab === "pipeline" ? "active" : ""}
              onClick={() => setTab("pipeline")}
            >
              Pipeline Board
            </button>
            <button
              className={tab === "jobs" ? "active" : ""}
              onClick={() => setTab("jobs")}
            >
              Job Openings
            </button>
            <button
              className={tab === "clients" ? "active" : ""}
              onClick={() => setTab("clients")}
            >
              Clients
            </button>
          </nav>
          <button
            className="btn-primary"
            onClick={() => setShowAddCandidate(true)}
            disabled={jobs.length === 0}
          >
            + Add Candidate
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner" onClick={() => setError("")}>
          {error} (click to dismiss)
        </div>
      )}

      {tab === "pipeline" && (
        <>
          <section className="filter-bar">
            <input
              type="text"
              placeholder="Search name, email, or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              value={filterClient}
              onChange={(e) => setFilterClient(e.target.value)}
            >
              <option value="">All Clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={filterJob}
              onChange={(e) => setFilterJob(e.target.value)}
            >
              <option value="">All Job Openings</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
            <select
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value)}
            >
              <option value="">All Stages</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {(search || filterClient || filterJob || filterStage) && (
              <button
                className="btn-secondary"
                onClick={() => {
                  setSearch("");
                  setFilterClient("");
                  setFilterJob("");
                  setFilterStage("");
                }}
              >
                Clear Filters
              </button>
            )}
          </section>

          <PipelineBoard
            candidates={candidates}
            onMoveStage={handleMoveStage}
            onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
          />
        </>
      )}

      {tab === "jobs" && (
        <JobsPanel
          jobs={jobs}
          clients={clients}
          onCreateJob={async (data) => {
            await api.createJob(data);
            await loadBaseData();
          }}
          onToggleStatus={async (id, status) => {
            await api.updateJobStatus(id, status);
            await loadBaseData();
          }}
          onDeleteJob={async (id) => {
            await api.deleteJob(id);
            await Promise.all([loadBaseData(), loadCandidates()]);
          }}
        />
      )}

      {tab === "clients" && (
        <ClientsPanel
          clients={clients}
          onCreateClient={async (data) => {
            await api.createClient(data);
            await loadBaseData();
          }}
          onDeleteClient={async (id) => {
            await api.deleteClient(id);
            await Promise.all([loadBaseData(), loadCandidates()]);
          }}
        />
      )}

      {selectedCandidate && (
        <CandidateModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidateId(null)}
          onMoveStage={handleMoveStage}
          onAddFeedback={handleAddFeedback}
          onDelete={handleDeleteCandidate}
        />
      )}

      {showAddCandidate && (
        <AddCandidateForm
          jobs={jobs}
          onClose={() => setShowAddCandidate(false)}
          onCreate={handleCreateCandidate}
        />
      )}
    </div>
  );
}
