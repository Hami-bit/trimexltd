<?php
// Stateless logout for token-based auth: client should remove token.
// Accept optional refresh_token to revoke server-side
header('Content-Type: application/json');
$data = json_decode(file_get_contents('php://input'), true) ?: $_POST;
$refresh = $data['refresh_token'] ?? null;
if ($refresh) {
	require_once __DIR__ . '/db.php';
	$db = get_db();
	// delete any matching token hashes
	$stmt = $db->prepare('SELECT id, token_hash FROM refresh_tokens');
	$stmt->execute();
	$res = $stmt->get_result();
	while ($r = $res->fetch_assoc()) {
		if (password_verify($refresh, $r['token_hash'])) {
			$del = $db->prepare('DELETE FROM refresh_tokens WHERE id = ?');
			$del->bind_param('i', $r['id']); $del->execute();
		}
	}
}
echo json_encode(['ok' => true, 'message' => 'Logged out (client should remove tokens)']);
