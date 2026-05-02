import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isAdmin = user?.role === "admin" || user?.role === "staff";

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-icon">🏥</span>
        <span className="navbar-title">BHC Appointment System</span>
      </div>

      <div className="navbar-links">
        {user ? (
          <>
            {isAdmin ? (
              <>
                <Link to="/admin/dashboard">Dashboard</Link>
                <Link to="/admin/appointments">Appointments</Link>
                <Link to="/admin/services">Services</Link>
                <Link to="/admin/schedules">Schedules</Link>
                <Link to="/admin/logs">Logs</Link>
                <Link to="/admin/audit">Audit</Link>
              </>
            ) : (
              <>
                <Link to="/patient/dashboard">Home</Link>
                <Link to="/patient/book">Book Appointment</Link>
                <Link to="/patient/appointments">My Appointments</Link>
              </>
            )}

            <div className="navbar-user">
              <span className="user-name">👤 {user.name}</span>
              <span className={`role-badge role-${user.role}`}>{user.role}</span>
              <button className="btn-logout" onClick={handleLogout}>Logout</button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn-register-nav">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
