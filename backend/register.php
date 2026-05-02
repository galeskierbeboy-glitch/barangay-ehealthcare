<?php
// ============================================================
// register.php — Register a new patient account
// POST { name, email, password, phone, address }
// ============================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed.', null, 405);
}

$body = getBody();

$name    = trim($body['name']    ?? '');
$email   = trim($body['email']   ?? '');
$password= trim($body['password'] ?? '');
$phone   = trim($body['phone']   ?? '');
$address = trim($body['address'] ?? '');

// ── Validation ────────────────────────────────────────────
if (!$name || !$email || !$password) {
    jsonResponse(false, 'Name, email, and password are required.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse(false, 'Invalid email format.');
}

if (strlen($password) < 6) {
    jsonResponse(false, 'Password must be at least 6 characters.');
}

$pdo = getDB();

// Check if email already exists
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
    jsonResponse(false, 'Email is already registered.');
}

// Hash password
$hashed = password_hash($password, PASSWORD_BCRYPT);

// Insert new patient
$stmt = $pdo->prepare(
    "INSERT INTO users (name, email, password, role, phone, address, created_at)
     VALUES (?, ?, ?, 'patient', ?, ?, NOW())"
);
$stmt->execute([$name, $email, $hashed, $phone, $address]);

jsonResponse(true, 'Registration successful! You can now log in.');
