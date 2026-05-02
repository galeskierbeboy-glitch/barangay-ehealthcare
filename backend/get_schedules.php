<?php
// ============================================================
// get_schedules.php — Fetch open schedules (with available slots)
// GET ?service_id=1  (optional filter)
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$pdo = getDB();

$serviceId = $_GET['service_id'] ?? null;

$sql = "SELECT sc.id, sc.service_id, s.name AS service_name,
               sc.schedule_date, sc.start_time, sc.end_time,
               sc.max_slots, sc.booked_slots,
               (sc.max_slots - sc.booked_slots) AS available_slots,
               sc.status
        FROM schedules sc
        JOIN services s ON s.id = sc.service_id
        WHERE sc.status = 'open'
          AND sc.booked_slots < sc.max_slots
          AND sc.schedule_date >= CURDATE()";

$params = [];
if ($serviceId) {
    $sql .= " AND sc.service_id = ?";
    $params[] = $serviceId;
}

$sql .= " ORDER BY sc.schedule_date ASC, sc.start_time ASC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$schedules = $stmt->fetchAll();

jsonResponse(true, 'Schedules retrieved.', $schedules);
