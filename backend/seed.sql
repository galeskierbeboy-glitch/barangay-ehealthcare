-- ============================================================
-- seed.sql — Sample data using ACTUAL database column names
-- Run in phpMyAdmin: barangay_appointment_db > SQL tab > Go
-- Password for all accounts: password
-- ============================================================

-- ── Sample Users ────────────────────────────────────────────
INSERT INTO users (full_name, email, password, role, contact_number, address, status, created_at) VALUES
('Admin User',    'admin@barangay.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin',   '09001112222', 'Barangay Hall, Poblacion',   'active', NOW()),
('Health Staff',  'staff@barangay.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff',   '09003334444', 'Health Center, Poblacion',   'active', NOW()),
('Juan Dela Cruz','juan@example.com',   '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'patient', '09005556666', 'Purok 1, Barangay Poblacion','active', NOW());

-- ── Sample Services ─────────────────────────────────────────
INSERT INTO services (service_name, description, status, created_at) VALUES
('General Consultation',    'Basic health check-up and consultation with health staff.',   'active', NOW()),
('Prenatal Check-up',       'Regular check-up for pregnant mothers.',                      'active', NOW()),
('Immunization / Vaccines', 'Vaccines for infants, children, and adults.',                 'active', NOW()),
('Blood Pressure Monitoring','Free blood pressure measurement for residents.',             'active', NOW()),
('Family Planning',         'Family planning counseling and services.',                    'active', NOW()),
('Dental Consultation',     'Basic dental check-up and oral health advice.',               'active', NOW());

-- ── Sample Schedules ────────────────────────────────────────
INSERT INTO schedules (service_id, schedule_date, start_time, end_time, max_slots, booked_slots, status, created_at) VALUES
(1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '08:00:00', '12:00:00', 20, 0, 'open', NOW()),
(1, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '08:00:00', '12:00:00', 20, 0, 'open', NOW()),
(2, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '13:00:00', '17:00:00', 10, 0, 'open', NOW()),
(3, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '08:00:00', '11:00:00', 15, 0, 'open', NOW()),
(4, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '08:00:00', '16:00:00', 30, 0, 'open', NOW()),
(5, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '09:00:00', '12:00:00',  8, 0, 'open', NOW()),
(6, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '08:00:00', '12:00:00', 10, 0, 'open', NOW());
