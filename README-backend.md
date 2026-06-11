Backend setup and XAMPP integration

1. Copy files
- Copy the `backend` folder into your XAMPP htdocs directory, e.g. `C:\xampp\htdocs\trimexltd`.

2. Create the database
- Import `backend/sql/install.sql` via phpMyAdmin or run `mysql -u root -p < backend/sql/install.sql`.

3. Configure DB credentials
- Copy `backend/api/config.sample.php` to `backend/api/config.php` and set your XAMPP MySQL credentials.

4. Create initial admin
- From the project folder in a terminal run:

```bash
php backend/tools/create_admin.php admin YourStrongPassword
```

After creating the admin, remove `backend/tools/create_admin.php` or move it out of the web root.

5. Access admin panel
- Visit http://localhost/trimexltd/backend/admin/index.php and sign in with the admin account.

Security notes
- Run over HTTPS in production and enable `session.cookie_secure`.
- Use strong, unique admin passwords and remove the CLI tool after use.

Refresh tokens
- This setup issues an `access_token` (1 hour) and a `refresh_token` (30 days). The frontend stores both in `localStorage`.
- To revoke a refresh token on logout, call `POST /backend/api/logout.php` with JSON `{ "refresh_token": "<token>" }`.
- To obtain a new access token, call `POST /backend/api/refresh.php` with JSON `{ "refresh_token": "<token>" }`.
