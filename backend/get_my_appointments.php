<?php
// ============================================================
// get_my_appointments.php — Get all appointments for a patient
// GET ?patient_id=5
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$patientId = $_GET['patient_id'] ?? null;

if (!$patientId) {
    jsonResponse(false, 'patient_id is required.');
}

$pdo = getDB();

$stmt = $pdo->prepare(
    "SELECT a.id, a.status, a.notes, a.created_at,
            s.name AS service_name,
            sc.schedule_date, sc.start_time, sc.end_time
     FROM appointments a
     JOIN services s ON s.id = a.service_id
     JOIN schedules sc ON sc.id = a.schedule_id
     WHERE a.patient_id = ?
     ORDER BY a.created_at DESC"
);
$stmt->execute([$patientId]);
$appointments = $stmt->fetchAll();

jsonResponse(true, 'Appointments retrieved.', $appointments);
