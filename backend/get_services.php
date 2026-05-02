<?php
// ============================================================
// get_services.php — Fetch all active health services
// GET (no auth required for patients to browse)
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$pdo = getDB();

$stmt = $pdo->prepare("SELECT id, name, description, status, created_at FROM services ORDER BY name ASC");
$stmt->execute();
$services = $stmt->fetchAll();

jsonResponse(true, 'Services retrieved.', $services);
