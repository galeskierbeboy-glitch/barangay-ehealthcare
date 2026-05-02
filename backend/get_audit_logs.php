<?php
// ============================================================
// get_audit_logs.php — Get audit logs (admin)
// GET
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$pdo = getDB();

$stmt = $pdo->query(
    "SELECT al.id, al.action, al.description, al.created_at,
            u.name AS performed_by, u.role AS user_role
     FROM audit_logs al
     JOIN users u ON u.id = al.user_id
     ORDER BY al.created_at DESC
     LIMIT 500"
);
$logs = $stmt->fetchAll();

jsonResponse(true, 'Audit logs retrieved.', $logs);
