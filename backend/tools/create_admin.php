<?php
// CLI tool: php create_admin.php username password
if (php_sapi_name() !== 'cli') {
    echo "Run this script from the command line.\n";
    exit(1);
}
if ($argc < 3) {
    echo "Usage: php create_admin.php <username> <password>\n";
    exit(1);
}
$username = $argv[1];
$password = $argv[2];
require_once __DIR__ . '/../api/db.php';
$mysqli = get_db();
$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $mysqli->prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)');
$role = 'admin';
$stmt->bind_param('sss', $username, $hash, $role);
if ($stmt->execute()) {
    echo "Created admin user: $username\n";
} else {
    echo "Error creating admin user: " . $mysqli->error . "\n";
}
