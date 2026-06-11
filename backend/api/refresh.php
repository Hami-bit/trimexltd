<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/token.php';
$config = @include __DIR__ . '/config.php';
if (!is_array($config)) $config = include __DIR__ . '/config.sample.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); echo json_encode(['ok' => false]); exit;
}

$data = json_decode(file_get_contents('php://input'), true) ?: $_POST;
$refresh = $data['refresh_token'] ?? null;
if (!$refresh) { http_response_code(400); echo json_encode(['ok'=>false,'error'=>'missing_refresh']); exit; }

$db = get_db();
$stmt = $db->prepare('SELECT id, user_id, token_hash, expires_at FROM refresh_tokens WHERE expires_at > NOW()');
$stmt->execute();
$res = $stmt->get_result();
$found = null;
while ($row = $res->fetch_assoc()) {
    if (password_verify($refresh, $row['token_hash'])) { $found = $row; break; }
}
if (!$found) { http_response_code(401); echo json_encode(['ok'=>false,'error'=>'invalid_refresh']); exit; }

$userId = $found['user_id'];
$u = $db->prepare('SELECT id, username, role FROM users WHERE id = ? LIMIT 1');
$u->bind_param('i', $userId); $u->execute(); $ur = $u->get_result()->fetch_assoc();
if (!$ur) { http_response_code(401); echo json_encode(['ok'=>false,'error'=>'user_not_found']); exit; }

$access = jwt_encode(['sub'=>$ur['id'],'username'=>$ur['username'],'role'=>$ur['role']], $config['jwt_key'], 3600);

header('Content-Type: application/json');
echo json_encode(['ok'=>true,'access_token'=>$access,'expires_in'=>3600]);
