import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_BASE } from "../../api/config";

export default function BookAppointment() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedService, setSelectedService] = useState("");
  const [selectedSchedule, setSelectedSchedule] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load services on mount
  useEffect(() => {
    fetch(`${API_BASE}/get_services.php`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setServices(d.data.filter((s) => s.status === "active" || s.status === "available"));
      })
      .catch(() => setError("Failed to load services."));
  }, []);

  // Load schedules when service is selected
  useEffect(() => {
    if (!selectedService) {
      setSchedules([]);
      setSelectedSchedule("");
      return;
    }
    setLoadingSchedules(true);
    fetch(`${API_BASE}/get_schedules.php?service_id=${selectedService}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setSchedules(d.data);
      })
      .catch(() => setError("Failed to load schedules."))
      .finally(() => setLoadingSchedules(false));
  }, [selectedService]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedService || !selectedSchedule) {
      setError("Please select a service and a schedule.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${API_BASE}/book_appointment.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_id: user.id,
          schedule_id: selectedSchedule,
          notes,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Appointment booked successfully! Redirecting...");
        setTimeout(() => navigate("/patient/appointments"), 2000);
      } else {
        setError(data.message || "Booking failed.");
      }
    } catch {
      setError("Cannot connect to server. Make sure XAMPP is running.");
    } finally {
      setLoading(false);
    }
  };

  const formatSchedule = (sc) => {
    const date = new Date(sc.schedule_date).toLocaleDateString("en-PH", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const start = sc.start_time?.slice(0, 5);
    const end = sc.end_time?.slice(0, 5);
    return `${date} | ${start} – ${end} | ${sc.available_slots} slot(s) left`;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📅 Book an Appointment</h1>
        <p>Fill out the form below to schedule a health service appointment.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          {/* Step 1: Service */}
          <div className="form-section">
            <h3 className="form-section-title">Step 1 — Select a Health Service</h3>
            <div className="form-group">
              <label htmlFor="service">Health Service *</label>
              <select
                id="service"
                value={selectedService}
                onChange={(e) => { setSelectedService(e.target.value); setSelectedSchedule(""); }}
                required
              >
                <option value="">-- Choose a service --</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              {selectedService && (
                <p className="field-hint">
                  {services.find((s) => s.id == selectedService)?.description}
                </p>
              )}
            </div>
          </div>

          {/* Step 2: Schedule */}
          <div className="form-section">
            <h3 className="form-section-title">Step 2 — Choose a Schedule</h3>
            {loadingSchedules && <p className="loading-text">Loading schedules...</p>}
            {!loadingSchedules && selectedService && schedules.length === 0 && (
              <div className="alert alert-warning">No available schedules for this service.</div>
            )}
            {schedules.length > 0 && (
              <div className="schedule-list">
                {schedules.map((sc) => (
                  <label
                    key={sc.id}
                    className={`schedule-option ${selectedSchedule == sc.id ? "selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="schedule"
                      value={sc.id}
                      checked={selectedSchedule == sc.id}
                      onChange={() => setSelectedSchedule(sc.id)}
                    />
                    <div className="schedule-info">
                      <strong>{new Date(sc.schedule_date).toLocaleDateString("en-PH", { weekday:"long", month:"long", day:"numeric", year:"numeric" })}</strong>
                      <span>{sc.start_time?.slice(0,5)} – {sc.end_time?.slice(0,5)}</span>
                      <span className="slots-badge">{sc.available_slots} slot(s) available</span>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Step 3: Notes */}
          <div className="form-section">
            <h3 className="form-section-title">Step 3 — Additional Notes (Optional)</h3>
            <div className="form-group">
              <label htmlFor="notes">Notes / Concerns</label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe your concern or symptoms..."
                rows={3}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading || !selectedService || !selectedSchedule}
          >
            {loading ? "Submitting..." : "✅ Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}
