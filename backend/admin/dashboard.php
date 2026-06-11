<?php
require_once __DIR__ . '/../api/auth.php';
require_admin();
?>
<!doctype html>
<html>
<head><meta charset="utf-8"><title>Admin Dashboard</title></head>
<body>
  <h1>Admin Dashboard</h1>
  <p>Welcome, <?=htmlspecialchars($_SESSION['user']['username'] ?? 'admin')?>.</p>
  <ul>
    <li><a href="/backend/api/logout.php">Logout</a></li>
  </ul>
</body>
</html>
