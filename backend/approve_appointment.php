<?php
// ============================================================
// approve_appointment.php — Admin approves a pending appointment
// POST { appointment_id, admin_id }
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$body    = getBody();
$apptId  = $body['appointment_id'] ?? null;
$adminId = $body['admin_id']       ?? null;

if (!$apptId || !$adminId) {
    jsonResponse(false, 'appointment_id and admin_id are required.');
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare("SELECT id, status FROM appointments WHERE id = ? FOR UPDATE");
    $stmt->execute([$apptId]);
    $appt = $stmt->fetch();

    if (!$appt) {
        throw new Exception('Appointment not found.');
    }
    if ($appt['status'] !== 'pending') {
        throw new Exception('Only pending appointments can be approved.');
    }

    $stmt = $pdo->prepare("UPDATE appointments SET status = 'approved' WHERE id = ?");
    $stmt->execute([$apptId]);

    $stmt = $pdo->prepare(
        "INSERT INTO appointment_status_logs (appointment_id, status, changed_by, remarks, created_at)
         VALUES (?, 'approved', ?, 'Approved by admin/staff.', NOW())"
    );
    $stmt->execute([$apptId, $adminId]);

    $stmt = $pdo->prepare(
        "INSERT INTO audit_logs (user_id, action, description, created_at)
         VALUES (?, 'APPROVE_APPOINTMENT', ?, NOW())"
    );
    $stmt->execute([$adminId, "Admin/Staff ID {$adminId} approved Appointment ID {$apptId}."]);

    $pdo->commit();
    jsonResponse(true, 'Appointment approved successfully.');

} catch (Exception $e) {
    $pdo->rollBack();
    jsonResponse(false, $e->getMessage(), null, 400);
}
