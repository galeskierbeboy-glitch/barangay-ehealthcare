import { useState, useEffect } from "react";
import { API_BASE } from "../../api/config";

const STATUS_COLORS = {
  pending:   "badge-pending",
  approved:  "badge-approved",
  rejected:  "badge-rejected",
  completed: "badge-completed",
  cancelled: "badge-cancelled",
};

export default function AppointmentLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/get_appointment_logs.php`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setLogs(d.data);
        else setError(d.message);
      })
      .catch(() => setError("Failed to load logs."))
      .finally(() => setLoading(false));
  }, []);

  const formatDateTime = (dt) =>
    new Date(dt).toLocaleString("en-PH", {
      month: "short", day: "numeric", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📜 Appointment Status Logs</h1>
        <p>Complete history of all appointment status changes.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-card">
        {loading ? (
          <div className="loading-state">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="empty-state"><p>No logs found.</p></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Appt ID</th>
                <th>Patient</th>
                <th>Service</th>
                <th>Schedule Date</th>
                <th>Status Changed To</th>
                <th>Changed By</th>
                <th>Remarks</th>
                <th>Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={log.id}>
                  <td>{i + 1}</td>
                  <td>#{log.appointment_id}</td>
                  <td>{log.patient_name}</td>
                  <td>{log.service_name}</td>
                  <td>
                    {new Date(log.schedule_date).toLocaleDateString("en-PH", {
                      month: "short", day: "numeric", year: "numeric",
                    })}
                  </td>
                  <td>
                    <span className={`badge ${STATUS_COLORS[log.status] || ""}`}>
                      {log.status}
                    </span>
                  </td>
                  <td>{log.changed_by_name}</td>
                  <td className="notes-cell">{log.remarks || "—"}</td>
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
