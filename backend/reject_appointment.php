<?php
// ============================================================
// reject_appointment.php — Admin rejects a pending appointment
// POST { appointment_id, admin_id, remarks }
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$body    = getBody();
$apptId  = $body['appointment_id'] ?? null;
$adminId = $body['admin_id']       ?? null;
$remarks = trim($body['remarks']   ?? 'Rejected by admin/staff.');

if (!$apptId || !$adminId) {
    jsonResponse(false, 'appointment_id and admin_id are required.');
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare("SELECT id, status, schedule_id FROM appointments WHERE id = ? FOR UPDATE");
    $stmt->execute([$apptId]);
    $appt = $stmt->fetch();

    if (!$appt) {
        throw new Exception('Appointment not found.');
    }
    if ($appt['status'] !== 'pending') {
        throw new Exception('Only pending appointments can be rejected.');
    }

    $stmt = $pdo->prepare("UPDATE appointments SET status = 'rejected' WHERE id = ?");
    $stmt->execute([$apptId]);

    // Free up the slot
    $stmt = $pdo->prepare(
        "UPDATE schedules
         SET booked_slots = GREATEST(booked_slots - 1, 0),
             status = CASE WHEN status = 'full' THEN 'open' ELSE status END
         WHERE id = ?"
    );
    $stmt->execute([$appt['schedule_id']]);

    $stmt = $pdo->prepare(
        "INSERT INTO appointment_status_logs (appointment_id, status, changed_by, remarks, created_at)
         VALUES (?, 'rejected', ?, ?, NOW())"
    );
    $stmt->execute([$apptId, $adminId, $remarks]);

    $stmt = $pdo->prepare(
        "INSERT INTO audit_logs (user_id, action, description, created_at)
         VALUES (?, 'REJECT_APPOINTMENT', ?, NOW())"
    );
    $stmt->execute([$adminId, "Admin/Staff ID {$adminId} rejected Appointment ID {$apptId}. Reason: {$remarks}"]);

    $pdo->commit();
    jsonResponse(true, 'Appointment rejected.');

} catch (Exception $e) {
    $pdo->rollBack();
    jsonResponse(false, $e->getMessage(), null, 400);
}
