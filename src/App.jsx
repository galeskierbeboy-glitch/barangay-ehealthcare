import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

// Public pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Patient pages
import PatientDashboard from "./pages/patient/Dashboard";
import BookAppointment from "./pages/patient/BookAppointment";
import MyAppointments from "./pages/patient/MyAppointments";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import ManageServices from "./pages/admin/ManageServices";
import ManageSchedules from "./pages/admin/ManageSchedules";
import ManageAppointments from "./pages/admin/ManageAppointments";
import AppointmentLogs from "./pages/admin/AppointmentLogs";
import AuditLogs from "./pages/admin/AuditLogs";

const ADMIN_ROLES  = ["admin", "staff"];
const PATIENT_ROLE = ["patient"];

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <main className="main-content">
          <Routes>
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Public */}
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Patient */}
            <Route
              path="/patient/dashboard"
              element={<ProtectedRoute allowedRoles={PATIENT_ROLE}><PatientDashboard /></ProtectedRoute>}
            />
            <Route
              path="/patient/book"
              element={<ProtectedRoute allowedRoles={PATIENT_ROLE}><BookAppointment /></ProtectedRoute>}
            />
            <Route
              path="/patient/appointments"
              element={<ProtectedRoute allowedRoles={PATIENT_ROLE}><MyAppointments /></ProtectedRoute>}
            />

            {/* Admin / Staff */}
            <Route
              path="/admin/dashboard"
              element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminDashboard /></ProtectedRoute>}
            />
            <Route
              path="/admin/services"
              element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><ManageServices /></ProtectedRoute>}
            />
            <Route
              path="/admin/schedules"
              element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><ManageSchedules /></ProtectedRoute>}
            />
            <Route
              path="/admin/appointments"
              element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><ManageAppointments /></ProtectedRoute>}
            />
            <Route
              path="/admin/logs"
              element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AppointmentLogs /></ProtectedRoute>}
            />
            <Route
              path="/admin/audit"
              element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AuditLogs /></ProtectedRoute>}
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}
