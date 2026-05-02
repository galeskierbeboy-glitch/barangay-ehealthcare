<?php
// ============================================================
// cancel_appointment.php — Patient cancels a PENDING appointment
// POST { appointment_id, patient_id }
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$body       = getBody();
$apptId     = $body['appointment_id'] ?? null;
$patientId  = $body['patient_id']     ?? null;

if (!$apptId || !$patientId) {
    jsonResponse(false, 'appointment_id and patient_id are required.');
}

$pdo = getDB();
$pdo->beginTransaction();

try {
    // Lock the appointment row
    $stmt = $pdo->prepare(
        "SELECT id, status, schedule_id FROM appointments
         WHERE id = ? AND patient_id = ?
         FOR UPDATE"
    );
    $stmt->execute([$apptId, $patientId]);
    $appt = $stmt->fetch();

    if (!$appt) {
        throw new Exception('Appointment not found or does not belong to you.');
    }

    if ($appt['status'] !== 'pending') {
        throw new Exception('Only pending appointments can be cancelled.');
    }

    // Update appointment status
    $stmt = $pdo->prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ?");
    $stmt->execute([$apptId]);

    // Decrement booked_slots
    $stmt = $pdo->prepare(
        "UPDATE schedules
         SET booked_slots = GREATEST(booked_slots - 1, 0),
             status = CASE WHEN status = 'full' THEN 'open' ELSE status END
         WHERE id = ?"
    );
    $stmt->execute([$appt['schedule_id']]);

    // Log status change
    $stmt = $pdo->prepare(
        "INSERT INTO appointment_status_logs (appointment_id, status, changed_by, remarks, created_at)
         VALUES (?, 'cancelled', ?, 'Cancelled by patient.', NOW())"
    );
    $stmt->execute([$apptId, $patientId]);

    // Audit log
    $stmt = $pdo->prepare(
        "INSERT INTO audit_logs (user_id, action, description, created_at)
         VALUES (?, 'CANCEL_APPOINTMENT', ?, NOW())"
    );
    $stmt->execute([$patientId, "Patient ID {$patientId} cancelled Appointment ID {$apptId}."]);

    $pdo->commit();
    jsonResponse(true, 'Appointment cancelled successfully.');

} catch (Exception $e) {
    $pdo->rollBack();
    jsonResponse(false, $e->getMessage(), null, 400);
}
