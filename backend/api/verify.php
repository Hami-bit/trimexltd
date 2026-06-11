<?php
require_once __DIR__ . '/token.php';
$config = @include __DIR__ . '/config.php';
if (!is_array($config)) $config = include __DIR__ . '/config.sample.php';

$hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['Authorization'] ?? null);
if (!$hdr || !preg_match('/Bearer\s+(.*)$/i', $hdr, $m)) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'missing_token']);
    exit;
}
$token = $m[1];
$payload = jwt_decode($token, $config['jwt_key']);
if (!$payload) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'invalid_or_expired']);
    exit;
}

header('Content-Type: application/json');
echo json_encode(['ok' => true, 'user' => $payload]);
