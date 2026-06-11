<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/token.php';

function login_user(string $username, string $password): ?array {
    $mysqli = get_db();
    $stmt = $mysqli->prepare('SELECT id, password_hash, role FROM users WHERE username = ? LIMIT 1');
    $stmt->bind_param('s', $username);
    $stmt->execute();
    $res = $stmt->get_result();
    if ($row = $res->fetch_assoc()) {
        if (password_verify($password, $row['password_hash'])) {
            return ['id' => $row['id'], 'username' => $username, 'role' => $row['role']];
        }
    }
    return null;
}

function get_bearer_token(): ?string {
    $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['Authorization'] ?? null);
    if (!$hdr) return null;
    if (preg_match('/Bearer\s+(.*)$/i', $hdr, $m)) return $m[1];
    return null;
}

function require_admin(): void {
    // Check for Bearer token first
    $config = @include __DIR__ . '/config.php';
    if (!is_array($config)) $config = include __DIR__ . '/config.sample.php';
    $token = get_bearer_token();
    if ($token) {
        $payload = jwt_decode($token, $config['jwt_key']);
        if (is_array($payload) && ($payload['role'] ?? '') === 'admin') return;
    }

    // Fall back to session-based if present (for legacy)
    if (session_status() === PHP_SESSION_NONE) session_start();
    if (!isset($_SESSION['user']) || ($_SESSION['user']['role'] ?? '') !== 'admin') {
        header('Location: /backend/admin/index.php');
        exit;
    }
}
