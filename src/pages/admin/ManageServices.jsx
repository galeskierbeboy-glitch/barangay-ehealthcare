import { useState, useEffect } from "react";
import { API_BASE } from "../../api/config";

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ id: null, name: "", description: "", status: "active" });
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [showForm, setShowForm] = useState(false);

  const fetchServices = () => {
    setLoading(true);
    fetch(`${API_BASE}/manage_services.php`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setServices(d.data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchServices(); }, []);

  const resetForm = () => {
    setForm({ id: null, name: "", description: "", status: "active" });
    setIsEditing(false);
    setShowForm(false);
  };

  const handleEdit = (s) => {
    setForm({ id: s.id, name: s.name, description: s.description || "", status: s.status });
    setIsEditing(true);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = isEditing ? "PUT" : "POST";
    const res = await fetch(`${API_BASE}/manage_services.php`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setMessage({ text: data.message, type: data.success ? "success" : "error" });
    if (data.success) { fetchServices(); resetForm(); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    const res = await fetch(`${API_BASE}/manage_services.php`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    setMessage({ text: data.message, type: data.success ? "success" : "error" });
    if (data.success) fetchServices();
  };

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1>🩺 Manage Services</h1>
          <p>Add, edit, or remove health services offered at the center.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          + Add Service
        </button>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      {showForm && (
        <div className="form-card">
          <h3>{isEditing ? "Edit Service" : "Add New Service"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Service Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. General Consultation"
                  required
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description of this service..."
                rows={2}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {isEditing ? "Update Service" : "Create Service"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="table-card">
        {loading ? (
          <div className="loading-state">Loading services...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Service Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td><strong>{s.name}</strong></td>
                  <td className="notes-cell">{s.description || "—"}</td>
                  <td>
                    <span className={`badge ${s.status === "active" ? "badge-approved" : "badge-cancelled"}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="action-cell">
                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(s)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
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
