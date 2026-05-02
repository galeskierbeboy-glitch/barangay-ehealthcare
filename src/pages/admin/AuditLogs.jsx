import { useState, useEffect } from "react";
import { API_BASE } from "../../api/config";

const ACTION_ICONS = {
  BOOK_APPOINTMENT:     "📅",
  CANCEL_APPOINTMENT:   "🚫",
  APPROVE_APPOINTMENT:  "✅",
  REJECT_APPOINTMENT:   "❌",
  COMPLETE_APPOINTMENT: "🏁",
};

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/get_audit_logs.php`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setLogs(d.data);
        else setError(d.message);
      })
      .catch(() => setError("Failed to load audit logs."))
      .finally(() => setLoading(false));
  }, []);

  const formatDateTime = (dt) =>
    new Date(dt).toLocaleString("en-PH", {
      month: "short", day: "numeric", year: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.performed_by.toLowerCase().includes(search.toLowerCase()) ||
      l.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🔍 Audit Logs</h1>
        <p>Complete record of all system actions for accountability and transparency.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by action, user, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="search-count">{filtered.length} record(s)</span>
      </div>

      <div className="table-card">
        {loading ? (
          <div className="loading-state">Loading audit logs...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><p>No audit logs found.</p></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Action</th>
                <th>Performed By</th>
                <th>Role</th>
                <th>Description</th>
                <th>Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => (
                <tr key={log.id}>
                  <td>{i + 1}</td>
                  <td>
                    <span className="action-badge">
                      {ACTION_ICONS[log.action] || "🔧"} {log.action.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td><strong>{log.performed_by}</strong></td>
                  <td>
                    <span className={`badge role-${log.user_role}`}>{log.user_role}</span>
                  </td>
                  <td className="notes-cell">{log.description}</td>
                  <td className="text-muted">{formatDateTime(log.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
