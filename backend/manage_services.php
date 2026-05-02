<?php
// ============================================================
// manage_services.php — CRUD for health services (admin/staff)
// GET               — list all services
// POST  { name, description, status }  — create service
// PUT   { id, name, description, status } — update service
// DELETE { id }    — delete service
// ============================================================
require_once 'config.php';

$pdo    = getDB();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ── LIST ─────────────────────────────────────────────────
    case 'GET':
        $stmt = $pdo->query(
            "SELECT id, name, description, status, created_at FROM services ORDER BY name ASC"
        );
        jsonResponse(true, 'Services retrieved.', $stmt->fetchAll());
        break;

    // ── CREATE ───────────────────────────────────────────────
    case 'POST':
        $body = getBody();
        $name        = trim($body['name']        ?? '');
        $description = trim($body['description'] ?? '');
        $status      = $body['status'] ?? 'active';

        if (!$name) {
            jsonResponse(false, 'Service name is required.');
        }

        $stmt = $pdo->prepare(
            "INSERT INTO services (name, description, status, created_at) VALUES (?, ?, ?, NOW())"
        );
        $stmt->execute([$name, $description, $status]);
        jsonResponse(true, 'Service created.', ['id' => $pdo->lastInsertId()]);
        break;

    // ── UPDATE ───────────────────────────────────────────────
    case 'PUT':
        $body = getBody();
        $id          = $body['id']          ?? null;
        $name        = trim($body['name']        ?? '');
        $description = trim($body['description'] ?? '');
        $status      = $body['status'] ?? 'active';

        if (!$id || !$name) {
            jsonResponse(false, 'id and name are required.');
        }

        $stmt = $pdo->prepare(
            "UPDATE services SET name = ?, description = ?, status = ? WHERE id = ?"
        );
        $stmt->execute([$name, $description, $status, $id]);
        jsonResponse(true, 'Service updated.');
        break;

    // ── DELETE ───────────────────────────────────────────────
    case 'DELETE':
        $body = getBody();
        $id = $body['id'] ?? null;
        if (!$id) {
            jsonResponse(false, 'id is required.');
        }
        $stmt = $pdo->prepare("DELETE FROM services WHERE id = ?");
        $stmt->execute([$id]);
        jsonResponse(true, 'Service deleted.');
        break;

    default:
        jsonResponse(false, 'Method not allowed.', null, 405);
}
