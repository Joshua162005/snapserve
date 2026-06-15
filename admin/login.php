<?php
// Admin login page (separate from public landing page)
// No public links are added to the landing page.
// Use fetch to POST credentials to ../api/auth.php
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Admin Login — SnapServe</title>
    <link href="/snapserve/admin/style.css" rel="stylesheet">
  </head>
  <body>
    <div class="card">
      <div class="grid">
        <div>
          <div class="brand"><h1>SnapServe Admin</h1></div>
          <p class="muted">Sign in to manage the landing page and view inquiries.</p>
          <form id="loginForm">
            <div style="margin-top:18px">
              <label for="email">Email</label>
              <input id="email" name="email" type="email" required value="admin@snapserve.com">
            </div>
            <div style="margin-top:12px">
              <label for="password">Password</label>
              <input id="password" name="password" type="password" required>
            </div>
            <div style="margin-top:18px">
              <button class="btn" type="submit">Sign in</button>
              <span id="status" style="margin-left:12px" class="small"></span>
            </div>
          </form>
        </div>
        <div>
          <h3>Welcome</h3>
          <p class="muted">The admin panel is isolated from the public site. If you are not an administrator, close this page.</p>
        </div>
      </div>
    </div>
    <script>
      const form = document.getElementById('loginForm');
      const status = document.getElementById('status');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        status.textContent = '';
        const email = form.email.value.trim();
        const password = form.password.value;
        try {
          const res = await fetch('../api/auth.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password }),
          });
          const data = await res.json();
          if (res.ok && data.success) {
            // Redirect to dashboard
            window.location.href = './dashboard.php';
            return;
          }
          status.textContent = data.message || 'Sign in failed';
        } catch (err) {
          status.textContent = 'Network error';
        }
      });
    </script>
  </body>
</html>
