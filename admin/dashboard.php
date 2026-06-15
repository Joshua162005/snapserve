<?php
// Admin dashboard - server-side protected
$secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? 0) == 443;
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'domain' => $_SERVER['HTTP_HOST'] ?? '',
    'secure' => $secure,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

if (empty($_SESSION['user'])) {
    header('Location: ./login.php');
    exit;
}

$user = $_SESSION['user'];

// Load demo requests
$requests = [];
$dataFile = dirname(__DIR__) . '/data/demo-requests.jsonl';
if (file_exists($dataFile)) {
    $lines = file($dataFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $obj = json_decode($line, true);
        if (is_array($obj)) $requests[] = $obj;
    }
    $requests = array_reverse($requests); // newest first
}

// Format HH:MM or HH:MM am/pm → 12-hour display
function fmt_time(string $t): string {
    $t = trim($t);
    if ($t === '') return '—';
    // Strip am/pm suffix, parse hours/minutes
    preg_match('/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i', $t, $m);
    if (!$m) return htmlspecialchars($t);
    $h = (int)$m[1]; $min = $m[2]; $suffix = strtolower($m[3] ?? '');
    if ($suffix === '') $suffix = $h >= 12 ? 'pm' : 'am';
    $h12 = $h % 12 ?: 12;
    return sprintf('%d:%s %s', $h12, $min, strtoupper($suffix));
}
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Admin Dashboard — SnapServe</title>
    <link href="/snapserve/admin/style.css" rel="stylesheet">
<link href="/snapserve/admin/custom.css" rel="stylesheet">
  </head>
  <body>
    <div class="card">
      <div class="topbar">
        <div>
          <div class="brand"><h1>SnapServe Admin</h1><div class="small">Signed in as <?php echo htmlspecialchars($user['email']); ?></div></div>
        </div>
        <div class="actions">
          <a class="logout" href="./logout.php">Sign out</a>
<button class="btn-toggle" id="themeToggle">Toggle Theme</button>
        </div>
      </div>

      <div style="margin-top:12px">
        <h2>Dashboard</h2>
        <p class="muted">Manage landing page content, view demo requests, and perform administrative tasks.</p>
      </div>

      <div style="margin-top:18px">
        <h3>Demo Requests</h3>
        <?php if (count($requests) === 0): ?>
          <p class="muted">No demo requests yet.</p>
        <?php else: ?>
          <table class="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Restaurant</th>
                <th>Visit Date</th>
                <th>Preferred Time</th>
                <th>Received</th>
              </tr>
            </thead>
            <tbody>
            <?php foreach ($requests as $r): ?>
              <tr>
                <td><?php echo htmlspecialchars($r['name'] ?? ''); ?></td>
                <td><?php echo htmlspecialchars($r['email'] ?? ''); ?></td>
                <td><?php echo htmlspecialchars($r['phone'] ?? '—'); ?></td>
                <td><?php echo htmlspecialchars($r['restaurant'] ?? ''); ?></td>
                <td><?php echo htmlspecialchars($r['schedule_date'] ?? '—'); ?></td>
                <td><?php echo fmt_time($r['schedule_time'] ?? ''); ?></td>
                <td class="small"><?php
                  $dt = $r['createdAt'] ?? '';
                  if ($dt) {
                    try {
                      $d = new DateTime($dt);
                      echo htmlspecialchars($d->format('M j, Y g:i A'));
                    } catch (Exception $e) { echo htmlspecialchars($dt); }
                  }
                ?></td>
              </tr>
            <?php endforeach; ?>
            </tbody>
          </table>
        <?php endif; ?>
      </div>

      <div style="margin-top:22px">
        <h3>Content</h3>
        <p class="muted">Simple content editing is not implemented in this initial version. You can view or export demo requests and update static assets directly on the server.</p>
      </div>
    </div>
  <script src="/snapserve/admin/theme.js"></script>
</body>
</html>
