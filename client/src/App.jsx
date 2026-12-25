import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_STYLE = {
  healthy: { bg: "#064e3b", color: "#6ee7b7" },
  degraded: { bg: "#78350f", color: "#fcd34d" },
  down: { bg: "#7f1d1d", color: "#fca5a5" },
  open: { bg: "#7f1d1d", color: "#fca5a5" },
  investigating: { bg: "#78350f", color: "#fcd34d" },
  resolved: { bg: "#064e3b", color: "#6ee7b7" }
};

export default function App() {
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);

  // Add Service form state
  const [svcName, setSvcName] = useState("");
  const [svcEnv, setSvcEnv] = useState("prod");
  const [svcStatus, setSvcStatus] = useState("healthy");
  const [svcLatency, setSvcLatency] = useState("45");

  // Create Incident form state
  const [title, setTitle] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [severity, setSeverity] = useState("P2");

  // Timeline state
  const [selectedId, setSelectedId] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setError("");
      const [svcRes, incRes] = await Promise.all([
        fetch(`${API}/api/services`),
        fetch(`${API}/api/incidents`)
      ]);
      const svcData = await svcRes.json();
      const incData = await incRes.json();
      setServices(svcData);
      setIncidents(incData);
      if (svcData.length && !serviceId) setServiceId(svcData[0]._id);
      if (incData.length && !selectedId) setSelectedId(incData[0]._id);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createService(e) {
    e.preventDefault();
    if (!svcName.trim()) return;
    const res = await fetch(`${API}/api/services`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: svcName.trim(),
        environment: svcEnv,
        status: svcStatus,
        latencyMs: Number(svcLatency) || 0,
        uptimePct: 99.9
      })
    });
    if (res.ok) {
      const created = await res.json();
      setSvcName("");
      setSvcLatency("45");
      setServiceId(created._id);
      loadData();
    }
  }

  async function createIncident(e) {
    e.preventDefault();
    if (!title.trim() || !serviceId) return;
    const res = await fetch(`${API}/api/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        service: serviceId,
        severity,
        assignee: "Anmol"
      })
    });
    if (res.ok) {
      setTitle("");
      loadData();
    }
  }

  async function updateStatus(id, status) {
    const res = await fetch(`${API}/api/incidents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (res.ok) loadData();
  }

  async function addTimelineNote(e) {
    e.preventDefault();
    if (!selectedId || !note.trim()) return;
    const res = await fetch(`${API}/api/incidents/${selectedId}/timeline`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: note.trim(), author: "Anmol" })
    });
    if (res.ok) {
      setNote("");
      loadData();
    }
  }

  const selectedIncident = incidents.find((i) => i._id === selectedId) || null;

  const badge = (label) => {
    const s = STATUS_STYLE[label] || { bg: "#334155", color: "#e2e8f0" };
    return (
      <span style={{
        background: s.bg,
        color: s.color,
        padding: "2px 8px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        textTransform: "uppercase"
      }}>
        {label}
      </span>
    );
  };

  const inputStyle = {
    padding: "8px 10px",
    borderRadius: 6,
    border: "1px solid #475569",
    background: "#0f172a",
    color: "#e2e8f0"
  };

  return (
    <main style={{ maxWidth: 1080, margin: "0 auto", padding: "2rem 1rem", fontFamily: "system-ui, sans-serif", color: "#e2e8f0" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1 style={{ margin: 0 }}>OpsPulse</h1>
        <button onClick={loadData} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #475569", background: "#1e293b", color: "#e2e8f0", cursor: "pointer" }}>
          Refresh
        </button>
      </header>

      {error && <p style={{ color: "#fca5a5" }}>{error}</p>}

      <section style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "1rem", marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.75rem" }}>Add Service</h2>
        <form onSubmit={createService} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            value={svcName}
            onChange={(e) => setSvcName(e.target.value)}
            placeholder="Service name (e.g. payments-api)"
            required
            style={{ ...inputStyle, flex: 1, minWidth: 200 }}
          />
          <select value={svcEnv} onChange={(e) => setSvcEnv(e.target.value)} style={inputStyle}>
            <option value="prod">prod</option>
            <option value="staging">staging</option>
            <option value="dev">dev</option>
          </select>
          <select value={svcStatus} onChange={(e) => setSvcStatus(e.target.value)} style={inputStyle}>
            <option value="healthy">healthy</option>
            <option value="degraded">degraded</option>
            <option value="down">down</option>
          </select>
          <input
            type="number"
            value={svcLatency}
            onChange={(e) => setSvcLatency(e.target.value)}
            placeholder="Latency ms"
            min="0"
            style={{ ...inputStyle, width: 110 }}
          />
          <button type="submit" style={{ padding: "8px 16px", borderRadius: 6, border: "none", background: "#10b981", color: "#022c22", fontWeight: 600, cursor: "pointer" }}>
            Register
          </button>
        </form>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.1rem", marginBottom: "0.75rem" }}>Services ({services.length})</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
          {services.map((s) => (
            <div key={s._id} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong>{s.name}</strong>
                {badge(s.status)}
              </div>
              <div style={{ fontSize: 13, color: "#94a3b8" }}>
                Env: {s.environment} · Latency: {s.latencyMs}ms · Uptime: {s.uptimePct}%
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "1rem", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.75rem" }}>Create Incident</h2>
        <form onSubmit={createIncident} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Incident title"
            required
            style={{ ...inputStyle, flex: 1, minWidth: 200 }}
          />
          <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} style={inputStyle}>
            {services.map((s) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>
          <select value={severity} onChange={(e) => setSeverity(e.target.value)} style={inputStyle}>
            <option value="P1">P1</option>
            <option value="P2">P2</option>
            <option value="P3">P3</option>
          </select>
          <button type="submit" style={{ padding: "8px 16px", borderRadius: 6, border: "none", background: "#3b82f6", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
            Add
          </button>
        </form>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16, alignItems: "start" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", marginBottom: "0.75rem" }}>Incidents ({incidents.length})</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {incidents.map((inc) => {
              const active = inc._id === selectedId;
              return (
                <div
                  key={inc._id}
                  onClick={() => setSelectedId(inc._id)}
                  style={{
                    background: "#1e293b",
                    border: active ? "1px solid #3b82f6" : "1px solid #334155",
                    borderRadius: 10,
                    padding: "1rem",
                    cursor: "pointer"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontWeight: 700, color: "#f8fafc" }}>[{inc.severity}] {inc.title}</span>
                      {badge(inc.status)}
                    </div>
                    {inc.status !== "resolved" && (
                      <div style={{ display: "flex", gap: 8 }} onClick={(e) => e.stopPropagation()}>
                        {inc.status === "open" && (
                          <button onClick={() => updateStatus(inc._id, "investigating")} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #d97706", background: "transparent", color: "#fcd34d", cursor: "pointer" }}>
                            Investigate
                          </button>
                        )}
                        <button onClick={() => updateStatus(inc._id, "resolved")} style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: "#10b981", color: "#022c22", fontWeight: 600, cursor: "pointer" }}>
                          Resolve
                        </button>
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>
                    Service: {inc.service?.name || "—"} · Assignee: {inc.assignee}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "1rem" }}>
          <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.75rem" }}>Incident Timeline</h2>
          {!selectedIncident ? (
            <p style={{ color: "#94a3b8", fontSize: 14 }}>Select an incident to inspect its timeline.</p>
          ) : (
            <>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 700 }}>{selectedIncident.title}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                  Resolved at: {selectedIncident.resolvedAt ? new Date(selectedIncident.resolvedAt).toLocaleString() : "Not resolved yet"}
                </div>
              </div>

              <form onSubmit={addTimelineNote} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add investigation note..."
                  style={{ ...inputStyle, flex: 1 }}
                />
                <button type="submit" style={{ padding: "8px 12px", borderRadius: 6, border: "none", background: "#3b82f6", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
                  Post
                </button>
              </form>

              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                {(selectedIncident.timeline || []).map((entry, idx) => (
                  <li key={entry._id || idx} style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "8px 10px", fontSize: 13 }}>
                    <div>{entry.note}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
                      {entry.author || "on-call"} {entry.createdAt ? `· ${new Date(entry.createdAt).toLocaleString()}` : ""}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </section>
    </main>
  );
}
