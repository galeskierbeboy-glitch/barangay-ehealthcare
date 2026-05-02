import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { API_BASE } from "../../api/config";

const STATUS_COLORS = {
  pending:   "badge-pending",
  approved:  "badge-approved",
  rejected:  "badge-rejected",
  completed: "badge-completed",
  cancelled: "badge-cancelled",
};

export default function MyAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchAppointments = () => {
    setLoading(true);
    fetch(`${API_BASE}/get_my_appointments.php?patient_id=${user.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setAppointments(d.data);
        else setError(d.message);
      })
      .catch(() => setError("Failed to load appointments."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleCancel = async (apptId) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    setCancellingId(apptId);
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/cancel_appointment.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointment_id: apptId, patient_id: user.id }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Appointment cancelled successfully.");
        fetchAppointments();
      } else {
        setMessage(data.message || "Failed to cancel.");
      }
    } catch {
      setMessage("Server error.");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📋 My Appointments</h1>
        <p>View and manage your appointment requests.</p>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error   && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading your appointments...</div>
      ) : appointments.length === 0 ? (
        <div className="empty-state">
          <p>📭 You have no appointments yet.</p>
          <a href="/patient/book" className="btn btn-primary">Book an Appointment</a>
        </div>
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Service</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a, i) => (
                <tr key={a.id}>
                  <td>{i + 1}</td>
                  <td>{a.service_name}</td>
                  <td>
                    {new Date(a.schedule_date).toLocaleDateString("en-PH", {
                      month: "short", day: "numeric", year: "numeric",
                    })}
                  </td>
                  <td>{a.start_time?.slice(0,5)} – {a.end_time?.slice(0,5)}</td>
                  <td>
                    <span className={`badge ${STATUS_COLORS[a.status] || ""}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="notes-cell">{a.notes || "—"}</td>
                  <td>
                    {a.status === "pending" ? (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(a.id)}
                        disabled={cancellingId === a.id}
                      >
                        {cancellingId === a.id ? "Cancelling..." : "Cancel"}
                      </button>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
