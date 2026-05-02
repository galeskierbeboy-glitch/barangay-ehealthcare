<?php
// ============================================================
// get_appointment_logs.php — Get appointment status logs (admin)
// GET ?appointment_id=5 (optional filter)
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$pdo  = getDB();
$apptId = $_GET['appointment_id'] ?? null;

$sql = "SELECT asl.id, asl.appointment_id, asl.status, asl.remarks, asl.created_at,
               u.name AS changed_by_name,
               pat.name AS patient_name,
               s.name AS service_name,
               sc.schedule_date
        FROM appointment_status_logs asl
        JOIN appointments a ON a.id = asl.appointment_id
        JOIN users u   ON u.id  = asl.changed_by
        JOIN users pat ON pat.id = a.patient_id
        JOIN services s ON s.id = a.service_id
        JOIN schedules sc ON sc.id = a.schedule_id";

$params = [];
if ($apptId) {
    $sql .= " WHERE asl.appointment_id = ?";
    $params[] = $apptId;
}
$sql .= " ORDER BY asl.created_at DESC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$logs = $stmt->fetchAll();

jsonResponse(true, 'Appointment logs retrieved.', $logs);
