import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function PatientDashboard() {
  const { user } = useAuth();

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Welcome, {user?.name}! 👋</h1>
        <p>Manage your health appointments at the Barangay Health Center.</p>
      </div>

      <div className="quick-actions">
        <Link to="/patient/book" className="action-card action-book">
          <div className="action-icon">📅</div>
          <h3>Book Appointment</h3>
          <p>Schedule a new appointment with our health services.</p>
          <span className="action-link">Book Now →</span>
        </Link>

        <Link to="/patient/appointments" className="action-card action-view">
          <div className="action-icon">📋</div>
          <h3>My Appointments</h3>
          <p>View the status of all your appointments.</p>
          <span className="action-link">View All →</span>
        </Link>
      </div>

      <div className="info-section">
        <h2>📌 How It Works</h2>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <h4>Choose a Service</h4>
            <p>Select from our available health services.</p>
          </div>
          <div className="step-card">
            <div className="step-number">2</div>
            <h4>Pick a Schedule</h4>
            <p>Choose an available date and time slot.</p>
          </div>
          <div className="step-card">
            <div className="step-number">3</div>
            <h4>Confirm Booking</h4>
            <p>Submit your appointment request.</p>
          </div>
          <div className="step-card">
            <div className="step-number">4</div>
            <h4>Wait for Approval</h4>
            <p>Health staff will review and approve your appointment.</p>
          </div>
        </div>
      </div>

      <div className="notice-card">
        <h3>⚠️ Reminders</h3>
        <ul>
          <li>You may only cancel <strong>pending</strong> appointments.</li>
          <li>Arrive 10 minutes before your scheduled time.</li>
          <li>Bring a valid ID and any relevant medical records.</li>
        </ul>
      </div>
    </div>
  );
}
