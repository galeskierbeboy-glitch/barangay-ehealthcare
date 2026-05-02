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

export default function ManageAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [actionLoading, setActionLoading] = useState(null);
  const [rejectModal, setRejectModal] = useState({ open: false, apptId: null, remarks: "" });

  const fetchAppointments = () => {
    setLoading(true);
    const url = filter === "all"
      ? `${API_BASE}/admin_get_appointments.php`
      : `${API_BASE}/admin_get_appointments.php?status=${filter}`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => { if (d.success) setAppointments(d.data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, [filter]);

  const doAction = async (endpoint, body) => {
    setActionLoading(body.appointment_id);
    try {
      const res = await fetch(`${API_BASE}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, admin_id: user.id }),
      });
      const data = await res.json();
      setMessage({ text: data.message, type: data.success ? "success" : "error" });
      if (data.success) fetchAppointments();
    } catch {
      setMessage({ text: "Server error.", type: "error" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = (id) => doAction("approve_appointment.php", { appointment_id: id });
  const handleComplete = (id) => doAction("complete_appointment.php", { appointment_id: id });

  const openRejectModal = (id) => setRejectModal({ open: true, apptId: id, remarks: "" });
  const confirmReject = () => {
    doAction("reject_appointment.php", {
      appointment_id: rejectModal.apptId,
      remarks: rejectModal.remarks || "Rejected by admin/staff.",
    });
    setRejectModal({ open: false, apptId: null, remarks: "" });
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });

  const STATUS_FILTERS = ["all", "pending", "approved", "rejected", "completed", "cancelled"];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📋 Manage Appointments</h1>
        <p>Review, approve, reject, or complete patient appointment requests.</p>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      {/* Filter Tabs */}
      <div className="filter-tabs">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            className={`filter-tab ${filter === s ? "active" : ""}`}
            onClick={() => setFilter(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="table-card">
        {loading ? (
          <div className="loading-state">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="empty-state"><p>No appointments found.</p></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Patient</th>
                <th>Contact</th>
                <th>Service</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a, i) => (
                <tr key={a.id}>
                  <td>{i + 1}</td>
                  <td>
                    <strong>{a.patient_name}</strong><br />
                    <small className="text-muted">{a.patient_email}</small>
                  </td>
                  <td>{a.patient_phone || "—"}</td>
                  <td>{a.service_name}</td>
                  <td>{formatDate(a.schedule_date)}</td>
                  <td>{a.start_time?.slice(0,5)} – {a.end_time?.slice(0,5)}</td>
                  <td>
                    <span className={`badge ${STATUS_COLORS[a.status] || ""}`}>{a.status}</span>
                  </td>
                  <td className="notes-cell">{a.notes || "—"}</td>
                  <td className="action-cell">
                    {a.status === "pending" && (
                      <>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleApprove(a.id)}
                          disabled={actionLoading === a.id}
                        >
                          ✅ Approve
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => openRejectModal(a.id)}
                          disabled={actionLoading === a.id}
                        >
                          ❌ Reject
                        </button>
                      </>
                    )}
                    {a.status === "approved" && (
                      <button
                        className="btn btn-complete btn-sm"
                        onClick={() => handleComplete(a.id)}
                        disabled={actionLoading === a.id}
                      >
                        🏁 Complete
                      </button>
                    )}
                    {!["pending", "approved"].includes(a.status) && (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>❌ Reject Appointment</h3>
            <p>Please provide a reason for rejection (optional):</p>
            <textarea
              value={rejectModal.remarks}
              onChange={(e) => setRejectModal({ ...rejectModal, remarks: e.target.value })}
              placeholder="Reason for rejection..."
              rows={3}
            />
            <div className="form-actions">
              <button className="btn btn-danger" onClick={confirmReject}>Confirm Reject</button>
              <button className="btn btn-secondary" onClick={() => setRejectModal({ open: false, apptId: null, remarks: "" })}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
