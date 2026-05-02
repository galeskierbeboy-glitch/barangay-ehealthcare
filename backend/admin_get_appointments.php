<?php
// ============================================================
// admin_get_appointments.php — Get ALL appointments (admin/staff)
// GET ?status=pending  (optional filter)
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$pdo = getDB();

$status = $_GET['status'] ?? null;

$sql = "SELECT a.id, a.status, a.notes, a.created_at,
               u.name AS patient_name, u.email AS patient_email, u.phone AS patient_phone,
               s.name AS service_name,
               sc.schedule_date, sc.start_time, sc.end_time
        FROM appointments a
        JOIN users u   ON u.id  = a.patient_id
        JOIN services s ON s.id = a.service_id
        JOIN schedules sc ON sc.id = a.schedule_id";

$params = [];
if ($status) {
    $sql .= " WHERE a.status = ?";
    $params[] = $status;
}

$sql .= " ORDER BY a.created_at DESC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$appointments = $stmt->fetchAll();

jsonResponse(true, 'Appointments retrieved.', $appointments);
