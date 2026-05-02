<?php
// ============================================================
// admin_dashboard_stats.php — Summary counts for admin dashboard
// GET
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$pdo = getDB();

$stmt = $pdo->query(
    "SELECT
        COUNT(*) AS total,
        SUM(status = 'pending')   AS pending,
        SUM(status = 'approved')  AS approved,
        SUM(status = 'rejected')  AS rejected,
        SUM(status = 'completed') AS completed,
        SUM(status = 'cancelled') AS cancelled
     FROM appointments"
);
$stats = $stmt->fetch();

// Convert nulls to 0
foreach ($stats as &$v) { $v = (int)($v ?? 0); }

jsonResponse(true, 'Dashboard stats retrieved.', $stats);
