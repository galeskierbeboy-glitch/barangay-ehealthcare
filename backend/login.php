<?php
// ============================================================
// login.php — Authenticate user and return user data
// POST { email, password }
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$body = getBody();

$email    = trim($body['email']    ?? '');
$password = trim($body['password'] ?? '');

if (!$email || !$password) {
    jsonResponse(false, 'Email and password are required.');
}

$pdo = getDB();

$stmt = $pdo->prepare("SELECT id, name, email, password, role, phone, address FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user) {
    jsonResponse(false, 'User not found in database.', null, 401);
}
if (!password_verify($password, $user['password'])) {
    jsonResponse(false, 'Incorrect password.', null, 401);
}

// Remove password from response
unset($user['password']);

jsonResponse(true, 'Login successful.', $user);
