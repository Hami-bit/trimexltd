<?php
// simple admin login page
$error = $_GET['error'] ?? null;
?>
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Admin Login</title>
  <style>body{font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:4rem auto;padding:1rem;}input{display:block;margin:8px 0;padding:8px;width:100%;}</style>
  </head>
<body>
  <h1>Admin Login</h1>
  <?php if ($error): ?><p style="color:red"><?=htmlspecialchars($error)?></p><?php endif; ?>
  <form method="post" action="/backend/api/login.php">
    <label>Username<input name="username" required></label>
    <label>Password<input name="password" type="password" required></label>
    <button type="submit">Sign in</button>
  </form>
</body>
</html>
