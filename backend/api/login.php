<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/token.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit;
}

$username = $_POST['username'] ?? null;
$password = $_POST['password'] ?? null;

if (!$username || !$password) {
    $error = 'Missing credentials';
} else {
    $user = login_user($username, $password);
    if ($user) {
        $config = @include __DIR__ . '/config.php';
        if (!is_array($config)) $config = include __DIR__ . '/config.sample.php';
        $access = jwt_encode(['sub' => $user['id'], 'username' => $user['username'], 'role' => $user['role']], $config['jwt_key'], 3600);

        // create refresh token
        $refresh_raw = bin2hex(random_bytes(32));
        $refresh_hash = password_hash($refresh_raw, PASSWORD_DEFAULT);
        $expires = date('Y-m-d H:i:s', time() + 60 * 60 * 24 * 30); // 30 days
        $db = get_db();
        $stmt = $db->prepare('INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)');
        $stmt->bind_param('iss', $user['id'], $refresh_hash, $expires);
        $stmt->execute();

        header('Content-Type: application/json');
        echo json_encode(['success' => true, 'access_token' => $access, 'refresh_token' => $refresh_raw, 'expires_in' => 3600]);
        exit;
    } else {
        $error = 'Invalid credentials';
    }
}

header('Content-Type: application/json');
echo json_encode(['success' => false, 'error' => $error ?? '']);
