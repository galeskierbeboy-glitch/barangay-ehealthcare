<?php
// ============================================================
// manage_schedules.php — CRUD for schedules (admin/staff)
// GET               — list all schedules
// POST  { service_id, schedule_date, start_time, end_time, max_slots, status }
// PUT   { id, service_id, schedule_date, start_time, end_time, max_slots, status }
// DELETE { id }
// ============================================================
require_once 'config.php';

$pdo    = getDB();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':
        $stmt = $pdo->query(
            "SELECT sc.id, sc.service_id, s.name AS service_name,
                    sc.schedule_date, sc.start_time, sc.end_time,
                    sc.max_slots, sc.booked_slots,
                    (sc.max_slots - sc.booked_slots) AS available_slots,
                    sc.status, sc.created_at
             FROM schedules sc
             JOIN services s ON s.id = sc.service_id
             ORDER BY sc.schedule_date DESC, sc.start_time ASC"
        );
        jsonResponse(true, 'Schedules retrieved.', $stmt->fetchAll());
        break;

    case 'POST':
        $body        = getBody();
        $serviceId   = $body['service_id']    ?? null;
        $date        = $body['schedule_date'] ?? null;
        $startTime   = $body['start_time']    ?? null;
        $endTime     = $body['end_time']      ?? null;
        $maxSlots    = $body['max_slots']     ?? null;
        $status      = $body['status']        ?? 'open';

        if (!$serviceId || !$date || !$startTime || !$endTime || !$maxSlots) {
            jsonResponse(false, 'All fields are required.');
        }

        $stmt = $pdo->prepare(
            "INSERT INTO schedules (service_id, schedule_date, start_time, end_time, max_slots, booked_slots, status, created_at)
             VALUES (?, ?, ?, ?, ?, 0, ?, NOW())"
        );
        $stmt->execute([$serviceId, $date, $startTime, $endTime, $maxSlots, $status]);
        jsonResponse(true, 'Schedule created.', ['id' => $pdo->lastInsertId()]);
        break;

    case 'PUT':
        $body      = getBody();
        $id        = $body['id']           ?? null;
        $serviceId = $body['service_id']   ?? null;
        $date      = $body['schedule_date']?? null;
        $startTime = $body['start_time']   ?? null;
        $endTime   = $body['end_time']     ?? null;
        $maxSlots  = $body['max_slots']    ?? null;
        $status    = $body['status']       ?? 'open';

        if (!$id) {
            jsonResponse(false, 'id is required.');
        }

        $stmt = $pdo->prepare(
            "UPDATE schedules SET service_id=?, schedule_date=?, start_time=?, end_time=?, max_slots=?, status=?
             WHERE id=?"
        );
        $stmt->execute([$serviceId, $date, $startTime, $endTime, $maxSlots, $status, $id]);
        jsonResponse(true, 'Schedule updated.');
        break;

    case 'DELETE':
        $body = getBody();
        $id   = $body['id'] ?? null;
        if (!$id) {
            jsonResponse(false, 'id is required.');
        }
        $stmt = $pdo->prepare("DELETE FROM schedules WHERE id = ?");
        $stmt->execute([$id]);
        jsonResponse(true, 'Schedule deleted.');
        break;

    default:
        jsonResponse(false, 'Method not allowed.', null, 405);
}
