import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_BASE } from "../../api/config";

const STAT_CONFIG = [
  { key: "total",     label: "Total",     icon: "📊", color: "stat-total"     },
  { key: "pending",   label: "Pending",   icon: "⏳", color: "stat-pending"   },
  { key: "approved",  label: "Approved",  icon: "✅", color: "stat-approved"  },
  { key: "rejected",  label: "Rejected",  icon: "❌", color: "stat-rejected"  },
  { key: "completed", label: "Completed", icon: "🏁", color: "stat-completed" },
  { key: "cancelled", label: "Cancelled", icon: "🚫", color: "stat-cancelled" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/admin_dashboard_stats.php`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setStats(d.data); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🏥 Admin Dashboard</h1>
        <p>Overview of all appointment activities at the Barangay Health Center.</p>
      </div>

      {loading ? (
        <div className="loading-state">Loading statistics...</div>
      ) : (
        <div className="stats-grid">
          {STAT_CONFIG.map(({ key, label, icon, color }) => (
            <div key={key} className={`stat-card ${color}`}>
              <div className="stat-icon">{icon}</div>
              <div className="stat-value">{stats?.[key] ?? 0}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}

      <h2 className="section-title">⚡ Quick Actions</h2>
      <div className="quick-actions">
        <Link to="/admin/appointments" className="action-card">
          <div className="action-icon">📋</div>
          <h3>Manage Appointments</h3>
          <p>Approve, reject, or complete patient appointments.</p>
        </Link>
        <Link to="/admin/services" className="action-card">
          <div className="action-icon">🩺</div>
          <h3>Manage Services</h3>
          <p>Add, edit, or remove health services.</p>
        </Link>
        <Link to="/admin/schedules" className="action-card">
          <div className="action-icon">📅</div>
          <h3>Manage Schedules</h3>
          <p>Create and manage appointment schedules.</p>
        </Link>
        <Link to="/admin/logs" className="action-card">
          <div className="action-icon">📜</div>
          <h3>Appointment Logs</h3>
          <p>View appointment status change history.</p>
        </Link>
      </div>
    </div>
  );
}
