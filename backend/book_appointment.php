<?php
// ============================================================
// book_appointment.php — Book an appointment (ACID Transaction)
// POST { patient_id, service_id, schedule_id, notes }
//
// TRANSACTION STEPS:
//   1. START TRANSACTION
//   2. SELECT schedule FOR UPDATE (row-level lock for isolation)
//   3. Validate schedule is 'open'
//   4. Validate booked_slots < max_slots
//   5. INSERT into appointments
//   6. UPDATE booked_slots in schedules
//   7. INSERT into appointment_status_logs
//   8. INSERT into audit_logs
//   9. COMMIT  (all steps succeeded)
//  10. ROLLBACK (any step failed — atomicity)
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$body = getBody();

$patientId  = $body['patient_id']  ?? null;
$serviceId  = $body['service_id']  ?? null;
$scheduleId = $body['schedule_id'] ?? null;
$notes      = trim($body['notes'] ?? '');

if (!$patientId || !$serviceId || !$scheduleId) {
    jsonResponse(false, 'patient_id, service_id, and schedule_id are required.');
}

$pdo = getDB();

// ── STEP 1: START TRANSACTION ─────────────────────────────
$pdo->beginTransaction();

try {
    // ── STEP 2: SELECT ... FOR UPDATE (Isolation — row lock) ──
    // Prevents two patients from booking the same last slot simultaneously
    $stmt = $pdo->prepare(
        "SELECT id, status, max_slots, booked_slots
         FROM schedules
         WHERE id = ?
         FOR UPDATE"
    );
    $stmt->execute([$scheduleId]);
    $schedule = $stmt->fetch();

    if (!$schedule) {
        throw new Exception('Schedule not found.');
    }

    // ── STEP 3: Check schedule is still open (Consistency) ───
    if ($schedule['status'] !== 'open') {
        throw new Exception('This schedule is no longer open for booking.');
    }

    // ── STEP 4: Check slot availability (Consistency) ────────
    // booked_slots must NEVER exceed max_slots
    if ($schedule['booked_slots'] >= $schedule['max_slots']) {
        throw new Exception('No available slots for this schedule.');
    }

    // ── STEP 5: INSERT appointment record ────────────────────
    $stmt = $pdo->prepare(
        "INSERT INTO appointments (patient_id, service_id, schedule_id, status, notes, created_at)
         VALUES (?, ?, ?, 'pending', ?, NOW())"
    );
    $stmt->execute([$patientId, $serviceId, $scheduleId, $notes]);
    $appointmentId = $pdo->lastInsertId();

    // ── STEP 6: UPDATE booked_slots in schedules ─────────────
    $stmt = $pdo->prepare(
        "UPDATE schedules
         SET booked_slots = booked_slots + 1,
             status = CASE WHEN booked_slots + 1 >= max_slots THEN 'full' ELSE status END
         WHERE id = ?"
    );
    $stmt->execute([$scheduleId]);

    // ── STEP 7: INSERT appointment_status_logs ────────────────
    $stmt = $pdo->prepare(
        "INSERT INTO appointment_status_logs (appointment_id, status, changed_by, remarks, created_at)
         VALUES (?, 'pending', ?, 'Appointment booked by patient.', NOW())"
    );
    $stmt->execute([$appointmentId, $patientId]);

    // ── STEP 8: INSERT audit_logs ─────────────────────────────
    $stmt = $pdo->prepare(
        "INSERT INTO audit_logs (user_id, action, description, created_at)
         VALUES (?, 'BOOK_APPOINTMENT', ?, NOW())"
    );
    $stmt->execute([
        $patientId,
        "Patient ID {$patientId} booked Appointment ID {$appointmentId} for Schedule ID {$scheduleId}."
    ]);

    // ── STEP 9: COMMIT — all steps succeeded (Atomicity + Durability) ──
    $pdo->commit();

    jsonResponse(true, 'Appointment booked successfully!', [
        'appointment_id' => $appointmentId
    ]);

} catch (Exception $e) {
    // ── STEP 10: ROLLBACK — any step failed (Atomicity) ──────
    $pdo->rollBack();
    jsonResponse(false, $e->getMessage(), null, 400);
}
