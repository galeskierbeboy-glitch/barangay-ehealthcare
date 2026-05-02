import { useState, useEffect } from "react";
import { API_BASE } from "../../api/config";

export default function ManageSchedules() {
  const [schedules, setSchedules] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [form, setForm] = useState({
    id: null, service_id: "", schedule_date: "", start_time: "",
    end_time: "", max_slots: "", status: "open",
  });

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch(`${API_BASE}/manage_schedules.php`).then((r) => r.json()),
      fetch(`${API_BASE}/manage_services.php`).then((r) => r.json()),
    ]).then(([schData, svcData]) => {
      if (schData.success) setSchedules(schData.data);
      if (svcData.success) setServices(svcData.data.filter((s) => s.status === "active" || s.status === "available"));
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const resetForm = () => {
    setForm({ id: null, service_id: "", schedule_date: "", start_time: "", end_time: "", max_slots: "", status: "open" });
    setIsEditing(false);
    setShowForm(false);
  };

  const handleEdit = (sc) => {
    setForm({
      id: sc.id,
      service_id: sc.service_id,
      schedule_date: sc.schedule_date,
      start_time: sc.start_time?.slice(0, 5),
      end_time: sc.end_time?.slice(0, 5),
      max_slots: sc.max_slots,
      status: sc.status,
    });
    setIsEditing(true);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = isEditing ? "PUT" : "POST";
    const res = await fetch(`${API_BASE}/manage_schedules.php`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setMessage({ text: data.message, type: data.success ? "success" : "error" });
    if (data.success) { fetchData(); resetForm(); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this schedule? This cannot be undone.")) return;
    const res = await fetch(`${API_BASE}/manage_schedules.php`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    setMessage({ text: data.message, type: data.success ? "success" : "error" });
    if (data.success) fetchData();
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1>📅 Manage Schedules</h1>
          <p>Create and manage appointment schedules for health services.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          + Add Schedule
        </button>
      </div>

      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      {showForm && (
        <div className="form-card">
          <h3>{isEditing ? "Edit Schedule" : "Add New Schedule"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Health Service *</label>
                <select
                  value={form.service_id}
                  onChange={(e) => setForm({ ...form, service_id: e.target.value })}
                  required
                >
                  <option value="">-- Select service --</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                  <option value="full">Full</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Schedule Date *</label>
                <input
                  type="date"
                  value={form.schedule_date}
                  onChange={(e) => setForm({ ...form, schedule_date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Max Slots *</label>
                <input
                  type="number"
                  min="1"
                  value={form.max_slots}
                  onChange={(e) => setForm({ ...form, max_slots: e.target.value })}
                  placeholder="e.g. 20"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Start Time *</label>
                <input
                  type="time"
                  value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Time *</label>
                <input
                  type="time"
                  value={form.end_time}
                  onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {isEditing ? "Update Schedule" : "Create Schedule"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-card">
        {loading ? (
          <div className="loading-state">Loading schedules...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Service</th>
                <th>Date</th>
                <th>Time</th>
                <th>Slots</th>
                <th>Booked</th>
                <th>Available</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((sc, i) => (
                <tr key={sc.id}>
                  <td>{i + 1}</td>
                  <td>{sc.service_name}</td>
                  <td>{formatDate(sc.schedule_date)}</td>
                  <td>{sc.start_time?.slice(0, 5)} – {sc.end_time?.slice(0, 5)}</td>
                  <td>{sc.max_slots}</td>
                  <td>{sc.booked_slots}</td>
                  <td>
                    <span className={sc.available_slots > 0 ? "text-success" : "text-danger"}>
                      {sc.available_slots}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${sc.status === "open" ? "badge-approved" : sc.status === "full" ? "badge-rejected" : "badge-cancelled"}`}>
                      {sc.status}
                    </span>
                  </td>
                  <td className="action-cell">
                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(sc)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(sc.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
